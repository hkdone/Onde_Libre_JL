"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Database,
  KeyRound,
  Lock,
  MessageSquareQuote,
  Radio,
  RefreshCw,
  Save,
  ServerOff,
  Sparkles,
  TrendingDown,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useIsFoldDualPane } from "@/lib/useFoldable";
import {
  CampagneSponsor,
  DiffusionOption,
  DirectiveDestinataire,
  DirectiveDirection,
  DirectiveStatut,
  formatEuros,
  MetriqueAudience,
  ROLE_LABELS,
  RssFeedItem,
  UserRole,
} from "@/lib/types";

interface AudienceClientProps {
  role: UserRole;
  currentUserId: string;
  diffusions: DiffusionOption[];
  initialMetrics: MetriqueAudience[];
  campaigns: CampagneSponsor[];
  initialDirectives: DirectiveDirection[];
  defaultRssUrl: string;
  apiKeyConfigured: boolean;
}

interface SyncFeedback {
  ok: boolean;
  errorType?: string;
  message?: string;
  latencyMs?: number;
  channelTitle?: string;
  feedUrl?: string;
  itemsCount?: number;
  items?: RssFeedItem[];
  cachedMetric?: MetriqueAudience | null;
}

const RSS_PRESETS = [
  {
    label: "France Inter · Affaires Sensibles",
    url: "https://radiofrance-podcast.net/podcast09/rss_13957.xml",
  },
  {
    label: "France Culture · Les Pieds sur Terre",
    url: "https://radiofrance-podcast.net/podcast09/rss_10078.xml",
  },
];

interface EpisodeAnalyticsDemo {
  id: string;
  episodeId: string;
  title: string;
  emission: string;
  ecoutes: number;
  completionPct: number;
  dureeMoyenneMin: number;
  dureeTotaleMin: number;
  noteSur5: number;
  nps: number;
  zapMinute: number;
  zapAudienceLeftPct: number;
  zapDropPct: number;
  zapReason: string;
  zapAction: string;
  retentionCurve: { min: number; pct: number }[];
  guest: {
    name: string;
    thematique: string;
    vsStudioAvg: string;
  };
  sponsorSlot: {
    annonceurMatch: string;
    emplacement: "pre_roll" | "mid_roll" | "post_roll";
    minuteSpot: number;
    audienceReachedPct: number;
  };
  feedbacks: { tag: string; score: string; quote: string }[];
  decisions: string[];
}

const DEMO_EPISODES: EpisodeAnalyticsDemo[] = [
  {
    id: "voix-12",
    episodeId: "89c00351-2596-449e-b026-38104336ddee",
    title: "#12 · Écrire pour l'oreille : la grammaire du récit audio",
    emission: "Voix de Loire",
    ecoutes: 4820,
    completionPct: 76,
    dureeMoyenneMin: 26,
    dureeTotaleMin: 34,
    noteSur5: 4.8,
    nps: 68,
    zapMinute: 14,
    zapAudienceLeftPct: 79,
    zapDropPct: 11,
    zapReason: "Coupure pub mid-roll trop longue (45 s) à 14 min.",
    zapAction:
      "Ramener la lecture du message sponsor sous 25 s et l'annoncer par une virgule sonore.",
    retentionCurve: [
      { min: 0, pct: 100 },
      { min: 4, pct: 94 },
      { min: 8, pct: 90 },
      { min: 14, pct: 79 },
      { min: 20, pct: 77 },
      { min: 28, pct: 74 },
      { min: 34, pct: 68 },
    ],
    guest: {
      name: "Marc Delacroix",
      thematique: "Récit sonore & terrain",
      vsStudioAvg: "+14 % d'écoutes vs moyenne studio",
    },
    sponsorSlot: {
      annonceurMatch: "Maison Loire Éditions",
      emplacement: "mid_roll",
      minuteSpot: 14,
      audienceReachedPct: 79,
    },
    feedbacks: [
      {
        tag: "Qualité son",
        score: "5/5",
        quote:
          "Les extraits de terrain donnent vraiment l'impression d'être dans la pièce.",
      },
      {
        tag: "Sponsor",
        score: "4/5",
        quote:
          "La coupure sponsor à 14 min casse un peu l'élan du récit, un jingle court aiderait.",
      },
    ],
    decisions: [
      "Limiter le spot mid-roll de Voix de Loire à 20–25 s max pour stopper la perte des 11 % d'auditeurs à 14 min.",
      "Réinviter Marc Delacroix sur un format série de 30 min pour la grille de rentrée.",
    ],
  },
  {
    id: "mecaniques-20",
    episodeId: "6610e6c4-e3e3-4fb4-b0e1-d6429e4bdf4f",
    title: "#20 · Coopératives culturelles : retour d'expérience sur 5 ans",
    emission: "Mécaniques Sociales",
    ecoutes: 3940,
    completionPct: 62,
    dureeMoyenneMin: 31,
    dureeTotaleMin: 50,
    noteSur5: 4.5,
    nps: 49,
    zapMinute: 28,
    zapAudienceLeftPct: 60,
    zapDropPct: 18,
    zapReason:
      "Décrochage massif à 28 min : l'épisode de 50 min dépasse la durée d'un trajet quotidien.",
    zapAction:
      "Scinder les sujets denses en deux épisodes de 26 min plutôt qu'un bloc de 50 min.",
    retentionCurve: [
      { min: 0, pct: 100 },
      { min: 6, pct: 91 },
      { min: 14, pct: 84 },
      { min: 22, pct: 78 },
      { min: 28, pct: 60 },
      { min: 38, pct: 52 },
      { min: 50, pct: 44 },
    ],
    guest: {
      name: "Dr. Thomas Garnier",
      thematique: "Modèles coopératifs & travail",
      vsStudioAvg: "-7 % de complétion (épisode trop long)",
    },
    sponsorSlot: {
      annonceurMatch: "Festival Scopitone",
      emplacement: "post_roll",
      minuteSpot: 46,
      audienceReachedPct: 46,
    },
    feedbacks: [
      {
        tag: "Durée",
        score: "4/5",
        quote:
          "Sujet passionnant sur les coopératives, mais 50 min c'est trop long dans les transports.",
      },
      {
        tag: "Fond",
        score: "5/5",
        quote:
          "Chiffres concrets très utiles pour monter une SCIC culturelle.",
      },
    ],
    decisions: [
      "Plafonner Mécaniques Sociales à 32 min max pour remonter la complétion au-dessus de 70 %.",
      "Déplacer les futurs sponsors de post-roll (46 % d'écoute) vers pre-roll ou mid-roll.",
    ],
  },
  {
    id: "futurs-01",
    episodeId: "bd60cd5a-2c22-4b25-9997-7eb7baae3d92",
    title: "#01 · Pilote : Sobriété numérique dans les rédactions locales",
    emission: "Futurs Croisés (Rentrée)",
    ecoutes: 5310,
    completionPct: 81,
    dureeMoyenneMin: 24,
    dureeTotaleMin: 29,
    noteSur5: 4.9,
    nps: 76,
    zapMinute: 3,
    zapAudienceLeftPct: 93,
    zapDropPct: 7,
    zapReason:
      "Générique d'ouverture de 55 s : quelques auditeurs zappent avant le début de l'interview.",
    zapAction:
      "Raccourcir l'intro musicale à 15 s et annoncer l'invité dès les 10 premières secondes.",
    retentionCurve: [
      { min: 0, pct: 100 },
      { min: 3, pct: 93 },
      { min: 8, pct: 90 },
      { min: 14, pct: 86 },
      { min: 20, pct: 83 },
      { min: 25, pct: 81 },
      { min: 29, pct: 77 },
    ],
    guest: {
      name: "Claire Moreau",
      thematique: "Sobriété & médias locaux",
      vsStudioAvg: "+26 % d'écoutes vs moyenne studio (top casting)",
    },
    sponsorSlot: {
      annonceurMatch: "Crédit Coopératif Ouest",
      emplacement: "pre_roll",
      minuteSpot: 1,
      audienceReachedPct: 94,
    },
    feedbacks: [
      {
        tag: "Rythme",
        score: "5/5",
        quote:
          "Format 29 min hyper dynamique sur Futurs Croisés, parfait pour un trajet matin.",
      },
      {
        tag: "Invitée",
        score: "5/5",
        quote:
          "Claire Moreau vulgarise très bien les enjeux d'hébergement sobre.",
      },
    ],
    decisions: [
      "Valider le format 25–30 min comme gabarit officiel des 3 nouveaux podcasts de rentrée.",
      "Réduire le générique d'ouverture de 55 s à 15 s dès l'épisode #02.",
    ],
  },
];

const DEMO_DURATION_BENCHMARK = [
  { format: "Format court (20–28 min)", completion: 81, avgEcoutes: "5 100" },
  { format: "Format idéal (28–36 min)", completion: 76, avgEcoutes: "4 750" },
  { format: "Format long (45–55 min)", completion: 54, avgEcoutes: "3 420" },
];

const DIRECTIVE_STATUT_LABELS: Record<DirectiveStatut, string> = {
  a_faire: "À faire",
  en_cours: "En cours",
  traitee: "Traitée",
};

function RetentionChart({ episode }: { episode: EpisodeAnalyticsDemo }) {
  const width = 460;
  const height = 165;
  const padX = 28;
  const padY = 22;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = episode.retentionCurve.map((pt) => {
    const x = padX + (pt.min / episode.dureeTotaleMin) * innerW;
    const y = padY + ((100 - pt.pct) / 100) * innerH;
    return { ...pt, x, y };
  });

  const pathD = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const zapPoint =
    points.find((p) => p.min === episode.zapMinute) ??
    points[Math.floor(points.length / 2)];

  const labelAnchor =
    zapPoint.x > width * 0.65
      ? "end"
      : zapPoint.x < width * 0.25
      ? "start"
      : "middle";

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: "100%", height: "auto", display: "block" }}
        role="img"
        aria-label={`Courbe de rétention pour ${episode.title}`}
      >
        <title>Courbe de rétention auditeurs</title>
        <line
          x1={padX}
          y1={padY + innerH}
          x2={padX + innerW}
          y2={padY + innerH}
          stroke="var(--border)"
          strokeWidth="1"
        />
        <line
          x1={padX}
          y1={padY + innerH / 2}
          x2={padX + innerW}
          y2={padY + innerH / 2}
          stroke="var(--border)"
          strokeDasharray="4 4"
          strokeWidth="1"
        />
        <path
          d={pathD}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((p) => (
          <circle
            key={p.min}
            cx={p.x}
            cy={p.y}
            r={p.min === zapPoint.min ? 6 : 3.5}
            fill={p.min === zapPoint.min ? "#991b1b" : "var(--primary)"}
          />
        ))}
        <text
          x={zapPoint.x}
          y={Math.max(12, zapPoint.y - 10)}
          textAnchor={labelAnchor}
          fontSize="11"
          fontWeight="700"
          fill="#991b1b"
        >
          Zap {episode.zapMinute} min ({episode.zapAudienceLeftPct} %)
        </text>
        <text x={padX} y={13} fontSize="11" fill="var(--muted-foreground)">
          100 %
        </text>
        <text
          x={padX}
          y={padY + innerH / 2 - 4}
          fontSize="11"
          fill="var(--muted-foreground)"
        >
          50 %
        </text>
        <text x={padX} y={height - 3} fontSize="11" fill="var(--muted-foreground)">
          0 min
        </text>
        <text
          x={padX + innerW}
          y={height - 3}
          textAnchor="end"
          fontSize="11"
          fill="var(--muted-foreground)"
        >
          {episode.dureeTotaleMin} min (fin)
        </text>
      </svg>

      <div
        className="blocker-box"
        style={{
          marginTop: 8,
          flexDirection: "column",
          gap: 4,
          fontSize: 13,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <TrendingDown size={16} style={{ flexShrink: 0 }} />
          <strong>
            Point de « zap » à {episode.zapMinute} min (-{episode.zapDropPct} %
            d&apos;auditeurs)
          </strong>
        </div>
        <div>
          <strong>Pourquoi :</strong> {episode.zapReason}
        </div>
        <div>
          <strong>Action :</strong> {episode.zapAction}
        </div>
      </div>
    </div>
  );
}

export function AudienceClient({
  role,
  currentUserId,
  diffusions,
  initialMetrics,
  campaigns,
  initialDirectives,
  defaultRssUrl,
  apiKeyConfigured,
}: AudienceClientProps) {
  const supabase = createClient();
  const isFoldDualPane = useIsFoldDualPane();
  const canSync = role === "diffusion" || role === "direction";

  const [sourceType, setSourceType] = useState<"rss" | "api_key">("rss");
  const [feedUrl, setFeedUrl] = useState(defaultRssUrl);
  const [selectedDiffusionId, setSelectedDiffusionId] = useState(
    diffusions[0]?.id ?? ""
  );
  const [loadingSync, setLoadingSync] = useState(false);
  const [feedback, setFeedback] = useState<SyncFeedback | null>(null);
  const [metricsHistory, setMetricsHistory] =
    useState<MetriqueAudience[]>(initialMetrics);
  const [selectedDemoId, setSelectedDemoId] = useState(DEMO_EPISODES[0].id);

  const [directivesByEpisode, setDirectivesByEpisode] = useState<
    Record<string, DirectiveDirection>
  >(() =>
    Object.fromEntries(initialDirectives.map((d) => [d.episode_id, d]))
  );

  const selectedEpisodeDemo =
    DEMO_EPISODES.find((e) => e.id === selectedDemoId) ?? DEMO_EPISODES[0];

  const activeSavedDirective =
    directivesByEpisode[selectedEpisodeDemo.episodeId] ?? null;

  const [diagPourquoi, setDiagPourquoi] = useState(
    activeSavedDirective?.diagnostic_pourquoi ?? selectedEpisodeDemo.zapReason
  );
  const [conseilAction, setConseilAction] = useState(
    activeSavedDirective?.conseil_action ?? selectedEpisodeDemo.zapAction
  );
  const [directiveLibre, setDirectiveLibre] = useState(
    activeSavedDirective?.directive_direction ?? ""
  );
  const [destinataire, setDestinataire] = useState<DirectiveDestinataire>(
    activeSavedDirective?.destinataire ?? "tous"
  );
  const [savingDirective, setSavingDirective] = useState(false);
  const [directiveMsg, setDirectiveMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const handleSelectDemoEpisode = (demoId: string) => {
    setSelectedDemoId(demoId);
    setDirectiveMsg(null);
    const ep = DEMO_EPISODES.find((e) => e.id === demoId) ?? DEMO_EPISODES[0];
    const saved = directivesByEpisode[ep.episodeId];
    setDiagPourquoi(saved?.diagnostic_pourquoi ?? ep.zapReason);
    setConseilAction(saved?.conseil_action ?? ep.zapAction);
    setDirectiveLibre(saved?.directive_direction ?? "");
    setDestinataire(saved?.destinataire ?? "tous");
  };

  const handleSaveDirective = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingDirective(true);
    setDirectiveMsg(null);

    const { data, error } = await supabase
      .from("directives_direction")
      .upsert(
        {
          episode_id: selectedEpisodeDemo.episodeId,
          zap_minute: selectedEpisodeDemo.zapMinute,
          diagnostic_pourquoi: diagPourquoi.trim() || selectedEpisodeDemo.zapReason,
          conseil_action: conseilAction.trim() || selectedEpisodeDemo.zapAction,
          directive_direction: directiveLibre.trim() || null,
          destinataire,
          auteur_id: currentUserId,
        },
        { onConflict: "episode_id" }
      )
      .select(
        "id, episode_id, zap_minute, diagnostic_pourquoi, conseil_action, directive_direction, destinataire, statut, retour_equipe, updated_at"
      )
      .single();

    setSavingDirective(false);

    if (error || !data) {
      setDirectiveMsg({
        type: "error",
        text: "Impossible d'enregistrer la note éditoriale en base. Vérifiez vos droits Direction.",
      });
      return;
    }

    const savedRow = data as DirectiveDirection;
    setDirectivesByEpisode((prev) => ({
      ...prev,
      [savedRow.episode_id]: savedRow,
    }));
    setDirectiveMsg({
      type: "ok",
      text: "Analyse et note éditoriale enregistrées en base et partagées dans l'onglet Notes éditoriales de l'équipe.",
    });
  };

  const matchedCampaign = campaigns.find((c) =>
    c.annonceur
      .toLowerCase()
      .includes(selectedEpisodeDemo.sponsorSlot.annonceurMatch.toLowerCase())
  );

  const estimatedSponsorListeners = Math.round(
    (selectedEpisodeDemo.ecoutes *
      selectedEpisodeDemo.sponsorSlot.audienceReachedPct) /
      100
  );

  const refreshMetricsHistory = async () => {
    const res = await fetch("/api/sync-audience", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as { metrics?: MetriqueAudience[] };
      if (json.metrics) setMetricsHistory(json.metrics);
    }
  };

  const triggerSync = async (
    mode:
      | "rss"
      | "api_key"
      | "error_unavailable"
      | "error_empty"
      | "error_invalid"
  ) => {
    setLoadingSync(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/sync-audience", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          feedUrl,
          diffusionId: selectedDiffusionId || undefined,
        }),
      });
      const json = (await res.json()) as SyncFeedback;
      setFeedback(json);
      await refreshMetricsHistory();
    } catch {
      setFeedback({
        ok: false,
        errorType: "service_unavailable",
        message: "Erreur réseau locale lors de l'appel à /api/sync-audience.",
      });
    } finally {
      setLoadingSync(false);
    }
  };

  const syncLayerContent = (
    <div style={{ display: "grid", gap: 16, minWidth: 0 }}>
      <div className="card-panel">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
            marginBottom: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Radio size={18} aria-hidden="true" />
            <h2 style={{ fontSize: 18 }}>
              Connecteur externe &amp; Paramétrage (C11, C12)
            </h2>
          </div>
          <span className="status-badge status-publie">
            Appels côté serveur uniquement
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: isFoldDualPane
              ? "minmax(0, 1fr)"
              : "repeat(auto-fit, minmax(210px, 1fr))",
            gap: 10,
            marginBottom: 12,
          }}
        >
          <button
            type="button"
            className="toggle-btn"
            aria-pressed={sourceType === "rss"}
            onClick={() => setSourceType("rss")}
          >
            Flux RSS Podcast réel (gratuit)
          </button>
          <button
            type="button"
            className="toggle-btn"
            aria-pressed={sourceType === "api_key"}
            onClick={() => setSourceType("api_key")}
          >
            API Partenaire Ausha / Spotify (clé serveur)
          </button>
        </div>

        {sourceType === "rss" ? (
          <>
            <div className="field">
              <label htmlFor="rssUrlInput">
                URL du flux RSS public à synchroniser
              </label>
              <input
                id="rssUrlInput"
                className="input"
                type="url"
                value={feedUrl}
                onChange={(e) => setFeedUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                marginBottom: 12,
              }}
            >
              {RSS_PRESETS.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  className="btn"
                  style={{ minHeight: 36, fontSize: 13, padding: "4px 10px" }}
                  onClick={() => setFeedUrl(preset.url)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="info-banner" style={{ marginBottom: 12, fontSize: 13 }}>
            <KeyRound size={16} style={{ flexShrink: 0 }} />
            <span>
              <strong>Clé serveur (EXTERNAL_PODCAST_API_KEY) :</strong>{" "}
              {apiKeyConfigured
                ? "Configurée côté serveur (.env.local / Vercel)."
                : "Non configurée (connecteur prêt pour Ausha / Spotify sans jamais exposer de secret dans le navigateur)."}
            </span>
          </div>
        )}

        {diffusions.length > 0 && (
          <div className="field">
            <label htmlFor="diffusionTarget">
              Diffusion cible enregistrée en base (metriques_audience)
            </label>
            <select
              id="diffusionTarget"
              className="input"
              style={{ width: "100%", maxWidth: "100%" }}
              value={selectedDiffusionId}
              onChange={(e) => setSelectedDiffusionId(e.target.value)}
            >
              {diffusions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.emission_titre} · {d.episode_titre} ({d.plateforme})
                </option>
              ))}
            </select>
          </div>
        )}

        {canSync ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={loadingSync}
              onClick={() => triggerSync(sourceType)}
            >
              <RefreshCw size={16} aria-hidden="true" />
              <span>
                {loadingSync
                  ? "Synchronisation serveur..."
                  : sourceType === "rss"
                  ? "Synchroniser le flux RSS réel"
                  : "Tester le connecteur clé serveur"}
              </span>
            </button>
          </div>
        ) : (
          <div className="info-banner" style={{ fontSize: 13 }}>
            <Lock size={16} style={{ flexShrink: 0 }} />
            <span>
              Votre rôle (<em>{ROLE_LABELS[role]}</em>) permet de consulter
              l&apos;historique des synchronisations, mais seul un compte{" "}
              <strong>Diffusion</strong> ou <strong>Direction</strong> peut
              déclencher un rapatriement externe (RLS).
            </span>
          </div>
        )}

        {canSync && (
          <div
            style={{
              marginTop: 14,
              paddingTop: 14,
              borderTop: "1px solid var(--border)",
            }}
          >
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--muted-foreground)",
                marginBottom: 8,
              }}
            >
              Laboratoire des 3 cas d&apos;erreur obligatoires (C11) :
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <button
                type="button"
                className="btn"
                style={{ minHeight: 38, fontSize: 13 }}
                disabled={loadingSync}
                onClick={() => triggerSync("error_unavailable")}
              >
                <ServerOff size={15} aria-hidden="true" />
                <span>1. Service indisponible (cache)</span>
              </button>
              <button
                type="button"
                className="btn"
                style={{ minHeight: 38, fontSize: 13 }}
                disabled={loadingSync}
                onClick={() => triggerSync("error_empty")}
              >
                <Database size={15} aria-hidden="true" />
                <span>2. Réponse vide</span>
              </button>
              <button
                type="button"
                className="btn"
                style={{ minHeight: 38, fontSize: 13 }}
                disabled={loadingSync}
                onClick={() => triggerSync("error_invalid")}
              >
                <AlertTriangle size={15} aria-hidden="true" />
                <span>3. Données invalides</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {feedback && (
        <div
          className="card-panel"
          role={feedback.ok ? "status" : "alert"}
          style={{
            borderColor: feedback.ok
              ? "var(--border)"
              : "var(--danger-border)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap",
              marginBottom: 8,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {feedback.ok ? (
                <CheckCircle2 size={18} color="#065f46" />
              ) : (
                <AlertTriangle size={18} color="#991b1b" />
              )}
              <strong>
                {feedback.ok
                  ? `Flux rapatrié : ${feedback.channelTitle}`
                  : "Gestion d'erreur activée"}
              </strong>
            </div>
            {typeof feedback.latencyMs === "number" && (
              <span className="status-badge status-idee">
                <Clock size={13} aria-hidden="true" />
                <span>Temps de réponse : {feedback.latencyMs} ms</span>
              </span>
            )}
          </div>

          {feedback.message && (
            <p style={{ margin: "0 0 10px", fontSize: 14 }}>
              {feedback.message}
            </p>
          )}

          {feedback.ok && feedback.items && feedback.items.length > 0 && (
            <div style={{ display: "grid", gap: 8 }}>
              {feedback.items.map((item, index) => (
                <div
                  key={`${item.guid ?? item.title}-${index}`}
                  style={{
                    padding: "8px 10px",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--muted)",
                    fontSize: 13,
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <strong>{item.title}</strong>
                  <span style={{ color: "var(--muted-foreground)" }}>
                    {item.duration ? `Durée : ${item.duration}` : "RSS"}
                  </span>
                </div>
              ))}
            </div>
          )}

          {!feedback.ok && feedback.cachedMetric && (
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "var(--radius-sm)",
                background: "var(--muted)",
                fontSize: 13,
              }}
            >
              <strong>Repli cache conservé :</strong>{" "}
              {feedback.cachedMetric.payload_brut?.channelTitle ??
                feedback.cachedMetric.source_api}{" "}
              · synchro du{" "}
              {new Date(feedback.cachedMetric.synced_at).toLocaleString("fr-FR")}
            </div>
          )}
        </div>
      )}

      <div className="card-panel">
        <h2 style={{ fontSize: 18, marginBottom: 10 }}>
          Journal des synchronisations (metriques_audience)
        </h2>
        {metricsHistory.length === 0 ? (
          <p style={{ fontSize: 14, color: "var(--muted-foreground)", margin: 0 }}>
            Aucune synchronisation enregistrée pour le moment. Lancez un test
            ci-dessus pour alimenter la base.
          </p>
        ) : (
          <div style={{ display: "grid", gap: 8 }}>
            {metricsHistory.map((m) => (
              <div
                key={m.id}
                style={{
                  padding: "10px 12px",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 8,
                  fontSize: 13,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <strong>
                    {m.payload_brut?.channelTitle ?? m.source_api}
                  </strong>
                  <div style={{ color: "var(--muted-foreground)", fontSize: 12 }}>
                    {new Date(m.synced_at).toLocaleString("fr-FR")}
                    {typeof m.payload_brut?.latencyMs === "number"
                      ? ` · ${m.payload_brut.latencyMs} ms`
                      : ""}
                  </div>
                  {m.message_erreur && (
                    <div style={{ color: "var(--danger-text)", fontSize: 12 }}>
                      {m.message_erreur}
                    </div>
                  )}
                </div>
                <span
                  className={`status-badge ${
                    m.statut_synchro === "ok"
                      ? "status-publie"
                      : m.statut_synchro === "cache"
                      ? "status-enregistre"
                      : "status-idee"
                  }`}
                >
                  {m.statut_synchro === "ok"
                    ? "OK"
                    : m.statut_synchro === "cache"
                    ? "Repli cache"
                    : "Erreur tracée"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const directionAnalyticsContent =
    role !== "direction" ? (
      <div className="card-panel" style={{ background: "var(--muted)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Lock size={18} aria-hidden="true" />
          <h2 style={{ fontSize: 18 }}>
            Analyse d&apos;audience &amp; Sponsors — Réservé Direction
          </h2>
        </div>
        <p style={{ color: "var(--muted-foreground)", margin: "8px 0 0", fontSize: 14 }}>
          La courbe de rétention détaillée (« points de zap »), l&apos;impact des
          invités et l&apos;exposition des sponsors sont réservés au rôle{" "}
          <strong>Direction</strong> (Camille Vasseur).
        </p>
      </div>
    ) : (
      <div style={{ display: "grid", gap: 16, minWidth: 0 }}>
        <div
          className="info-banner"
          style={{
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
            <Sparkles size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span style={{ fontSize: 13 }}>
              <strong>Jeu analytique Studio (démonstration métier) :</strong>{" "}
              sélectionnez un épisode ci-dessous — toute la fiche (courbe,
              invité, sponsor, avis et actions) s&apos;adapte automatiquement.
            </span>
          </div>
          <span className="status-badge status-publie">Accès Direction</span>
        </div>

        <div className="card-panel">
          <div
            style={{
              display: "grid",
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <BarChart3 size={18} aria-hidden="true" />
              <h2 style={{ fontSize: 18 }}>
                Analyse de l&apos;épisode sélectionné
              </h2>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="demoEpisodeSelect">
                Choisir un épisode pour afficher ses résultats
              </label>
              <select
                id="demoEpisodeSelect"
                className="input"
                style={{ width: "100%", maxWidth: "100%" }}
                value={selectedDemoId}
                onChange={(e) => handleSelectDemoEpisode(e.target.value)}
              >
                {DEMO_EPISODES.map((ep) => (
                  <option key={ep.id} value={ep.id}>
                    {ep.emission} — {ep.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            className="kpi-grid"
            style={{
              gridTemplateColumns: isFoldDualPane
                ? "repeat(2, minmax(0, 1fr))"
                : "repeat(auto-fit, minmax(150px, 1fr))",
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div className="kpi-card" style={{ padding: 12 }}>
              <div className="kpi-label">Écoutes (7 jours)</div>
              <div className="kpi-value tabular" style={{ fontSize: 22 }}>
                {selectedEpisodeDemo.ecoutes.toLocaleString("fr-FR")}
              </div>
              <div style={{ fontSize: 11, color: "var(--muted-foreground)" }}>
                Démarrages la 1re semaine
              </div>
            </div>
            <div className="kpi-card" style={{ padding: 12 }}>
              <div className="kpi-label">Complétion</div>
              <div className="kpi-value tabular" style={{ fontSize: 22 }}>
                {selectedEpisodeDemo.completionPct} %
              </div>
              <div style={{ fontSize: 11, color: "var(--muted-foreground)" }}>
                Objectif studio : ≥ 70 %
              </div>
            </div>
            <div className="kpi-card" style={{ padding: 12 }}>
              <div className="kpi-label">Durée écoutée</div>
              <div className="kpi-value tabular" style={{ fontSize: 22 }}>
                {selectedEpisodeDemo.dureeMoyenneMin} min
              </div>
              <div style={{ fontSize: 11, color: "var(--muted-foreground)" }}>
                Sur {selectedEpisodeDemo.dureeTotaleMin} min au total
              </div>
            </div>
            <div className="kpi-card" style={{ padding: 12 }}>
              <div className="kpi-label">Satisfaction</div>
              <div className="kpi-value tabular" style={{ fontSize: 22 }}>
                {selectedEpisodeDemo.noteSur5}/5
              </div>
              <div style={{ fontSize: 11, color: "var(--muted-foreground)" }}>
                NPS épisode : +{selectedEpisodeDemo.nps}
              </div>
            </div>
          </div>

          <RetentionChart episode={selectedEpisodeDemo} />

          <form
            onSubmit={handleSaveDirective}
            style={{
              marginTop: 14,
              paddingTop: 14,
              borderTop: "1px solid var(--border)",
              display: "grid",
              gap: 10,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <ClipboardCheck size={16} aria-hidden="true" />
                <strong style={{ fontSize: 15 }}>
                  Analyse &amp; Note éditoriale (éditable &amp; partagée)
                </strong>
              </div>
              {activeSavedDirective && (
                <span
                  className={`status-badge ${
                    activeSavedDirective.statut === "traitee"
                      ? "status-publie"
                      : activeSavedDirective.statut === "en_cours"
                      ? "status-enregistre"
                      : "status-idee"
                  }`}
                >
                  Suivi équipe :{" "}
                  {DIRECTIVE_STATUT_LABELS[activeSavedDirective.statut]}
                </span>
              )}
            </div>

            {directiveMsg && (
              <div
                className={
                  directiveMsg.type === "error" ? "blocker-box" : "info-banner"
                }
                role={directiveMsg.type === "error" ? "alert" : "status"}
                style={{ marginBottom: 0, fontSize: 13 }}
              >
                <span>{directiveMsg.text}</span>
              </div>
            )}

            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="diagPourquoiInput">
                Pourquoi ce décrochage ? (analyse Direction)
              </label>
              <textarea
                id="diagPourquoiInput"
                className="textarea"
                style={{ minHeight: 64 }}
                value={diagPourquoi}
                onChange={(e) => setDiagPourquoi(e.target.value)}
              />
            </div>

            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="conseilActionInput">
                Conseil de résolution proposé
              </label>
              <textarea
                id="conseilActionInput"
                className="textarea"
                style={{ minHeight: 64 }}
                value={conseilAction}
                onChange={(e) => setConseilAction(e.target.value)}
              />
            </div>

            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="directiveLibreInput">
                Note éditoriale dédiée (message pour l&apos;équipe)
              </label>
              <textarea
                id="directiveLibreInput"
                className="textarea"
                style={{ minHeight: 68 }}
                placeholder="Ex. Merci d'ajuster le jingle ou le format pour le prochain épisode..."
                value={directiveLibre}
                onChange={(e) => setDirectiveLibre(e.target.value)}
              />
            </div>

            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="destinataireSelect">
                Équipe destinataire de la note (filtré par RLS)
              </label>
              <select
                id="destinataireSelect"
                className="input"
                style={{ width: "100%", maxWidth: "100%" }}
                value={destinataire}
                onChange={(e) =>
                  setDestinataire(e.target.value as DirectiveDestinataire)
                }
              >
                <option value="production">Production éditoriale uniquement</option>
                <option value="diffusion">Diffusion &amp; audience uniquement</option>
                <option value="tous">Production &amp; Diffusion (tous)</option>
              </select>
            </div>

            {activeSavedDirective?.retour_equipe && (
              <div
                style={{
                  padding: "8px 10px",
                  borderRadius: "var(--radius-sm)",
                  background: "var(--muted)",
                  fontSize: 13,
                }}
              >
                <strong>Dernier retour équipe :</strong>{" "}
                {activeSavedDirective.retour_equipe}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={savingDirective}
            >
              <Save size={16} aria-hidden="true" />
              <span>
                {savingDirective
                  ? "Enregistrement..."
                  : "Enregistrer & partager avec l'équipe"}
              </span>
            </button>
          </form>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: isFoldDualPane
              ? "minmax(0, 1fr)"
              : "repeat(auto-fit, minmax(250px, 1fr))",
            gap: 16,
          }}
        >
          <div className="card-panel">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 8,
              }}
            >
              <Users size={18} aria-hidden="true" />
              <h2 style={{ fontSize: 17 }}>Invité de cet épisode</h2>
            </div>
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "var(--radius-sm)",
                background: "var(--muted)",
                fontSize: 13,
                display: "grid",
                gap: 4,
              }}
            >
              <strong>{selectedEpisodeDemo.guest.name}</strong>
              <span style={{ color: "var(--muted-foreground)" }}>
                Thématique : {selectedEpisodeDemo.guest.thematique}
              </span>
              <span style={{ color: "#065f46", fontWeight: 600 }}>
                {selectedEpisodeDemo.guest.vsStudioAvg}
              </span>
            </div>
          </div>

          <div className="card-panel">
            <h2 style={{ fontSize: 17, marginBottom: 8 }}>
              Exposition sponsor de cet épisode
            </h2>
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "var(--radius-sm)",
                background: "var(--muted)",
                fontSize: 13,
                display: "grid",
                gap: 4,
              }}
            >
              <strong>
                {matchedCampaign?.annonceur ??
                  selectedEpisodeDemo.sponsorSlot.annonceurMatch}
                {matchedCampaign
                  ? ` (${formatEuros(matchedCampaign.budget_euros)})`
                  : ""}
              </strong>
              <span>
                Spot{" "}
                <strong>{selectedEpisodeDemo.sponsorSlot.emplacement}</strong> à{" "}
                {selectedEpisodeDemo.sponsorSlot.minuteSpot} min : entendu par{" "}
                <strong>
                  {selectedEpisodeDemo.sponsorSlot.audienceReachedPct} %
                </strong>{" "}
                des auditeurs.
              </span>
              <span style={{ color: "#065f46", fontWeight: 600 }}>
                = {estimatedSponsorListeners.toLocaleString("fr-FR")} écoutes
                réelles du sponsor
              </span>
            </div>
          </div>
        </div>

        <div className="card-panel">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 10,
            }}
          >
            <MessageSquareQuote size={18} aria-hidden="true" />
            <h2 style={{ fontSize: 17 }}>
              Avis auditeurs &amp; 2 décisions pour cet épisode
            </h2>
          </div>

          <div style={{ display: "grid", gap: 8, marginBottom: 12 }}>
            {selectedEpisodeDemo.feedbacks.map((f, i) => (
              <div
                key={`${selectedEpisodeDemo.id}-fb-${i}`}
                style={{
                  padding: "8px 10px",
                  borderRadius: "var(--radius-sm)",
                  background: "var(--muted)",
                  fontSize: 13,
                }}
              >
                <strong>
                  [{f.tag} · {f.score}]
                </strong>{" "}
                « {f.quote} »
              </div>
            ))}
          </div>

          <ul
            style={{
              margin: 0,
              paddingLeft: 18,
              fontSize: 13,
              display: "grid",
              gap: 6,
            }}
          >
            {selectedEpisodeDemo.decisions.map((d, i) => (
              <li key={`${selectedEpisodeDemo.id}-dec-${i}`}>{d}</li>
            ))}
          </ul>
        </div>

        <div className="card-panel">
          <h2 style={{ fontSize: 17, marginBottom: 4 }}>
            Repère global du studio : quelle durée fonctionne le mieux ?
          </h2>
          <p
            style={{
              fontSize: 12,
              color: "var(--muted-foreground)",
              margin: "0 0 10px",
            }}
          >
            Comparaison des 7 podcasts du catalogue pour calibrer les 3
            lancements de la rentrée.
          </p>
          <div style={{ display: "grid", gap: 10 }}>
            {DEMO_DURATION_BENCHMARK.map((item) => (
              <div key={item.format}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 13,
                    marginBottom: 4,
                    gap: 8,
                  }}
                >
                  <strong>{item.format}</strong>
                  <span className="tabular">
                    {item.completion} % · {item.avgEcoutes} écoutes
                  </span>
                </div>
                <div
                  style={{
                    height: 8,
                    borderRadius: 9999,
                    background: "var(--muted)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${item.completion}%`,
                      height: "100%",
                      background:
                        item.completion >= 75 ? "#10B981" : "var(--primary)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );

  if (isFoldDualPane) {
    return (
      <>
        <div className="page-header">
          <div>
            <h1>Audience &amp; Intégration API</h1>
            <p className="page-subtitle">
              Synchronisation externe (C11/C12) et analyse d&apos;audience
              Direction.
            </p>
          </div>
        </div>

        <div className="fold-hinge-note">
          Mode Dual-Pane · Connecteur RSS à gauche · Analyse Direction à droite
        </div>

        <div className="fold-dual-pane">
          <div className="fold-pane">{syncLayerContent}</div>
          <div className="fold-pane">{directionAnalyticsContent}</div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Audience &amp; Intégration API</h1>
          <p className="page-subtitle">
            Synchronisation externe paramétrable (C11/C12) et pilotage de la
            rétention pour la Direction.
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gap: 18 }}>
        {syncLayerContent}
        {directionAnalyticsContent}
      </div>
    </>
  );
}
