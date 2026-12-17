"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Mic } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = createClient();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (password.length < 8) {
      setErrorMsg("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMsg(
          "Impossible de mettre à jour le mot de passe. Le lien a peut-être expiré ; demandez un nouveau lien depuis la page de connexion."
        );
        return;
      }

      setSuccessMsg(
        "Mot de passe mis à jour avec succès. Redirection vers votre espace..."
      );
      setTimeout(() => {
        router.push("/episodes");
        router.refresh();
      }, 1200);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 20,
      }}
    >
      <div
        className="card-panel"
        style={{ width: "100%", maxWidth: 440, padding: 28 }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div className="brand-mark" aria-hidden="true">
            <Mic size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: 22, margin: 0 }}>Nouveau mot de passe</h1>
            <p className="page-subtitle">Onde Libre Studio</p>
          </div>
        </div>

        {errorMsg && (
          <div className="blocker-box" role="alert" style={{ marginBottom: 16 }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="info-banner" role="status" style={{ marginBottom: 16 }}>
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="newPassword">
              Nouveau mot de passe (8 caractères minimum)
            </label>
            <input
              id="newPassword"
              className="input"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="confirmPassword">Confirmer le mot de passe</label>
            <input
              id="confirmPassword"
              className="input"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", marginTop: 8 }}
            disabled={loading}
          >
            {loading ? "Enregistrement..." : "Enregistrer le mot de passe"}
          </button>
        </form>

        <div style={{ marginTop: 16, textAlign: "center" }}>
          <Link
            href="/login"
            style={{
              fontSize: 14,
              color: "var(--muted-foreground)",
              textDecoration: "underline",
            }}
          >
            Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
}
