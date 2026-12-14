import { AccountPendingNotice } from "@/components/AccountPendingNotice";
import { AppShell } from "@/components/AppShell";
import { InvitesClient } from "@/components/InvitesClient";
import { requireActiveProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Invite } from "@/lib/types";

export default async function InvitesPage() {
  const { profile } = await requireActiveProfile();
  if (profile.statut !== "actif") {
    return <AccountPendingNotice profile={profile} />;
  }

  let invites: Invite[] = [];
  if (profile.role !== "diffusion") {
    const supabase = await createClient();
    const { data } = await supabase
      .from("invites")
      .select(
        "id, nom_complet, email, telephone, organisation, canal_contact, notes, episode_invites(statut_invitation, episode:episodes(id, numero_episode, titre, statut, date_cible_publication, emission:emissions(titre)))"
      )
      .order("nom_complet");
    invites = (data as unknown as Invite[]) ?? [];
  }

  return (
    <AppShell profile={profile}>
      <InvitesClient initialInvites={invites} role={profile.role} />
    </AppShell>
  );
}
