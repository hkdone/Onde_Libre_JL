import { AppShell } from "@/components/AppShell";
import { Profile } from "@/lib/types";

export function AccountPendingNotice({ profile }: { profile: Profile }) {
  return (
    <AppShell profile={profile}>
      <div className="card-panel" style={{ maxWidth: 620 }}>
        <h1>Compte en attente d&apos;activation</h1>
        <p style={{ color: "var(--muted-foreground)", marginTop: 8 }}>
          Votre compte (<strong>{profile.email}</strong>) est actuellement au
          statut <strong>{profile.statut}</strong>. Par sécurité (RLS), aucune
          donnée éditoriale ou financière n&apos;est accessible tant que la
          Direction n&apos;a pas activé votre profil.
        </p>
      </div>
    </AppShell>
  );
}
