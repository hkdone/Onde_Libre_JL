import Link from "next/link";
import { Lock } from "lucide-react";
import { AccountPendingNotice } from "@/components/AccountPendingNotice";
import { AppShell } from "@/components/AppShell";
import { AudienceClient } from "@/components/AudienceClient";
import { requireActiveProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  CampagneSponsor,
  DiffusionOption,
  DirectiveDirection,
  MetriqueAudience,
  ROLE_LABELS,
} from "@/lib/types";

export default async function AudiencePage() {
  const { profile } = await requireActiveProfile();
  if (profile.statut !== "actif") {
    return <AccountPendingNotice profile={profile} />;
  }

  if (profile.role !== "direction") {
    return (
      <AppShell profile={profile}>
        <div className="page-header">
          <div>
            <h1>Audience &amp; Intégration API</h1>
            <p className="page-subtitle">
              Espace analytique et paramétrage API réservés à la Direction.
            </p>
          </div>
        </div>
        <div className="card-panel" style={{ background: "var(--muted)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Lock size={18} aria-hidden="true" />
            <h2 style={{ fontSize: 18 }}>Accès restreint — Direction uniquement</h2>
          </div>
          <p
            style={{
              color: "var(--muted-foreground)",
              margin: "8px 0 16px",
              fontSize: 14,
            }}
          >
            La synchronisation externe et l&apos;analyse d&apos;audience sont
            réservées au rôle <strong>Direction</strong> (Camille Vasseur).
            Votre rôle actuel est <em>{ROLE_LABELS[profile.role]}</em>.
          </p>
          <Link href="/episodes" className="btn btn-primary">
            Retour au pipeline éditorial
          </Link>
        </div>
      </AppShell>
    );
  }

  const supabase = await createClient();

  const [{ data: diffusionsRaw }, { data: metricsRaw }] = await Promise.all([
    supabase
      .from("diffusions")
      .select(
        "id, episode_id, plateforme, url_externe, episode:episodes(titre, emission:emissions(titre))"
      )
      .order("created_at"),
    supabase
      .from("metriques_audience")
      .select(
        "id, diffusion_id, source_api, ecoutes_total, payload_brut, statut_synchro, message_erreur, synced_at"
      )
      .order("synced_at", { ascending: false })
      .limit(10),
  ]);

  const diffusions: DiffusionOption[] = (diffusionsRaw ?? []).map((row) => {
    const ep = Array.isArray(row.episode) ? row.episode[0] : row.episode;
    const emRaw = ep?.emission;
    const em = Array.isArray(emRaw) ? emRaw[0] : emRaw;
    return {
      id: row.id as string,
      episode_id: row.episode_id as string,
      plateforme: row.plateforme as string,
      url_externe: (row.url_externe as string | null) ?? null,
      episode_titre: (ep?.titre as string | undefined) ?? "Épisode",
      emission_titre: (em?.titre as string | undefined) ?? "Émission",
    };
  });

  let campaigns: CampagneSponsor[] = [];
  let initialDirectives: DirectiveDirection[] = [];
  if (profile.role === "direction") {
    const [{ data: campaignsData }, { data: directivesData }] =
      await Promise.all([
        supabase
          .from("campagnes_sponsors")
          .select(
            "id, annonceur, nom_campagne, perimetre, budget_euros, date_debut, date_fin, statut, episode_sponsors(emplacement, episode:episodes(numero_episode, titre, emission:emissions(titre)))"
          )
          .order("date_debut", { ascending: false }),
        supabase
          .from("directives_direction")
          .select(
            "id, episode_id, zap_minute, diagnostic_pourquoi, conseil_action, directive_direction, destinataire, statut, retour_equipe, updated_at"
          )
          .order("updated_at", { ascending: false }),
      ]);
    campaigns = (campaignsData as unknown as CampagneSponsor[]) ?? [];
    initialDirectives =
      (directivesData as unknown as DirectiveDirection[]) ?? [];
  }

  const defaultRssUrl =
    process.env.DEFAULT_PODCAST_RSS_URL ||
    "https://radiofrance-podcast.net/podcast09/rss_13957.xml";
  const apiKeyConfigured = Boolean(process.env.EXTERNAL_PODCAST_API_KEY);

  return (
    <AppShell profile={profile}>
      <AudienceClient
        role={profile.role}
        currentUserId={profile.id}
        diffusions={diffusions}
        initialMetrics={(metricsRaw as MetriqueAudience[]) ?? []}
        campaigns={campaigns}
        initialDirectives={initialDirectives}
        defaultRssUrl={defaultRssUrl}
        apiKeyConfigured={apiKeyConfigured}
      />
    </AppShell>
  );
}
