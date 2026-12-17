"use client";

import Link from "next/link";
import { useIsFoldDualPane } from "@/lib/useFoldable";
import {
  CampagneSponsor,
  Emission,
  Episode,
  formatDateFr,
  formatEuros,
  Profile,
  ROLE_LABELS,
  STATUS_META,
  STATUS_ORDER,
  UserRole,
} from "@/lib/types";
import { RlsCheckCard } from "./RlsCheckCard";
import { StatusBadge } from "./StatusBadge";
import { TeamAccessPanel } from "./TeamAccessPanel";

interface PilotageClientProps {
  episodes: Episode[];
  emissions: Emission[];
  campaigns: CampagneSponsor[];
  teamProfiles: Profile[];
  currentUserId: string;
  role: UserRole;
}

export function PilotageClient({
  episodes,
  emissions,
  campaigns,
  teamProfiles,
  currentUserId,
  role,
}: PilotageClientProps) {
  const isFoldDualPane = useIsFoldDualPane();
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

  const emissionMap = new Map(emissions.map((em) => [em.id, em.titre]));

  if (isFoldDualPane) {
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

        <div className="fold-hinge-note">
          Pilotage Dual-Pane · Synthèse éditoriale à gauche · Rentrée &amp;
          Sponsors à droite
        </div>

        <div className="fold-dual-pane">
          <div className="fold-pane">
            <div
              className="kpi-grid"
              style={{
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: 10,
                marginBottom: 14,
              }}
            >
              <div className="kpi-card" style={{ padding: 14 }}>
                <div className="kpi-label">En cours</div>
                <div className="kpi-value tabular" style={{ fontSize: 26 }}>
                  {enCours}
                </div>
              </div>
              <div className="kpi-card" style={{ padding: 14 }}>
                <div className="kpi-label">À venir</div>
                <div className="kpi-value tabular" style={{ fontSize: 26 }}>
                  {aVenir}
                </div>
              </div>
              <div className="kpi-card" style={{ padding: 14 }}>
                <div className="kpi-label">Publiés</div>
                <div className="kpi-value tabular" style={{ fontSize: 26 }}>
                  {publies}
                </div>
              </div>
              <Link
                href="/episodes?bloque=1"
                className="kpi-card is-clickable"
                style={{
                  padding: 14,
                  borderColor: "var(--danger-border)",
                  background: "var(--danger-bg)",
                }}
              >
                <div
                  className="kpi-label"
                  style={{ color: "var(--danger-text)" }}
                >
                  Bloqués
                </div>
                <div
                  className="kpi-value tabular"
                  style={{ fontSize: 26, color: "var(--danger-text)" }}
                >
                  {blockedList.length}
                </div>
              </Link>
            </div>

            <div className="card-panel" style={{ marginBottom: 14 }}>
              <h2 style={{ fontSize: 18 }}>
                Pipeline ({episodes.length} épisodes)
              </h2>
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
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {STATUS_ORDER.map((st) => {
                  const count = episodes.filter((e) => e.statut === st).length;
                  return (
                    <span
                      key={st}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <StatusBadge status={st} />
                      <strong className="tabular">{count}</strong>
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="card-panel">
              <h2 style={{ fontSize: 18, marginBottom: 10 }}>
                Points de blocage à arbitrer ({blockedList.length})
              </h2>
              {blockedList.length === 0 ? (
                <p
                  style={{
                    margin: 0,
                    fontSize: 14,
                    color: "var(--muted-foreground)",
                  }}
                >
                  Aucun blocage actif sur le studio.
                </p>
              ) : (
                blockedList.map((ep) => (
                  <Link
                    key={ep.id}
                    href="/episodes?bloque=1"
                    className="blocker-action-card"
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 8,
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      <span>
                        {emissionMap.get(ep.emission_id) ?? "Émission"} · #
                        {String(ep.numero_episode).padStart(2, "0")}
                      </span>
                      <span>Ouvrir →</span>
                    </div>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: 14,
                        color: "var(--foreground)",
                      }}
                    >
                      {ep.titre}
                    </div>
                    <div style={{ fontSize: 13 }}>{ep.notes_blocage}</div>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="fold-pane">
            <div className="card-panel" style={{ marginBottom: 14 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "var(--primary)",
                  marginBottom: 2,
                }}
              >
                RENTRÉE ÉDITORIALE
              </div>
              <h2 style={{ fontSize: 18, marginBottom: 8 }}>
                {rentreeEmissions.length} nouveaux podcasts suivis
              </h2>
              {rentreeEmissions.map((em) => {
                const ep = episodes.find((x) => x.emission_id === em.id);
                return (
                  <div
                    key={em.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      padding: "8px 0",
                      borderBottom: "1px solid var(--border)",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>
                        {em.titre}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--muted-foreground)",
                        }}
                      >
                        {em.type_emission === "original"
                          ? "Original"
                          : "Podcast de marque"}
                      </div>
                    </div>
                    {ep ? (
                      <StatusBadge status={ep.statut} />
                    ) : (
                      <span
                        style={{
                          fontSize: 12,
                          color: "var(--muted-foreground)",
                        }}
                      >
                        À planifier
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {role === "direction" ? (
              <div className="card-panel">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 8,
                  }}
                >
                  <h2 style={{ fontSize: 18 }}>Campagnes Sponsors</h2>
                  <span className="status-badge status-publie">Direction</span>
                </div>
                <div
                  style={{
                    background: "var(--muted)",
                    borderRadius: "var(--radius-sm)",
                    padding: "10px 12px",
                    marginBottom: 12,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: 13,
                      color: "var(--muted-foreground)",
                      fontWeight: 600,
                    }}
                  >
                    Total engagé ({campaigns.length} campagnes)
                  </span>
                  <strong
                    className="tabular"
                    style={{ fontSize: 17, color: "var(--primary)" }}
                  >
                    {formatEuros(totalSponsors)}
                  </strong>
                </div>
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
                    <div
                      style={{
                        fontSize: 13,
                        color: "var(--muted-foreground)",
                      }}
                    >
                      {formatDateFr(c.date_debut)} – {formatDateFr(c.date_fin)}{" "}
                      · {c.statut}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="card-panel" style={{ background: "var(--muted)" }}>
                <h2 style={{ fontSize: 18 }}>
                  Campagnes Sponsors — Accès restreint (RLS)
                </h2>
                <p
                  style={{
                    color: "var(--muted-foreground)",
                    margin: "8px 0 0",
                    fontSize: 14,
                  }}
                >
                  Les données financières et contractuelles des annonceurs sont
                  strictement réservées au rôle <strong>Direction</strong>{" "}
                  (Camille Vasseur). Aucune donnée sponsor n&apos;est chargée
                  pour le rôle <em>{ROLE_LABELS[role]}</em>.
                </p>
              </div>
            )}

            {role === "direction" ? (
              <TeamAccessPanel
                initialProfiles={teamProfiles}
                currentUserId={currentUserId}
              />
            ) : (
              <RlsCheckCard role={role} />
            )}
          </div>
        </div>
      </>
    );
  }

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

      {role === "direction" ? (
        <TeamAccessPanel
          initialProfiles={teamProfiles}
          currentUserId={currentUserId}
        />
      ) : (
        <RlsCheckCard role={role} />
      )}
    </>
  );
}
