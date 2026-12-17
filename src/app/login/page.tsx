"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Mic } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [nomComplet, setNomComplet] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(
            "Identifiants incorrects ou compte non encore confirmé. Vérifiez votre e-mail et votre mot de passe."
          );
          return;
        }
        router.push("/episodes");
        router.refresh();
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { nom_complet: nomComplet.trim() },
          },
        });
        if (error) {
          setErrorMsg(
            "Impossible de créer le compte pour le moment. Vérifiez le format de l'e-mail et un mot de passe d'au moins 8 caractères."
          );
          return;
        }
        setInfoMsg(
          "Compte créé avec succès. Un administrateur Direction doit activer votre profil avant votre premier accès complet."
        );
        setMode("login");
      } else {
        const redirectTo = `${window.location.origin}/auth/callback?next=/reset-password`;
        await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo,
        });
        setInfoMsg(
          "Si un compte correspond à cette adresse, un lien de réinitialisation a été envoyé."
        );
        setMode("login");
      }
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
            <h1 style={{ fontSize: 24, margin: 0 }}>Onde Libre Studio</h1>
            <p className="page-subtitle">
              Espace interne de production &amp; pilotage
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Mode d'authentification"
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 20 }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className="toggle-btn"
            aria-pressed={mode === "login"}
            onClick={() => {
              setMode("login");
              setErrorMsg(null);
              setInfoMsg(null);
            }}
          >
            Connexion
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            className="toggle-btn"
            aria-pressed={mode === "signup"}
            onClick={() => {
              setMode("signup");
              setErrorMsg(null);
              setInfoMsg(null);
            }}
          >
            Créer un compte
          </button>
        </div>

        {errorMsg && (
          <div className="blocker-box" role="alert" style={{ marginBottom: 16 }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="info-banner" role="status" style={{ marginBottom: 16 }}>
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === "signup" && (
            <div className="field">
              <label htmlFor="nomComplet">Nom complet</label>
              <input
                id="nomComplet"
                className="input"
                type="text"
                required
                placeholder="Ex. Camille Vasseur"
                value={nomComplet}
                onChange={(e) => setNomComplet(e.target.value)}
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="email">Adresse e-mail</label>
            <input
              id="email"
              className="input"
              type="email"
              required
              autoComplete="email"
              placeholder="prenom@ondelibre.fr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {mode !== "reset" && (
            <div className="field">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: 8,
                }}
              >
                <label htmlFor="password">Mot de passe</label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("reset");
                      setErrorMsg(null);
                      setInfoMsg(null);
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "var(--accent)",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      textDecoration: "underline",
                    }}
                  >
                    Mot de passe oublié ?
                  </button>
                )}
              </div>
              <input
                id="password"
                className="input"
                type="password"
                required
                minLength={mode === "signup" ? 8 : 6}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", marginTop: 8 }}
            disabled={loading}
          >
            {loading
              ? "Traitement en cours..."
              : mode === "login"
              ? "Se connecter"
              : mode === "signup"
              ? "Créer mon compte"
              : "Envoyer le lien de réinitialisation"}
          </button>

          {mode === "reset" && (
            <button
              type="button"
              className="btn"
              style={{ width: "100%", marginTop: 8 }}
              onClick={() => {
                setMode("login");
                setErrorMsg(null);
              }}
            >
              Retour à la connexion
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
