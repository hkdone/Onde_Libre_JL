"use client";

import { useState } from "react";
import { Lock, ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ROLE_LABELS, UserRole } from "@/lib/types";

interface RlsCheckCardProps {
  role: UserRole;
}

interface ProbeResult {
  table: string;
  rows: number;
  status: string;
}

export function RlsCheckCard({ role }: RlsCheckCardProps) {
  const supabase = createClient();
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<ProbeResult[] | null>(null);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);

  const runProbe = async () => {
    setTesting(true);
    const probes: ProbeResult[] = [];

    const { data: sponsorsData, error: sponsorsErr } = await supabase
      .from("campagnes_sponsors")
      .select("id, annonceur, budget_euros");

    probes.push({
      table: "campagnes_sponsors",
      rows: sponsorsData?.length ?? 0,
      status: sponsorsErr
        ? `Bloqué (${sponsorsErr.code ?? "RLS"})`
        : (sponsorsData?.length ?? 0) === 0
        ? "0 ligne retournée — accès bloqué par RLS Supabase"
        : "Accès autorisé",
    });

    if (role === "diffusion") {
      const { data: invitesData, error: invitesErr } = await supabase
        .from("invites")
        .select("id, email, telephone");

      probes.push({
        table: "invites (coordonnées sensibles)",
        rows: invitesData?.length ?? 0,
        status: invitesErr
          ? `Bloqué (${invitesErr.code ?? "RLS"})`
          : (invitesData?.length ?? 0) === 0
          ? "0 ligne retournée — accès bloqué par RLS Supabase"
          : "Accès autorisé",
      });
    }

    setResults(probes);
    setCheckedAt(new Date().toLocaleTimeString("fr-FR"));
    setTesting(false);
  };

  return (
    <div
      className="card-panel"
      style={{ marginTop: 16, borderColor: "var(--border)" }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
          flexWrap: "wrap",
          marginBottom: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Lock size={18} aria-hidden="true" />
          <h2 style={{ fontSize: 18 }}>
            Vérification RLS en direct (C13)
          </h2>
        </div>
        <span className="status-badge status-idee">
          Rôle : {ROLE_LABELS[role]}
        </span>
      </div>

      <p
        style={{
          fontSize: 14,
          color: "var(--muted-foreground)",
          margin: "0 0 12px",
        }}
      >
        Exécute une requête directe depuis votre session vers les tables
        protégées dans PostgreSQL pour vérifier que la sécurité s&apos;applique
        côté base, au-delà de l&apos;interface.
      </p>

      <button
        type="button"
        className="btn"
        onClick={runProbe}
        disabled={testing}
      >
        <ShieldAlert size={16} aria-hidden="true" />
        <span>
          {testing
            ? "Interrogation Supabase en cours..."
            : "Tester le blocage RLS en direct (C13)"}
        </span>
      </button>

      {results && (
        <div
          role="status"
          style={{
            marginTop: 12,
            padding: 12,
            borderRadius: "var(--radius-sm)",
            background: "var(--muted)",
            display: "grid",
            gap: 8,
            fontSize: 13,
          }}
        >
          {results.map((r) => (
            <div
              key={r.table}
              style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <strong>{r.table}</strong>
              <span>{r.status}</span>
            </div>
          ))}
          {checkedAt && (
            <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
              Vérifié à {checkedAt} via JWT de session Supabase
            </div>
          )}
        </div>
      )}
    </div>
  );
}
