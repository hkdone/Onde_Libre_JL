"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Save,
  TrendingDown,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useIsFoldDualPane } from "@/lib/useFoldable";
import {
  DirectiveDestinataire,
  DirectiveDirection,
  DirectiveStatut,
  ROLE_LABELS,
  UserRole,
} from "@/lib/types";

interface DirectivesClientProps {
  initialDirectives: DirectiveDirection[];
  role: UserRole;
}

const STATUT_LABELS: Record<DirectiveStatut, string> = {
  a_faire: "À faire",
  en_cours: "En cours",
  traitee: "Traitée",
};

const DESTINATAIRE_LABELS: Record<DirectiveDestinataire, string> = {
  production: "Production éditoriale",
  diffusion: "Diffusion & audience",
  tous: "Production & Diffusion",
};

export function DirectivesClient({
  initialDirectives,
  role,
}: DirectivesClientProps) {
  const supabase = createClient();
  const isFoldDualPane = useIsFoldDualPane();

  const [directives, setDirectives] =
    useState<DirectiveDirection[]>(initialDirectives);
  const [selectedId, setSelectedId] = useState<string>(
    initialDirectives[0]?.id ?? ""
  );
  const [draftStatut, setDraftStatut] = useState<DirectiveStatut>(
    initialDirectives[0]?.statut ?? "a_faire"
  );
  const [draftRetour, setDraftRetour] = useState<string>(
    initialDirectives[0]?.retour_equipe ?? ""
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const selectedDirective =
    directives.find((d) => d.id === selectedId) ?? directives[0] ?? null;

  const selectDirective = (item: DirectiveDirection) => {
    setSelectedId(item.id);
    setDraftStatut(item.statut);
    setDraftRetour(item.retour_equipe ?? "");
    setFeedback(null);
  };

  const handleSaveTeamUpdate = async (
    id: string,
    statut: DirectiveStatut,
    retourEquipe: string
  ) => {
    setSavingId(id);
    setFeedback(null);

    const { data, error } = await supabase
      .from("directives_direction")
      .update({
        statut,
        retour_equipe: retourEquipe.trim() || null,
      })
      .eq("id", id)
      .select(
        "id, episode_id, zap_minute, diagnostic_pourquoi, conseil_action, directive_direction, destinataire, statut, retour_equipe, updated_at"
      )
      .single();

    setSavingId(null);

    if (error || !data) {
      setFeedback({
        type: "error",
        text: "Impossible d'enregistrer votre retour. Vérifiez vos droits d'accès.",
      });
      return;
    }

    const updated = data as DirectiveDirection;
    setDirectives((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              statut: updated.statut,
              retour_equipe: updated.retour_equipe,
              updated_at: updated.updated_at,
            }
          : item
      )
    );
    setFeedback({
      type: "ok",
      text: "Statut et retour équipe enregistrés en base pour la Direction.",
    });
  };

  const renderDetailCard = (item: DirectiveDirection, controlledByState: boolean) => {
    const currentStatut = controlledByState ? draftStatut : item.statut;
    const currentRetour = controlledByState
      ? draftRetour
      : item.retour_equipe ?? "";

    return (
      <div className="card-panel" style={{ display: "grid", gap: 12 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div style={{ fontSize: 13, color: "var(--muted-foreground)" }}>
              {item.episode?.emission?.titre ?? "Émission"} · #
              {item.episode?.numero_episode ?? "?"}
            </div>
            <h2 style={{ fontSize: 18 }}>
              {item.episode?.titre ?? "Épisode suivi"}
            </h2>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {typeof item.zap_minute === "number" && (
              <span className="status-badge status-enregistre">
                <TrendingDown size={13} aria-hidden="true" />
                <span>Zap : {item.zap_minute} min</span>
              </span>
            )}
            <span
              className={`status-badge ${
                item.statut === "traitee"
                  ? "status-publie"
                  : item.statut === "en_cours"
                  ? "status-enregistre"
                  : "status-idee"
              }`}
            >
              {STATUT_LABELS[item.statut]}
            </span>
          </div>
        </div>

        <div
          style={{
            padding: "10px 12px",
            borderRadius: "var(--radius-sm)",
            background: "var(--muted)",
            fontSize: 13,
            display: "grid",
            gap: 6,
          }}
        >
          <div>
            <strong>Destinataire :</strong>{" "}
            {DESTINATAIRE_LABELS[item.destinataire]}
          </div>
          <div>
            <strong>Pourquoi (analyse Direction) :</strong>{" "}
            {item.diagnostic_pourquoi}
          </div>
          <div>
            <strong>Piste d&apos;amélioration :</strong> {item.conseil_action}
          </div>
          {item.directive_direction && (
            <div>
              <strong>Note éditoriale :</strong> {item.directive_direction}
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
            fontSize: 12,
            color: "var(--muted-foreground)",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            <Clock size={13} aria-hidden="true" />
            Mis à jour le {new Date(item.updated_at).toLocaleString("fr-FR")}
          </span>
          <Link
            href="/episodes"
            style={{ color: "var(--primary)", fontWeight: 600 }}
          >
            Ouvrir le pipeline des épisodes →
          </Link>
        </div>

        {role !== "direction" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveTeamUpdate(item.id, currentStatut, currentRetour);
            }}
            style={{
              paddingTop: 10,
              borderTop: "1px solid var(--border)",
              display: "grid",
              gap: 10,
            }}
          >
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor={`statut-${item.id}`}>Avancement de l&apos;action</label>
              <select
                id={`statut-${item.id}`}
                className="input"
                style={{ width: "100%", maxWidth: "100%" }}
                value={currentStatut}
                onChange={(e) => {
                  const val = e.target.value as DirectiveStatut;
                  if (controlledByState) {
                    setDraftStatut(val);
                  } else {
                    setDirectives((prev) =>
                      prev.map((d) =>
                        d.id === item.id ? { ...d, statut: val } : d
                      )
                    );
                  }
                }}
              >
                <option value="a_faire">À faire</option>
                <option value="en_cours">En cours</option>
                <option value="traitee">Traitée</option>
              </select>
            </div>

            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor={`retour-${item.id}`}>
                Votre retour pour Camille (Direction)
              </label>
              <textarea
                id={`retour-${item.id}`}
                className="textarea"
                style={{ minHeight: 68 }}
                placeholder="Ex. Jingle raccourci à 15 s sur le montage du prochain épisode..."
                value={currentRetour}
                onChange={(e) => {
                  const val = e.target.value;
                  if (controlledByState) {
                    setDraftRetour(val);
                  } else {
                    setDirectives((prev) =>
                      prev.map((d) =>
                        d.id === item.id ? { ...d, retour_equipe: val } : d
                      )
                    );
                  }
                }}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={savingId === item.id}
            >
              <Save size={16} aria-hidden="true" />
              <span>
                {savingId === item.id
                  ? "Enregistrement..."
                  : "Enregistrer le suivi équipe"}
              </span>
            </button>
          </form>
        ) : (
          <div className="info-banner" style={{ marginBottom: 0, fontSize: 13 }}>
            <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
            <span>
              Pour modifier le diagnostic ou la consigne, utilisez l&apos;onglet{" "}
              <Link href="/audience" style={{ fontWeight: 700 }}>
                Audience &amp; API
              </Link>
              .
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Notes éditoriales</h1>
          <p className="page-subtitle">
            Notes et pistes d&apos;amélioration issues de l&apos;analyse
            d&apos;audience — périmètre filtré par RLS pour{" "}
            <strong>{ROLE_LABELS[role]}</strong>.
          </p>
        </div>
        <span className="status-badge status-publie">
          <ClipboardCheck size={14} aria-hidden="true" />
          <span>{directives.length} note(s)</span>
        </span>
      </div>

      {feedback && (
        <div
          className={feedback.type === "error" ? "blocker-box" : "info-banner"}
          role={feedback.type === "error" ? "alert" : "status"}
          style={{ marginBottom: 16 }}
        >
          <span>{feedback.text}</span>
        </div>
      )}

      {directives.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: 0, color: "var(--muted-foreground)" }}>
            Aucune note éditoriale attribuée à votre rôle pour le moment.
          </p>
        </div>
      ) : isFoldDualPane && selectedDirective ? (
        <>
          <div className="fold-hinge-note">
            Notes Dual-Pane · Liste à gauche · Suivi équipe à droite
          </div>
          <div className="fold-dual-pane">
            <div className="fold-pane" style={{ display: "grid", gap: 10 }}>
              {directives.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className="guest-item"
                  aria-selected={d.id === selectedDirective.id}
                  onClick={() => selectDirective(d)}
                  style={{ marginBottom: 0, justifyContent: "space-between" }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>
                      {d.episode?.emission?.titre ?? "Émission"} · #
                      {d.episode?.numero_episode ?? "?"}
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        color: "var(--muted-foreground)",
                      }}
                    >
                      {d.episode?.titre ?? "Épisode"}
                    </div>
                  </div>
                  <span
                    className={`status-badge ${
                      d.statut === "traitee"
                        ? "status-publie"
                        : d.statut === "en_cours"
                        ? "status-enregistre"
                        : "status-idee"
                    }`}
                  >
                    {STATUT_LABELS[d.statut]}
                  </span>
                </button>
              ))}
            </div>
            <div className="fold-pane">
              {renderDetailCard(selectedDirective, true)}
            </div>
          </div>
        </>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          {directives.map((d) => (
            <div key={d.id}>{renderDetailCard(d, false)}</div>
          ))}
        </div>
      )}
    </>
  );
}
