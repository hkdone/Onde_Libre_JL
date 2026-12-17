export type UserRole = "production" | "diffusion" | "direction";
export type ProfileStatus = "en_attente" | "actif" | "desactive";
export type EpisodeStatus =
  | "idee"
  | "invite_confirme"
  | "enregistre"
  | "monte"
  | "publie";

export interface Profile {
  id: string;
  nom_complet: string | null;
  email: string;
  role: UserRole;
  statut: ProfileStatus;
}

export interface Emission {
  id: string;
  titre: string;
  thematique: string | null;
  type_emission: "original" | "marque";
  statut: "en_preparation" | "active" | "archivee";
}

export interface EpisodeInviteSummary {
  statut_invitation: string;
  invite: {
    id: string;
    nom_complet: string;
  } | null;
}

export interface Episode {
  id: string;
  emission_id: string;
  numero_episode: number;
  titre: string;
  statut: EpisodeStatus;
  date_cible_publication: string | null;
  responsable_id: string | null;
  notes_blocage: string | null;
  updated_at: string;
  emission?: {
    id: string;
    titre: string;
    statut: string;
  } | null;
  episode_invites?: EpisodeInviteSummary[];
}

export interface InviteEpisodeLink {
  statut_invitation: string;
  episode: {
    id: string;
    numero_episode: number;
    titre: string;
    statut: EpisodeStatus;
    date_cible_publication: string | null;
    emission: {
      titre: string;
    } | null;
  } | null;
}

export interface Invite {
  id: string;
  nom_complet: string;
  email: string | null;
  telephone: string | null;
  organisation: string | null;
  canal_contact: string | null;
  notes: string | null;
  episode_invites?: InviteEpisodeLink[];
}

export interface CampagneSponsor {
  id: string;
  annonceur: string;
  nom_campagne: string;
  perimetre: string | null;
  budget_euros: number | null;
  date_debut: string;
  date_fin: string;
  statut: "en_negociation" | "active" | "terminee" | "annulee";
  episode_sponsors?: {
    emplacement: string;
    episode: {
      numero_episode: number;
      titre: string;
      emission: {
        titre: string;
      } | null;
    } | null;
  }[];
}

export interface DiffusionOption {
  id: string;
  episode_id: string;
  plateforme: string;
  url_externe: string | null;
  episode_titre: string;
  emission_titre: string;
}

export interface RssFeedItem {
  title: string;
  pubDate: string | null;
  guid: string | null;
  duration: string | null;
  audioUrl: string | null;
}

export interface MetriqueAudience {
  id: string;
  diffusion_id: string;
  source_api: string;
  ecoutes_total: number | null;
  payload_brut: {
    channelTitle?: string;
    feedUrl?: string;
    latencyMs?: number;
    itemsCount?: number;
    items?: RssFeedItem[];
    [key: string]: unknown;
  } | null;
  statut_synchro: "ok" | "erreur" | "cache";
  message_erreur: string | null;
  synced_at: string;
}

export type DirectiveDestinataire = "production" | "diffusion" | "tous";
export type DirectiveStatut = "a_faire" | "en_cours" | "traitee";

export interface DirectiveDirection {
  id: string;
  episode_id: string;
  zap_minute: number | null;
  diagnostic_pourquoi: string;
  conseil_action: string;
  directive_direction: string | null;
  destinataire: DirectiveDestinataire;
  statut: DirectiveStatut;
  retour_equipe: string | null;
  updated_at: string;
  episode?: {
    id: string;
    numero_episode: number;
    titre: string;
    statut: EpisodeStatus;
    emission: {
      titre: string;
    } | null;
  } | null;
}

export const STATUS_ORDER: EpisodeStatus[] = [
  "idee",
  "invite_confirme",
  "enregistre",
  "monte",
  "publie",
];

export const STATUS_META: Record<
  EpisodeStatus,
  { label: string; badgeClass: string; barColor: string }
> = {
  idee: {
    label: "Idée",
    badgeClass: "status-idee",
    barColor: "#94A3B8",
  },
  invite_confirme: {
    label: "Invité confirmé",
    badgeClass: "status-invite_confirme",
    barColor: "#3B82F6",
  },
  enregistre: {
    label: "Enregistré",
    badgeClass: "status-enregistre",
    barColor: "#F59E0B",
  },
  monte: {
    label: "Monté",
    badgeClass: "status-monte",
    barColor: "#A855F7",
  },
  publie: {
    label: "Publié",
    badgeClass: "status-publie",
    barColor: "#10B981",
  },
};

export const ROLE_LABELS: Record<UserRole, string> = {
  direction: "Direction (accès complet)",
  production: "Production éditoriale",
  diffusion: "Diffusion & audience",
};

export function formatDateFr(isoDate: string | null | undefined): string {
  if (!isoDate) return "—";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatEuros(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return "—";
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getInitials(name: string): string {
  const parts = name
    .replace(/^(Dr\.|Mme|M\.)\s+/i, "")
    .trim()
    .split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
