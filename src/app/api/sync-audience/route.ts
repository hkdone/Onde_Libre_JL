import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { RssFeedItem } from "@/lib/types";

const DEFAULT_RSS_URL =
  process.env.DEFAULT_PODCAST_RSS_URL ||
  "https://radiofrance-podcast.net/podcast09/rss_13957.xml";

type SyncMode =
  | "rss"
  | "api_key"
  | "error_unavailable"
  | "error_empty"
  | "error_invalid";

function decodeXmlEntities(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, "")
    .trim();
}

function extractTag(block: string, tagName: string): string | null {
  const escaped = tagName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)</${escaped}>`, "i");
  const match = block.match(regex);
  if (!match) return null;
  const cleaned = decodeXmlEntities(match[1]);
  return cleaned || null;
}

function parseRssFeed(xml: string): {
  valid: boolean;
  channelTitle: string | null;
  items: RssFeedItem[];
} {
  const hasRssRoot = /<rss[\s>]/i.test(xml) && /<channel[\s>]/i.test(xml);
  if (!hasRssRoot) {
    return { valid: false, channelTitle: null, items: [] };
  }

  const channelHeader = xml.split(/<item[\s>]/i)[0] ?? xml;
  const channelTitle = extractTag(channelHeader, "title");

  const itemMatches = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? [];
  const items: RssFeedItem[] = itemMatches.slice(0, 6).map((itemXml) => {
    const enclosureMatch = itemXml.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
    return {
      title: extractTag(itemXml, "title") ?? "Épisode sans titre",
      pubDate: extractTag(itemXml, "pubDate"),
      guid: extractTag(itemXml, "guid"),
      duration: extractTag(itemXml, "itunes:duration"),
      audioUrl: enclosureMatch?.[1] ?? null,
    };
  });

  return { valid: true, channelTitle, items };
}

async function getAuthenticatedActiveProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, error: NextResponse.json({ error: "Non authentifié." }, { status: 401 }) };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, statut")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.statut !== "actif") {
    return {
      supabase,
      error: NextResponse.json(
        { error: "Compte inactif ou en attente de validation." },
        { status: 403 }
      ),
    };
  }

  return { supabase, profile };
}

export async function GET() {
  const auth = await getAuthenticatedActiveProfile();
  if ("error" in auth) return auth.error;

  const { supabase, profile } = auth;
  if (profile.role !== "direction") {
    return NextResponse.json(
      {
        error: "Accès réservé au rôle Direction (C13).",
      },
      { status: 403 }
    );
  }
  const [{ data: metrics }, { data: cachedMetric }] = await Promise.all([
    supabase
      .from("metriques_audience")
      .select(
        "id, diffusion_id, source_api, ecoutes_total, payload_brut, statut_synchro, message_erreur, synced_at"
      )
      .order("synced_at", { ascending: false })
      .limit(10),
    supabase
      .from("metriques_audience")
      .select(
        "id, diffusion_id, source_api, ecoutes_total, payload_brut, statut_synchro, message_erreur, synced_at"
      )
      .eq("statut_synchro", "ok")
      .order("synced_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return NextResponse.json({
    metrics: metrics ?? [],
    cachedMetric: cachedMetric ?? null,
    apiKeyConfigured: Boolean(process.env.EXTERNAL_PODCAST_API_KEY),
    provider: process.env.EXTERNAL_PODCAST_API_PROVIDER || "rss_podcast",
    defaultRssUrl: DEFAULT_RSS_URL,
  });
}

export async function POST(request: NextRequest) {
  const auth = await getAuthenticatedActiveProfile();
  if ("error" in auth) return auth.error;

  const { supabase, profile } = auth;
  if (profile.role !== "direction") {
    return NextResponse.json(
      {
        error:
          "Synchronisation et analyse d'audience réservées au rôle Direction (C13).",
      },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    mode?: SyncMode;
    feedUrl?: string;
    diffusionId?: string;
  };

  const mode: SyncMode = body.mode ?? "rss";
  const feedUrl = (body.feedUrl || DEFAULT_RSS_URL).trim();

  let diffusionId = body.diffusionId;
  if (!diffusionId) {
    const { data: firstDiff } = await supabase
      .from("diffusions")
      .select("id")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    diffusionId = firstDiff?.id;
  }

  const { data: cachedMetric } = await supabase
    .from("metriques_audience")
    .select(
      "id, diffusion_id, source_api, ecoutes_total, payload_brut, statut_synchro, message_erreur, synced_at"
    )
    .eq("statut_synchro", "ok")
    .order("synced_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const startedAt = Date.now();

  if (mode === "error_unavailable") {
    const latencyMs = Date.now() - startedAt;
    const messageErreur =
      "Service externe temporairement indisponible (HTTP 503 / timeout).";
    if (diffusionId) {
      await supabase.from("metriques_audience").insert({
        diffusion_id: diffusionId,
        source_api: "rss_podcast",
        ecoutes_total: cachedMetric?.ecoutes_total ?? null,
        payload_brut: { simulated: true, errorType: "service_unavailable", latencyMs },
        statut_synchro: "cache",
        message_erreur: messageErreur,
      });
    }
    return NextResponse.json(
      {
        ok: false,
        errorType: "service_unavailable",
        message:
          "Service externe temporairement indisponible. Données en cache affichées.",
        latencyMs,
        cachedMetric: cachedMetric ?? null,
      },
      { status: 503 }
    );
  }

  if (mode === "error_empty") {
    const latencyMs = Date.now() - startedAt;
    return NextResponse.json({
      ok: false,
      errorType: "empty_response",
      message:
        "Aucune donnée disponible pour le moment auprès du service externe. Les données existantes ont été conservées sans écrasement.",
      latencyMs,
      cachedMetric: cachedMetric ?? null,
    });
  }

  if (mode === "error_invalid") {
    const latencyMs = Date.now() - startedAt;
    const messageErreur =
      "Payload XML/JSON invalide : balises RSS requises manquantes.";
    if (diffusionId) {
      await supabase.from("metriques_audience").insert({
        diffusion_id: diffusionId,
        source_api: "rss_podcast",
        ecoutes_total: null,
        payload_brut: { simulated: true, errorType: "invalid_data", latencyMs },
        statut_synchro: "erreur",
        message_erreur: messageErreur,
      });
    }
    return NextResponse.json(
      {
        ok: false,
        errorType: "invalid_data",
        message:
          "Réponse externe invalide détectée ; les données existantes ont été préservées.",
        latencyMs,
        cachedMetric: cachedMetric ?? null,
      },
      { status: 422 }
    );
  }

  if (mode === "api_key") {
    const latencyMs = Date.now() - startedAt;
    if (!process.env.EXTERNAL_PODCAST_API_KEY) {
      return NextResponse.json({
        ok: false,
        errorType: "missing_server_key",
        message:
          "Connecteur API partenaire prêt : aucune clé serveur EXTERNAL_PODCAST_API_KEY configurée. Aucune clé n'est jamais stockée côté navigateur.",
        latencyMs,
        cachedMetric: cachedMetric ?? null,
      });
    }

    return NextResponse.json({
      ok: true,
      latencyMs,
      channelTitle: "Connecteur API partenaire configuré côté serveur",
      feedUrl: process.env.EXTERNAL_PODCAST_API_PROVIDER || "partenaire",
      itemsCount: 0,
      items: [],
      cachedMetric: cachedMetric ?? null,
    });
  }

  if (!/^https?:\/\//i.test(feedUrl)) {
    const latencyMs = Date.now() - startedAt;
    return NextResponse.json(
      {
        ok: false,
        errorType: "invalid_data",
        message:
          "URL de flux invalide (doit commencer par https:// ou http://). Les données existantes ont été préservées.",
        latencyMs,
        cachedMetric: cachedMetric ?? null,
      },
      { status: 422 }
    );
  }

  try {
    const response = await fetch(feedUrl, {
      signal: AbortSignal.timeout(6000),
      headers: { "User-Agent": "OndeLibreStudio/1.0" },
      cache: "no-store",
    });
    const latencyMs = Date.now() - startedAt;

    if (!response.ok) {
      if (diffusionId) {
        await supabase.from("metriques_audience").insert({
          diffusion_id: diffusionId,
          source_api: "rss_podcast",
          ecoutes_total: cachedMetric?.ecoutes_total ?? null,
          payload_brut: { feedUrl, httpStatus: response.status, latencyMs },
          statut_synchro: "cache",
          message_erreur: `HTTP ${response.status} retourné par la source externe.`,
        });
      }
      return NextResponse.json(
        {
          ok: false,
          errorType: "service_unavailable",
          message: `Service externe temporairement indisponible (HTTP ${response.status}). Données en cache affichées.`,
          latencyMs,
          cachedMetric: cachedMetric ?? null,
        },
        { status: 503 }
      );
    }

    const xmlText = await response.text();
    const parsed = parseRssFeed(xmlText);

    if (!parsed.valid) {
      if (diffusionId) {
        await supabase.from("metriques_audience").insert({
          diffusion_id: diffusionId,
          source_api: "rss_podcast",
          ecoutes_total: null,
          payload_brut: { feedUrl, latencyMs },
          statut_synchro: "erreur",
          message_erreur: "Flux XML non conforme au standard RSS 2.0.",
        });
      }
      return NextResponse.json(
        {
          ok: false,
          errorType: "invalid_data",
          message:
            "Réponse externe invalide détectée ; les données existantes ont été préservées.",
          latencyMs,
          cachedMetric: cachedMetric ?? null,
        },
        { status: 422 }
      );
    }

    if (parsed.items.length === 0) {
      return NextResponse.json({
        ok: false,
        errorType: "empty_response",
        message:
          "Aucune donnée disponible pour le moment auprès du service externe. Les données existantes ont été conservées.",
        latencyMs,
        cachedMetric: cachedMetric ?? null,
      });
    }

    let insertedMetric = null;
    if (diffusionId) {
      const { data: inserted } = await supabase
        .from("metriques_audience")
        .insert({
          diffusion_id: diffusionId,
          source_api: "rss_podcast",
          ecoutes_total: parsed.items.length,
          payload_brut: {
            channelTitle: parsed.channelTitle,
            feedUrl,
            latencyMs,
            itemsCount: parsed.items.length,
            items: parsed.items,
          },
          statut_synchro: "ok",
          message_erreur: null,
        })
        .select(
          "id, diffusion_id, source_api, ecoutes_total, payload_brut, statut_synchro, message_erreur, synced_at"
        )
        .single();
      insertedMetric = inserted;
    }

    return NextResponse.json({
      ok: true,
      latencyMs,
      channelTitle: parsed.channelTitle ?? "Flux RSS Podcast",
      feedUrl,
      itemsCount: parsed.items.length,
      items: parsed.items,
      metric: insertedMetric,
    });
  } catch {
    const latencyMs = Date.now() - startedAt;
    if (diffusionId) {
      await supabase.from("metriques_audience").insert({
        diffusion_id: diffusionId,
        source_api: "rss_podcast",
        ecoutes_total: cachedMetric?.ecoutes_total ?? null,
        payload_brut: { feedUrl, latencyMs },
        statut_synchro: "cache",
        message_erreur: "Erreur réseau ou délai dépassé (> 6 s).",
      });
    }
    return NextResponse.json(
      {
        ok: false,
        errorType: "service_unavailable",
        message:
          "Service externe temporairement indisponible (délai ou réseau). Données en cache affichées.",
        latencyMs,
        cachedMetric: cachedMetric ?? null,
      },
      { status: 503 }
    );
  }
}
