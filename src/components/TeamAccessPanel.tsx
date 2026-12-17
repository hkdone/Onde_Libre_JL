"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Profile, ProfileStatus, ROLE_LABELS, UserRole } from "@/lib/types";

interface TeamAccessPanelProps {
  initialProfiles: Profile[];
  currentUserId: string;
}

const STATUS_LABELS: Record<ProfileStatus, string> = {
  en_attente: "En attente",
  actif: "Actif",
  desactive: "Désactivé",
};

export function TeamAccessPanel({
  initialProfiles,
  currentUserId,
}: TeamAccessPanelProps) {
  const supabase = createClient();
  const [profiles, setProfiles] = useState<Profile[]>(initialProfiles);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const handleUpdate = async (
    targetId: string,
    updates: { role?: UserRole; statut?: ProfileStatus }
  ) => {
    setFeedback(null);
    setSavingId(targetId);

    const previous = profiles;
    setProfiles((prev) =>
      prev.map((p) => (p.id === targetId ? { ...p, ...updates } : p))
    );

    const { error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", targetId);

    setSavingId(null);

    if (error) {
      setProfiles(previous);
      setFeedback({
        type: "error",
        text: "Mise à jour refusée par la base de données. Vérifiez vos droits Direction.",
      });
      return;
    }

    setFeedback({
      type: "ok",
      text: "Droits du compte mis à jour en base (RLS appliqué).",
    });
  };

  return (
    <div className="card-panel" style={{ marginTop: 16 }}>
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
        <div>
          <h2 style={{ fontSize: 18 }}>
            Gestion des accès &amp; rôles équipe
          </h2>
          <p
            style={{
              fontSize: 13,
              color: "var(--muted-foreground)",
              margin: "4px 0 0",
            }}
          >
            Activation des comptes et attribution des rôles (modifications
            autorisées uniquement pour Direction via RLS).
          </p>
        </div>
        <span className="status-badge status-publie">
          <ShieldCheck size={14} aria-hidden="true" />
          <span>RLS · Direction</span>
        </span>
      </div>

      {feedback && (
        <div
          className={feedback.type === "error" ? "blocker-box" : "info-banner"}
          role={feedback.type === "error" ? "alert" : "status"}
          style={{ marginBottom: 12 }}
        >
          {feedback.type === "error" ? (
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
          ) : (
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div style={{ display: "grid", gap: 10 }}>
        {profiles.map((member) => {
          const isSelf = member.id === currentUserId;
          const isBusy = savingId === member.id;

          return (
            <div
              key={member.id}
              style={{
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-sm)",
                padding: "12px 14px",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                background: isSelf ? "var(--muted)" : "var(--surface)",
              }}
            >
              <div style={{ minWidth: 180, flex: "1 1 220px" }}>
                <div style={{ fontWeight: 600, fontSize: 15 }}>
                  {member.nom_complet || "Collaborateur sans nom"}
                  {isSelf && (
                    <span
                      style={{
                        marginLeft: 8,
                        fontSize: 12,
                        fontWeight: 500,
                        color: "var(--muted-foreground)",
                      }}
                    >
                      (Votre compte actif)
                    </span>
                  )}
                </div>
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--muted-foreground)",
                    wordBreak: "break-word",
                  }}
                >
                  {member.email}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8,
                  alignItems: "center",
                }}
              >
                <label
                  htmlFor={`role-${member.id}`}
                  style={{ fontSize: 12, color: "var(--muted-foreground)" }}
                >
                  Rôle
                </label>
                <select
                  id={`role-${member.id}`}
                  className="input"
                  style={{ width: "auto", minWidth: 150, padding: "6px 10px" }}
                  value={member.role}
                  disabled={isSelf || isBusy}
                  onChange={(e) =>
                    handleUpdate(member.id, {
                      role: e.target.value as UserRole,
                    })
                  }
                >
                  {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>

                <label
                  htmlFor={`statut-${member.id}`}
                  style={{ fontSize: 12, color: "var(--muted-foreground)" }}
                >
                  Statut
                </label>
                <select
                  id={`statut-${member.id}`}
                  className="input"
                  style={{ width: "auto", minWidth: 130, padding: "6px 10px" }}
                  value={member.statut}
                  disabled={isSelf || isBusy}
                  onChange={(e) =>
                    handleUpdate(member.id, {
                      statut: e.target.value as ProfileStatus,
                    })
                  }
                >
                  {(Object.keys(STATUS_LABELS) as ProfileStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
