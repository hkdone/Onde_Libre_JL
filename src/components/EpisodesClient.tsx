"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Info, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useIsFoldDualPane } from "@/lib/useFoldable";
import {
  Emission,
  Episode,
  EpisodeStatus,
  formatDateFr,
  STATUS_META,
  STATUS_ORDER,
  UserRole,
} from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

interface EpisodesClientProps {
  initialEpisodes: Episode[];
  emissions: Emission[];
  role: UserRole;
  initialOnlyBlocked?: boolean;
}

export function EpisodesClient({
  initialEpisodes,
  emissions,
  role,
  initialOnlyBlocked = false,
}: EpisodesClientProps) {
  const supabase = createClient();
  const isFoldDualPane = useIsFoldDualPane();

  const [episodes, setEpisodes] = useState<Episode[]>(initialEpisodes);
  const [filterEmission, setFilterEmission] = useState<string>("all");
  const [onlyBlocked, setOnlyBlocked] = useState<boolean>(initialOnlyBlocked);
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [mobileStatus, setMobileStatus] = useState<EpisodeStatus | "all">(
    "all"
  );

  const [foldSelectedId, setFoldSelectedId] = useState<string>(
    initialEpisodes[0]?.id ?? ""
  );
  const [foldBlockerDraft, setFoldBlockerDraft] = useState<string>(
    initialEpisodes[0]?.notes_blocage ?? ""
  );

  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [draftStatus, setDraftStatus] = useState<EpisodeStatus>("idee");
  const [draftBlocker, setDraftBlocker] = useState<string>("");
  const [isNewOpen, setIsNewOpen] = useState(false);

  const [newEmissionId, setNewEmissionId] = useState<string>(
    emissions[0]?.id ?? ""
  );
  const [newNumero, setNewNumero] = useState<string>("1");
  const [newTitre, setNewTitre] = useState<string>("");
  const [newDateCible, setNewDateCible] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const refreshEpisodes = async () => {
    setLoading(true);
    setErrorMsg(null);
    const { data, error } = await supabase
      .from("episodes")
      .select(
        "id, emission_id, numero_episode, titre, statut, date_cible_publication, responsable_id, notes_blocage, updated_at, emission:emissions(id, titre, statut), episode_invites(statut_invitation, invite:invites(id, nom_complet))"
      )
      .order("numero_episode", { ascending: false });

    setLoading(false);
    if (error) {
      setErrorMsg(
        "Impossible de charger les épisodes pour le moment. Vérifiez votre connexion et réessayez."
      );
      return;
    }
    setEpisodes((data as unknown as Episode[]) ?? []);
  };

  const visibleEpisodes = useMemo(() => {
    return episodes.filter((ep) => {
      if (filterEmission !== "all" && ep.emission_id !== filterEmission) {
        return false;
      }
      if (onlyBlocked && !(ep.notes_blocage ?? "").trim()) {
        return false;
      }
      return true;
    });
  }, [episodes, filterEmission, onlyBlocked]);

  const blockedCount = useMemo(
    () => episodes.filter((e) => (e.notes_blocage ?? "").trim().length > 0).length,
    [episodes]
  );

  const canCreate = role !== "diffusion";

  const openDetail = (ep: Episode) => {
    setSelectedEpisode(ep);
    setDraftStatus(ep.statut);
    setDraftBlocker(ep.notes_blocage ?? "");
    setErrorMsg(null);
  };

  const handleSaveEpisode = async () => {
    if (!selectedEpisode) return;
    setLoading(true);
    setErrorMsg(null);

    const payload: { statut: EpisodeStatus; notes_blocage?: string | null } = {
      statut: draftStatus,
    };
    if (role !== "diffusion") {
      payload.notes_blocage = draftBlocker.trim() || null;
    }

    const { error } = await supabase
      .from("episodes")
      .update(payload)
      .eq("id", selectedEpisode.id);

    setLoading(false);
    if (error) {
      setErrorMsg(
        "Modification refusée ou impossible pour votre rôle sur cet épisode."
      );
      return;
    }

    setSelectedEpisode(null);
    await refreshEpisodes();
    showToast(
      `Épisode #${String(selectedEpisode.numero_episode).padStart(
        2,
        "0"
      )} mis à jour (${STATUS_META[draftStatus].label}).`
    );
  };

  const handleCreateEpisode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitre.trim() || !newEmissionId) return;
    setLoading(true);
    setErrorMsg(null);

    const { error } = await supabase.from("episodes").insert({
      emission_id: newEmissionId,
      numero_episode: Number(newNumero) || 1,
      titre: newTitre.trim(),
      statut: "idee",
      date_cible_publication: newDateCible || null,
    });

    setLoading(false);
    if (error) {
      if (error.code === "23505") {
        setErrorMsg(
          "Ce numéro d'épisode existe déjà pour cette émission. Choisissez un autre numéro."
        );
      } else {
        setErrorMsg(
          "Impossible de créer l'épisode. Vérifiez vos droits ou les champs saisis."
        );
      }
      return;
    }

    setIsNewOpen(false);
    setNewTitre("");
    await refreshEpisodes();
    showToast("Nouvel épisode créé au statut Idée.");
  };

  const isDiff = role === "diffusion";

  const foldSelectedEp =
    visibleEpisodes.find((e) => e.id === foldSelectedId) ??
    visibleEpisodes[0] ??
    null;

  const selectFoldEpisode = (ep: Episode) => {
    setFoldSelectedId(ep.id);
    setFoldBlockerDraft(ep.notes_blocage ?? "");
    setErrorMsg(null);
  };

  const handleFoldStatusUpdate = async (
    ep: Episode,
    nextStatus: EpisodeStatus
  ) => {
    if (isDiff && !(ep.statut === "monte" && nextStatus === "publie")) {
      return;
    }
    if (ep.statut === nextStatus) return;

    setLoading(true);
    setErrorMsg(null);

    const { error } = await supabase
      .from("episodes")
      .update({ statut: nextStatus })
      .eq("id", ep.id);

    setLoading(false);
    if (error) {
      setErrorMsg(
        "Modification refusée ou impossible pour votre rôle sur cet épisode."
      );
      return;
    }

    await refreshEpisodes();
    showToast(
      `Épisode #${String(ep.numero_episode).padStart(2, "0")} mis à jour (${
        STATUS_META[nextStatus].label
      }).`
    );
  };

  const handleFoldBlockerSave = async (ep: Episode) => {
    if (isDiff) return;
    setLoading(true);
    setErrorMsg(null);

    const { error } = await supabase
      .from("episodes")
      .update({ notes_blocage: foldBlockerDraft.trim() || null })
      .eq("id", ep.id);

    setLoading(false);
    if (error) {
      setErrorMsg(
        "Impossible d'enregistrer la note de blocage pour votre rôle."
      );
      return;
    }

    await refreshEpisodes();
    showToast(
      `Note de blocage mise à jour pour #${String(ep.numero_episode).padStart(
        2,
        "0"
      )}.`
    );
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Épisodes &amp; Pipeline éditorial</h1>
          <p className="page-subtitle">
            Suivi des 5 étapes de production et repérage immédiat des points de
            blocage.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setErrorMsg(null);
              setIsNewOpen(true);
            }}
          >
            <Plus size={18} aria-hidden="true" />
            <span>Nouvel épisode</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="error-banner" role="alert" style={{ marginBottom: 18 }}>
          <div>
            <strong>Une erreur est survenue</strong>
            <div>{errorMsg}</div>
          </div>
          <button type="button" className="btn" onClick={refreshEpisodes}>
            Réessayer
          </button>
        </div>
      )}

      <div className="toolbar">
        <div className="toolbar-group">
          <select
            className="select"
            style={{ width: "auto", minWidth: 220 }}
            aria-label="Filtrer par émission"
            value={filterEmission}
            onChange={(e) => setFilterEmission(e.target.value)}
          >
            <option value="all">
              Toutes les émissions ({emissions.length})
            </option>
            {emissions.map((em) => (
              <option key={em.id} value={em.id}>
                {em.titre}
                {em.statut === "en_preparation" ? " (Rentrée)" : ""}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="toggle-btn"
            aria-pressed={onlyBlocked}
            onClick={() => setOnlyBlocked((v) => !v)}
          >
            Bloqués uniquement ({blockedCount})
          </button>
        </div>

        <div
          className="toolbar-group view-toggle-desktop"
          role="group"
          aria-label="Mode d'affichage"
        >
          <button
            type="button"
            className="toggle-btn"
            aria-pressed={viewMode === "kanban"}
            onClick={() => setViewMode("kanban")}
          >
            Vue Kanban
          </button>
          <button
            type="button"
            className="toggle-btn"
            aria-pressed={viewMode === "list"}
            onClick={() => setViewMode("list")}
          >
            Vue Liste
          </button>
        </div>
      </div>

      <div
        className="mobile-status-pills"
        role="group"
        aria-label="Filtrer par statut sur mobile"
      >
        <button
          type="button"
          className="pill-filter"
          aria-pressed={mobileStatus === "all"}
          onClick={() => setMobileStatus("all")}
        >
          Tous ({visibleEpisodes.length})
        </button>
        {STATUS_ORDER.map((st) => {
          const count = visibleEpisodes.filter((e) => e.statut === st).length;
          return (
            <button
              key={st}
              type="button"
              className="pill-filter"
              aria-pressed={mobileStatus === st}
              onClick={() => setMobileStatus(st)}
            >
              {STATUS_META[st].label} ({count})
            </button>
          );
        })}
      </div>

      {isDiff && (
        <div className="info-banner">
          <Info size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Périmètre Diffusion :</strong> vous pouvez publier les
            épisodes au statut <em>Monté</em> vers <em>Publié</em>. Les étapes
            éditoriales en amont sont verrouillées.
          </div>
        </div>
      )}

      {loading && episodes.length === 0 ? (
        <div className="skeleton-grid" aria-busy="true">
          <div className="skeleton-box" />
          <div className="skeleton-box" />
          <div className="skeleton-box" />
        </div>
      ) : visibleEpisodes.length === 0 ? (
        <div className="empty-state">
          <h2>Aucun épisode trouvé</h2>
          <p style={{ color: "var(--muted-foreground)", margin: "8px 0 18px" }}>
            Aucun épisode ne correspond à vos filtres actuels.
          </p>
          {canCreate && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setIsNewOpen(true)}
            >
              + Créer un épisode
            </button>
          )}
        </div>
      ) : isFoldDualPane && foldSelectedEp ? (
        <>
          <div className="fold-hinge-note">
            Disposition Dual-Pane · Charnière centrale protégée (24 px)
          </div>
          <div className="fold-dual-pane">
            <div className="fold-pane">
              {visibleEpisodes.map((ep) => {
                const hasBlock = Boolean(ep.notes_blocage?.trim());
                const isSelected = ep.id === foldSelectedEp.id;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    className={`episode-card ${hasBlock ? "is-blocked" : ""}`}
                    style={{
                      marginBottom: 10,
                      ...(isSelected
                        ? {
                            borderColor: "var(--primary)",
                            background: "#fdf2f0",
                          }
                        : {}),
                    }}
                    onClick={() => selectFoldEpisode(ep)}
                  >
                    <div className="episode-meta">
                      <span>{ep.emission?.titre ?? "Émission"}</span>
                      <span className="tabular">
                        #{String(ep.numero_episode).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="episode-title">{ep.titre}</div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 6,
                        flexWrap: "wrap",
                      }}
                    >
                      <StatusBadge status={ep.statut} />
                      {hasBlock && (
                        <span className="status-badge status-bloque">
                          Bloqué
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              className="fold-pane card-panel"
              style={{ position: "sticky", top: 68 }}
            >
              <div
                style={{
                  fontSize: 13,
                  color: "var(--muted-foreground)",
                  fontWeight: 600,
                }}
              >
                {foldSelectedEp.emission?.titre ?? "Émission"} · #
                {String(foldSelectedEp.numero_episode).padStart(2, "0")}
              </div>
              <h2 style={{ margin: "4px 0 12px" }}>{foldSelectedEp.titre}</h2>

              <div className="field">
                <label>Pipeline (changement direct)</label>
                <div
                  className="stepper-list"
                  role="radiogroup"
                  aria-label="Statut de l'épisode"
                >
                  {STATUS_ORDER.map((st, idx) => {
                    const disabled =
                      loading ||
                      (isDiff &&
                        !(
                          foldSelectedEp.statut === "monte" &&
                          (st === "monte" || st === "publie")
                        ));
                    const checked = foldSelectedEp.statut === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        className="step-btn"
                        role="radio"
                        aria-checked={checked}
                        disabled={disabled}
                        onClick={() =>
                          handleFoldStatusUpdate(foldSelectedEp, st)
                        }
                      >
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <span
                            className="tabular"
                            style={{
                              fontSize: 12,
                              color: "var(--muted-foreground)",
                              fontWeight: 700,
                            }}
                          >
                            0{idx + 1}
                          </span>
                          <StatusBadge status={st} />
                        </span>
                        <span
                          style={{
                            fontSize: 12,
                            color: "var(--muted-foreground)",
                          }}
                        >
                          {checked ? "Actuel" : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {isDiff && foldSelectedEp.statut !== "monte" && (
                  <small
                    style={{ color: "var(--muted-foreground)", marginTop: 6 }}
                  >
                    Diffusion : seul Monté → Publié est autorisé.
                  </small>
                )}
              </div>

              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="foldBlocker">Note de blocage</label>
                <textarea
                  id="foldBlocker"
                  className="textarea"
                  disabled={isDiff || loading}
                  placeholder="Ex. Attente confirmation invité ou validation audio..."
                  value={foldBlockerDraft}
                  onChange={(e) => setFoldBlockerDraft(e.target.value)}
                />
                {!isDiff && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ marginTop: 8 }}
                    disabled={loading}
                    onClick={() => handleFoldBlockerSave(foldSelectedEp)}
                  >
                    {loading ? "Enregistrement..." : "Enregistrer la note"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      ) : viewMode === "kanban" ? (
        <div className="kanban-board">
          {STATUS_ORDER.filter(
            (st) => mobileStatus === "all" || mobileStatus === st
          ).map((st) => {
            const items = visibleEpisodes.filter((e) => e.statut === st);
            return (
              <section
                key={st}
                className="kanban-col"
                aria-label={`Colonne ${STATUS_META[st].label}`}
              >
                <div className="kanban-col-head">
                  <StatusBadge status={st} />
                  <span className="col-count tabular">{items.length}</span>
                </div>

                {items.length === 0 ? (
                  <div
                    style={{
                      fontSize: 14,
                      color: "var(--muted-foreground)",
                      padding: "8px 4px",
                    }}
                  >
                    Aucun épisode
                  </div>
                ) : (
                  items.map((ep) => {
                    const inviteNames =
                      ep.episode_invites
                        ?.map((l) => l.invite?.nom_complet)
                        .filter(Boolean)
                        .join(", ") || "Aucun invité";
                    const hasBlock = Boolean(ep.notes_blocage?.trim());
                    return (
                      <button
                        key={ep.id}
                        type="button"
                        className={`episode-card ${
                          hasBlock ? "is-blocked" : ""
                        }`}
                        onClick={() => openDetail(ep)}
                      >
                        <div className="episode-meta">
                          <span>{ep.emission?.titre ?? "Émission"}</span>
                          <span className="tabular">
                            #{String(ep.numero_episode).padStart(2, "0")}
                          </span>
                        </div>
                        <div className="episode-title">{ep.titre}</div>
                        {hasBlock && (
                          <div className="blocker-box">
                            <AlertTriangle
                              size={15}
                              style={{ flexShrink: 0, marginTop: 2 }}
                              aria-hidden="true"
                            />
                            <span>
                              <strong>Bloqué :</strong> {ep.notes_blocage}
                            </span>
                          </div>
                        )}
                        <div className="episode-footer">
                          <span>{inviteNames}</span>
                          <span className="tabular">
                            {formatDateFr(ep.date_cible_publication)}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="card-panel table-wrap">
          <table>
            <thead>
              <tr>
                <th>N°</th>
                <th>Épisode</th>
                <th>Statut</th>
                <th>Invité(s)</th>
                <th>Date cible</th>
                <th>État</th>
              </tr>
            </thead>
            <tbody>
              {visibleEpisodes.map((ep) => {
                const inviteNames =
                  ep.episode_invites
                    ?.map((l) => l.invite?.nom_complet)
                    .filter(Boolean)
                    .join(", ") || "—";
                return (
                  <tr
                    key={ep.id}
                    className="clickable-row"
                    onClick={() => openDetail(ep)}
                  >
                    <td className="tabular">
                      #{String(ep.numero_episode).padStart(2, "0")}
                    </td>
                    <td>
                      <strong>{ep.titre}</strong>
                      <div
                        style={{ fontSize: 13, color: "var(--muted-foreground)" }}
                      >
                        {ep.emission?.titre ?? "Émission"}
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={ep.statut} />
                    </td>
                    <td>{inviteNames}</td>
                    <td className="tabular">
                      {formatDateFr(ep.date_cible_publication)}
                    </td>
                    <td>
                      {ep.notes_blocage ? (
                        <span className="status-badge status-bloque">
                          Bloqué
                        </span>
                      ) : (
                        "Fluide"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedEpisode && (
        <div
          className="overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawerTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedEpisode(null);
          }}
        >
          <div className="drawer">
            <div className="sheet-handle" aria-hidden="true" />
            <div className="drawer-head">
              <div>
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--muted-foreground)",
                    fontWeight: 600,
                  }}
                >
                  {selectedEpisode.emission?.titre ?? "Émission"} · Épisode #
                  {String(selectedEpisode.numero_episode).padStart(2, "0")}
                </div>
                <h2 id="drawerTitle" style={{ marginTop: 4 }}>
                  {selectedEpisode.titre}
                </h2>
              </div>
              <button
                type="button"
                className="btn"
                onClick={() => setSelectedEpisode(null)}
              >
                Fermer
              </button>
            </div>

            <div className="field">
              <label>Faire évoluer le statut dans le pipeline</label>
              <div
                className="stepper-list"
                role="radiogroup"
                aria-label="Statut de l'épisode"
              >
                {STATUS_ORDER.map((st, idx) => {
                  const disabled =
                    isDiff &&
                    !(
                      selectedEpisode.statut === "monte" &&
                      (st === "monte" || st === "publie")
                    );
                  const checked = draftStatus === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      className="step-btn"
                      role="radio"
                      aria-checked={checked}
                      disabled={disabled}
                      onClick={() => setDraftStatus(st)}
                    >
                      <span
                        style={{ display: "flex", alignItems: "center", gap: 10 }}
                      >
                        <span
                          className="tabular"
                          style={{
                            fontSize: 13,
                            color: "var(--muted-foreground)",
                            fontWeight: 700,
                          }}
                        >
                          0{idx + 1}
                        </span>
                        <StatusBadge status={st} />
                      </span>
                      <span
                        style={{ fontSize: 13, color: "var(--muted-foreground)" }}
                      >
                        {selectedEpisode.statut === st ? "Actuel" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
              {isDiff && selectedEpisode.statut !== "monte" && (
                <small style={{ color: "var(--muted-foreground)", marginTop: 6 }}>
                  Le rôle Diffusion ne peut modifier que les épisodes prêts
                  (Monté → Publié).
                </small>
              )}
            </div>

            <div className="field">
              <label htmlFor="drawerBlocker">
                Note de blocage (laisser vide si fluide)
              </label>
              <textarea
                id="drawerBlocker"
                className="textarea"
                disabled={isDiff}
                placeholder="Ex. Attente confirmation invité ou validation audio..."
                value={draftBlocker}
                onChange={(e) => setDraftBlocker(e.target.value)}
              />
            </div>

            <div className="drawer-actions">
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={
                  loading || (isDiff && selectedEpisode.statut !== "monte")
                }
                onClick={handleSaveEpisode}
              >
                {loading ? "Enregistrement..." : "Enregistrer"}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setSelectedEpisode(null)}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {isNewOpen && (
        <div
          className="overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="newDrawerTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsNewOpen(false);
          }}
        >
          <form className="drawer" onSubmit={handleCreateEpisode}>
            <div className="sheet-handle" aria-hidden="true" />
            <div className="drawer-head">
              <h2 id="newDrawerTitle">Nouvel épisode</h2>
              <button
                type="button"
                className="btn"
                onClick={() => setIsNewOpen(false)}
              >
                Fermer
              </button>
            </div>

            <div className="field">
              <label htmlFor="newEm">Émission</label>
              <select
                id="newEm"
                className="select"
                value={newEmissionId}
                onChange={(e) => setNewEmissionId(e.target.value)}
              >
                {emissions.map((em) => (
                  <option key={em.id} value={em.id}>
                    {em.titre}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="newNum">Numéro d&apos;épisode</label>
              <input
                id="newNum"
                className="input"
                type="number"
                min={1}
                required
                value={newNumero}
                onChange={(e) => setNewNumero(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="newTitle">Titre provisoire</label>
              <input
                id="newTitle"
                className="input"
                type="text"
                required
                placeholder="Ex. Le futur du reportage audio..."
                value={newTitre}
                onChange={(e) => setNewTitre(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="newDate">Date cible de publication</label>
              <input
                id="newDate"
                className="input"
                type="date"
                value={newDateCible}
                onChange={(e) => setNewDateCible(e.target.value)}
              />
            </div>

            <div className="drawer-actions">
              <button
                type="submit"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={loading}
              >
                {loading ? "Création..." : "Créer au statut Idée"}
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
