import { AccountPendingNotice } from "@/components/AccountPendingNotice";
import { AppShell } from "@/components/AppShell";
import { EpisodesClient } from "@/components/EpisodesClient";
import { requireActiveProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Emission, Episode } from "@/lib/types";

export default async function EpisodesPage({
  searchParams,
}: {
  searchParams: Promise<{ bloque?: string }>;
}) {
  const { profile } = await requireActiveProfile();
  if (profile.statut !== "actif") {
    return <AccountPendingNotice profile={profile} />;
  }

  const params = await searchParams;
  const supabase = await createClient();

  const [{ data: emissions }, { data: episodes }] = await Promise.all([
    supabase
      .from("emissions")
      .select("id, titre, thematique, type_emission, statut")
      .order("titre"),
    supabase
      .from("episodes")
      .select(
        "id, emission_id, numero_episode, titre, statut, date_cible_publication, responsable_id, notes_blocage, updated_at, emission:emissions(id, titre, statut), episode_invites(statut_invitation, invite:invites(id, nom_complet))"
      )
      .order("numero_episode", { ascending: false }),
  ]);

  return (
    <AppShell profile={profile}>
      <EpisodesClient
        initialEpisodes={(episodes as unknown as Episode[]) ?? []}
        emissions={(emissions as Emission[]) ?? []}
        role={profile.role}
        initialOnlyBlocked={params.bloque === "1"}
      />
    </AppShell>
  );
}
