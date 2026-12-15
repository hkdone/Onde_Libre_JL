"use client";

import { useMemo, useState } from "react";
import { Lock, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useIsFoldDualPane } from "@/lib/useFoldable";
import {
  formatDateFr,
  getInitials,
  Invite,
  UserRole,
} from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

interface InvitesClientProps {
  initialInvites: Invite[];
  role: UserRole;
}

export function InvitesClient({ initialInvites, role }: InvitesClientProps) {
  const supabase = createClient();
  const isFoldDualPane = useIsFoldDualPane();

  const [invites, setInvites] = useState<Invite[]>(initialInvites);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(
    initialInvites[0]?.id ?? ""
  );
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  const [isNewOpen, setIsNewOpen] = useState(false);
  const [nomComplet, setNomComplet] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [canalContact, setCanalContact] = useState("Email professionnel");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const canEdit = role !== "diffusion";

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const refreshInvites = async () => {
    setLoading(true);
    setErrorMsg(null);
    const { data, error } = await supabase
      .from("invites")
      .select(
        "id, nom_complet, email, telephone, organisation, canal_contact, notes, episode_invites(statut_invitation, episode:episodes(id, numero_episode, titre, statut, date_cible_publication, emission:emissions(titre)))"
      )
      .order("nom_complet");

    setLoading(false);
    if (error) {
      setErrorMsg("Impossible de charger l'annuaire des invités.");
      return;
    }
    const rows = (data as unknown as Invite[]) ?? [];
    setInvites(rows);
    if (rows.length > 0 && !selectedId) setSelectedId(rows[0].id);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return invites;
    return invites.filter((g) =>
      `${g.nom_complet} ${g.organisation ?? ""}`.toLowerCase().includes(q)
    );
  }, [invites, search]);

  const selected =
    filtered.find((g) => g.id === selectedId) ?? filtered[0] ?? null;

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomComplet.trim()) return;
    setLoading(true);
    setErrorMsg(null);

    const { error } = await supabase.from("invites").insert({
      nom_complet: nomComplet.trim(),
      email: email.trim() || null,
      telephone: telephone.trim() || null,
      organisation: organisation.trim() || null,
      canal_contact: canalContact.trim() || null,
      notes: notes.trim() || null,
    });

    setLoading(false);
    if (error) {
      if (error.code === "23505") {
        setErrorMsg(
          "Un invité existe déjà avec cette adresse e-mail (contrainte anti-doublon)."
        );
      } else {
        setErrorMsg(
          "Impossible d'enregistrer cet invité. Vérifiez vos droits ou les champs."
        );
      }
      return;
    }

    setIsNewOpen(false);
    setNomComplet("");
    setEmail("");
    setTelephone("");
    setOrganisation("");
    setNotes("");
    await refreshInvites();
    showToast("Nouvel invité ajouté à l'annuaire.");
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Annuaire Invités</h1>
          <p className="page-subtitle">
            Fiche unique anti-doublon, coordonnées de contact et historique
            complet des épisodes.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setErrorMsg(null);
              setIsNewOpen(true);
            }}
          >
            <Plus size={18} aria-hidden="true" />
            <span>Nouvel invité</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="error-banner" role="alert" style={{ marginBottom: 18 }}>
          <div>
            <strong>Erreur</strong>
            <div>{errorMsg}</div>
          </div>
          <button type="button" className="btn" onClick={refreshInvites}>
            Réessayer
          </button>
        </div>
      )}

      {role === "diffusion" ? (
        <div className="info-banner">
          <Lock size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Protection des données personnelles (RLS) :</strong> en
            tant que rôle <em>Diffusion</em>, les coordonnées privées (e-mail,
            téléphone, notes éditoriales) sont bloquées au niveau de la base de
            données Supabase.
          </div>
        </div>
      ) : (
        <>
          <div className="toolbar">
            <input
              className="input"
              style={{ maxWidth: 380 }}
              type="search"
              placeholder="Rechercher un invité ou une organisation..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Rechercher un invité"
            />
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <h2>Aucun invité trouvé</h2>
              <p style={{ color: "var(--muted-foreground)" }}>
                Essayez un autre mot-clé ou ajoutez une nouvelle fiche invité.
              </p>
            </div>
          ) : (
            <>
              {isFoldDualPane && (
                <div className="fold-hinge-note">
                  Annuaire à gauche · Fiche &amp; historique à droite (Dual-Pane)
                </div>
              )}
              <div className={isFoldDualPane ? "fold-dual-pane" : "split-grid"}>
                <div
                  className={`fold-pane guests-list-pane ${
                    mobileDetailOpen ? "is-hidden-mobile" : ""
                  }`}
                >
                {filtered.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className="guest-item"
                    aria-selected={selected?.id === g.id}
                    onClick={() => {
                      setSelectedId(g.id);
                      setMobileDetailOpen(true);
                    }}
                  >
                    <div className="avatar-monogram" aria-hidden="true">
                      {getInitials(g.nom_complet)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700 }}>{g.nom_complet}</div>
                      <div
                        style={{
                          fontSize: 14,
                          color: "var(--muted-foreground)",
                        }}
                      >
                        {g.organisation ?? "Indépendant"}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div
                className={`fold-pane guests-detail-pane ${
                  !mobileDetailOpen ? "is-hidden-mobile" : ""
                }`}
              >
                {selected && (
                  <>
                    <button
                      type="button"
                      className="btn mobile-back-btn"
                      onClick={() => setMobileDetailOpen(false)}
                    >
                      ← Retour à l&apos;annuaire
                    </button>
                    <div className="card-panel">
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: 12,
                          marginBottom: 16,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                          }}
                        >
                          <div
                            className="avatar-monogram"
                            style={{
                              width: 48,
                              height: 48,
                              background: "var(--primary)",
                              color: "#ffffff",
                              borderColor: "var(--primary)",
                            }}
                            aria-hidden="true"
                          >
                            {getInitials(selected.nom_complet)}
                          </div>
                          <div>
                            <h2>{selected.nom_complet}</h2>
                            <div style={{ color: "var(--muted-foreground)" }}>
                              {selected.organisation ?? "Indépendant"}
                            </div>
                          </div>
                        </div>
                        {selected.canal_contact && (
                          <span className="user-role-pill">
                            {selected.canal_contact}
                          </span>
                        )}
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fit, minmax(180px, 1fr))",
                          gap: 12,
                          background: "var(--muted)",
                          padding: 14,
                          borderRadius: "var(--radius-sm)",
                          marginBottom: 18,
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontSize: 13,
                              color: "var(--muted-foreground)",
                            }}
                          >
                            E-mail (sensible)
                          </div>
                          <strong style={{ wordBreak: "break-word" }}>
                            {selected.email ?? "Non renseigné"}
                          </strong>
                        </div>
                        <div>
                          <div
                            style={{
                              fontSize: 13,
                              color: "var(--muted-foreground)",
                            }}
                          >
                            Téléphone (sensible)
                          </div>
                          <strong className="tabular">
                            {selected.telephone ?? "Non renseigné"}
                          </strong>
                        </div>
                      </div>

                      <div style={{ marginBottom: 20 }}>
                        <div
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            marginBottom: 4,
                          }}
                        >
                          Notes éditoriales &amp; contraintes
                        </div>
                        <p
                          style={{
                            margin: 0,
                            color: "var(--muted-foreground)",
                          }}
                        >
                          {selected.notes ?? "Aucune note particulière."}
                        </p>
                      </div>

                      <h3 style={{ fontSize: 16, margin: "0 0 10px" }}>
                        Historique de participation (
                        {selected.episode_invites?.length ?? 0})
                      </h3>
                      {isFoldDualPane ? (
                        !selected.episode_invites ||
                        selected.episode_invites.length === 0 ? (
                          <p
                            style={{
                              color: "var(--muted-foreground)",
                              fontSize: 14,
                              margin: 0,
                            }}
                          >
                            Aucune participation enregistrée.
                          </p>
                        ) : (
                          selected.episode_invites.map(
                            (link, idx) =>
                              link.episode && (
                                <div
                                  key={`${link.episode.id}-${idx}`}
                                  className="history-card-item"
                                >
                                  <div
                                    style={{
                                      fontWeight: 600,
                                      fontSize: 14,
                                      lineHeight: 1.35,
                                    }}
                                  >
                                    {link.episode.titre}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: 13,
                                      color: "var(--muted-foreground)",
                                    }}
                                  >
                                    {link.episode.emission?.titre ?? "Émission"}{" "}
                                    · #
                                    {String(
                                      link.episode.numero_episode
                                    ).padStart(2, "0")}
                                  </div>
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                      gap: 8,
                                      flexWrap: "wrap",
                                    }}
                                  >
                                    <StatusBadge
                                      status={link.episode.statut}
                                    />
                                    <span
                                      className="tabular"
                                      style={{
                                        fontSize: 13,
                                        color: "var(--muted-foreground)",
                                      }}
                                    >
                                      {formatDateFr(
                                        link.episode.date_cible_publication
                                      )}
                                    </span>
                                  </div>
                                </div>
                              )
                          )
                        )
                      ) : (
                        <div className="table-wrap">
                          <table>
                            <thead>
                              <tr>
                                <th>Épisode</th>
                                <th>Statut</th>
                                <th>Date cible</th>
                              </tr>
                            </thead>
                            <tbody>
                              {!selected.episode_invites ||
                              selected.episode_invites.length === 0 ? (
                                <tr>
                                  <td colSpan={3}>
                                    Aucune participation enregistrée.
                                  </td>
                                </tr>
                              ) : (
                                selected.episode_invites.map(
                                  (link, idx) =>
                                    link.episode && (
                                      <tr key={`${link.episode.id}-${idx}`}>
                                        <td>
                                          <strong>{link.episode.titre}</strong>
                                          <div
                                            style={{
                                              fontSize: 13,
                                              color: "var(--muted-foreground)",
                                            }}
                                          >
                                            {link.episode.emission?.titre ??
                                              "Émission"}{" "}
                                            · #
                                            {String(
                                              link.episode.numero_episode
                                            ).padStart(2, "0")}
                                          </div>
                                        </td>
                                        <td>
                                          <StatusBadge
                                            status={link.episode.statut}
                                          />
                                        </td>
                                        <td className="tabular">
                                          {formatDateFr(
                                            link.episode.date_cible_publication
                                          )}
                                        </td>
                                      </tr>
                                    )
                                )
                              )}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
              </div>
            </>
          )}
        </>
      )}

      {isNewOpen && (
        <div
          className="overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="newInviteTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsNewOpen(false);
          }}
        >
          <form className="drawer" onSubmit={handleCreateInvite}>
            <div className="sheet-handle" aria-hidden="true" />
            <div className="drawer-head">
              <h2 id="newInviteTitle">Nouvel invité</h2>
              <button
                type="button"
                className="btn"
                onClick={() => setIsNewOpen(false)}
              >
                Fermer
              </button>
            </div>

            <div className="field">
              <label htmlFor="invNom">Nom complet</label>
              <input
                id="invNom"
                className="input"
                type="text"
                required
                value={nomComplet}
                onChange={(e) => setNomComplet(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="invOrg">Organisation / Média</label>
              <input
                id="invOrg"
                className="input"
                type="text"
                value={organisation}
                onChange={(e) => setOrganisation(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="invEmail">E-mail (unique anti-doublon)</label>
              <input
                id="invEmail"
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="invTel">Téléphone</label>
              <input
                id="invTel"
                className="input"
                type="text"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="invCanal">Canal de contact</label>
              <input
                id="invCanal"
                className="input"
                type="text"
                value={canalContact}
                onChange={(e) => setCanalContact(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="invNotes">Notes éditoriales</label>
              <textarea
                id="invNotes"
                className="textarea"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="drawer-actions">
              <button
                type="submit"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={loading}
              >
                {loading ? "Enregistrement..." : "Ajouter à l'annuaire"}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setIsNewOpen(false)}
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {toastMsg && (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </>
  );
}
