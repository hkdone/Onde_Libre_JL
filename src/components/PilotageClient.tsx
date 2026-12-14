import Link from "next/link";
import {
  CampagneSponsor,
  Emission,
  Episode,
  formatDateFr,
  formatEuros,
  ROLE_LABELS,
  STATUS_META,
  STATUS_ORDER,
  UserRole,
} from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

interface PilotageClientProps {
  episodes: Episode[];
  emissions: Emission[];
  campaigns: CampagneSponsor[];
  role: UserRole;
}

export function PilotageClient({
  episodes,
  emissions,
  campaigns,
  role,
}: PilotageClientProps) {
  const enCours = episodes.filter(
    (e) => e.statut === "enregistre" || e.statut === "monte"
  ).length;
  const aVenir = episodes.filter(
    (e) => e.statut === "idee" || e.statut === "invite_confirme"
  ).length;
  const publies = episodes.filter((e) => e.statut === "publie").length;
  const blockedList = episodes.filter(
    (e) => (e.notes_blocage ?? "").trim().length > 0
  );

  const total = episodes.length || 1;
  const totalSponsors = campaigns.reduce(
    (acc, c) => acc + (Number(c.budget_euros) || 0),
    0
  );

  const rentreeEmissions = emissions.filter(
    (e) => e.statut === "en_preparation"
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Pilotage Direction</h1>
          <p className="page-subtitle">
            Vue d&apos;ensemble immédiate de l&apos;activité éditoriale, des
            lancements de rentrée et des campagnes sponsors.
          </p>
        </div>
      </div>

      <div className="direction-hero">
        <div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: "var(--primary)",
              marginBottom: 4,
            }}
          >
            RENTRÉE ÉDITORIALE · {emissions.length} ÉMISSIONS SUIVIES
          </div>
          <h2>Cap sur les {rentreeEmissions.length} nouveaux lancements</h2>
          <p
            style={{
              margin: "4px 0 0",
              color: "var(--muted-foreground)",
              fontSize: 15,
            }}
          >
            {rentreeEmissions.map((e) => e.titre).join(", ")} sont intégrés au
            pipeline commun.
          </p>
        </div>
        <svg
          width="120"
          height="44"
          viewBox="0 0 120 44"
          fill="none"
          aria-hidden="true"
          style={{ flexShrink: 0 }}
        >
          <rect x="6" y="16" width="6" height="12" rx="3" fill="#E5E0D8" />
          <rect x="20" y="8" width="6" height="28" rx="3" fill="#D6D0C6" />
          <rect x="34" y="4" width="6" height="36" rx="3" fill="#B8432E" />
          <rect
            x="48"
            y="12"
            width="6"
            height="20"
            rx="3"
            fill="#B8432E"
            opacity="0.7"
          />
          <rect x="62" y="6" width="6" height="32" rx="3" fill="#B8432E" />
          <rect x="76" y="14" width="6" height="16" rx="3" fill="#D6D0C6" />
          <rect
            x="90"
            y="10"
            width="6"
            height="24"
            rx="3"
            fill="#B8432E"
            opacity="0.5"
          />
          <rect x="104" y="18" width="6" height="8" rx="3" fill="#E5E0D8" />
        </svg>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">En cours (Enreg. / Monté)</div>
          <div className="kpi-value tabular">{enCours}</div>
          <div style={{ fontSize: 13, color: "var(--muted-foreground)" }}>
            En fabrication active
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">À venir (Idée / Invité)</div>
          <div className="kpi-value tabular">{aVenir}</div>
          <div style={{ fontSize: 13, color: "var(--muted-foreground)" }}>
            Planifiés sur la rentrée
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Épisodes publiés</div>
          <div className="kpi-value tabular">{publies}</div>
          <div style={{ fontSize: 13, color: "var(--muted-foreground)" }}>
            En ligne multi-plateformes
          </div>
        </div>
        <Link
          href="/episodes?bloque=1"
          className="kpi-card is-clickable"
          style={{
            borderColor: "var(--danger-border)",
            background: "var(--danger-bg)",
          }}
        >
          <div className="kpi-label" style={{ color: "var(--danger-text)" }}>
            Points de blocage
          </div>
          <div
            className="kpi-value tabular"
            style={{ color: "var(--danger-text)" }}
          >
            {blockedList.length}
          </div>
          <div
            style={{
              fontSize: 13,
              color: "var(--danger-text)",
              fontWeight: 600,
            }}
          >
            Filtrer les blocages →
          </div>
        </Link>
      </div>

      <div className="card-panel" style={{ marginBottom: 24 }}>
        <h2>Répartition du pipeline ({episodes.length} épisodes)</h2>
        <div className="pipeline-bar" aria-hidden="true">
          {STATUS_ORDER.map((st) => {
            const count = episodes.filter((e) => e.statut === st).length;
            const pct = Math.round((count / total) * 100);
            return (
              <div
                key={st}
                style={{
                  width: `${pct}%`,
                  background: STATUS_META[st].barColor,
                }}
                title={`${STATUS_META[st].label} : ${count}`}
              />
            );
          })}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {STATUS_ORDER.map((st) => {
            const count = episodes.filter((e) => e.statut === st).length;
            return (
              <span
                key={st}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <StatusBadge status={st} />
                <strong className="tabular">{count}</strong>
              </span>
            );
          })}
        </div>
      </div>

      {role === "direction" ? (
        <div className="card-panel">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div>
              <h2>Campagnes Sponsors (Données sensibles Direction)</h2>
              <div style={{ fontSize: 14, color: "var(--muted-foreground)" }}>
                Total engagé :{" "}
                <strong className="tabular" style={{ color: "var(--primary)" }}>
                  {formatEuros(totalSponsors)}
                </strong>{" "}
                sur {campaigns.length} campagnes
              </div>
            </div>
            <span className="status-badge status-publie">
              Accès autorisé · Direction
            </span>
          </div>

          <div className="table-wrap sponsor-table-desktop">
            <table>
              <thead>
                <tr>
                  <th>Annonceur</th>
                  <th>Campagne</th>
                  <th>Périmètre</th>
                  <th>Budget</th>
                  <th>Période</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.annonceur}</strong>
                    </td>
                    <td>{c.nom_campagne}</td>
                    <td>{c.perimetre ?? "—"}</td>
                    <td className="tabular">
                      <strong>{formatEuros(c.budget_euros)}</strong>
                    </td>
                    <td className="tabular">
                      {formatDateFr(c.date_debut)} – {formatDateFr(c.date_fin)}
                    </td>
                    <td>{c.statut}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="sponsor-cards-mobile">
            {campaigns.map((c) => (
              <div key={c.id} className="sponsor-card-item">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 8,
                  }}
                >
                  <strong>{c.annonceur}</strong>
                  <strong
                    className="tabular"
                    style={{ color: "var(--primary)" }}
                  >
                    {formatEuros(c.budget_euros)}
                  </strong>
                </div>
                <div style={{ fontSize: 14 }}>
                  {c.nom_campagne} · {c.perimetre ?? "—"}
                </div>
                <div style={{ fontSize: 13, color: "var(--muted-foreground)" }}>
                  {formatDateFr(c.date_debut)} – {formatDateFr(c.date_fin)} ·{" "}
                  {c.statut}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="card-panel" style={{ background: "var(--muted)" }}>
          <h2>Campagnes Sponsors — Accès restreint (RLS)</h2>
          <p style={{ color: "var(--muted-foreground)", margin: "8px 0 0" }}>
            Les données financières et contractuelles des annonceurs sont
            strictement réservées au rôle <strong>Direction</strong> (Camille
            Vasseur). Aucune donnée sponsor n&apos;est chargée pour le rôle{" "}
            <em>{ROLE_LABELS[role]}</em>.
          </p>
        </div>
      )}
    </>
  );
}
