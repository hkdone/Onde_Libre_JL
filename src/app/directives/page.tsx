import { AccountPendingNotice } from "@/components/AccountPendingNotice";
import { AppShell } from "@/components/AppShell";
import { DirectivesClient } from "@/components/DirectivesClient";
import { requireActiveProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { DirectiveDirection } from "@/lib/types";

export default async function DirectivesPage() {
  const { profile } = await requireActiveProfile();
  if (profile.statut !== "actif") {
    return <AccountPendingNotice profile={profile} />;
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("directives_direction")
    .select(
      "id, episode_id, zap_minute, diagnostic_pourquoi, conseil_action, directive_direction, destinataire, statut, retour_equipe, updated_at, episode:episodes(id, numero_episode, titre, statut, emission:emissions(titre))"
    )
    .order("updated_at", { ascending: false });

  return (
    <AppShell profile={profile}>
      <DirectivesClient
        initialDirectives={(data as unknown as DirectiveDirection[]) ?? []}
        role={profile.role}
      />
    </AppShell>
  );
}
