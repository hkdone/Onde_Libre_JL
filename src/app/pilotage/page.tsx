import { AccountPendingNotice } from "@/components/AccountPendingNotice";
import { AppShell } from "@/components/AppShell";
import { PilotageClient } from "@/components/PilotageClient";
import { requireActiveProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CampagneSponsor, Emission, Episode, Profile } from "@/lib/types";

export default async function PilotagePage() {
  const { profile } = await requireActiveProfile();
  if (profile.statut !== "actif") {
    return <AccountPendingNotice profile={profile} />;
  }

  const supabase = await createClient();

  const [{ data: emissions }, { data: episodes }] = await Promise.all([
    supabase
      .from("emissions")
      .select("id, titre, thematique, type_emission, statut")
      .order("titre"),
    supabase
      .from("episodes")
      .select(
        "id, emission_id, numero_episode, titre, statut, date_cible_publication, responsable_id, notes_blocage, updated_at"
      )
      .order("numero_episode", { ascending: false }),
  ]);

  let campaigns: CampagneSponsor[] = [];
  let teamProfiles: Profile[] = [];
  if (profile.role === "direction") {
    const [{ data: campaignsData }, { data: profilesData }] = await Promise.all([
      supabase
        .from("campagnes_sponsors")
        .select(
          "id, annonceur, nom_campagne, perimetre, budget_euros, date_debut, date_fin, statut"
        )
        .order("date_debut", { ascending: false }),
      supabase
        .from("profiles")
        .select("id, nom_complet, email, role, statut")
        .order("created_at"),
    ]);
    campaigns = (campaignsData as CampagneSponsor[]) ?? [];
    teamProfiles = (profilesData as Profile[]) ?? [];
  }

  return (
    <AppShell profile={profile}>
      <PilotageClient
        episodes={(episodes as Episode[]) ?? []}
        emissions={(emissions as Emission[]) ?? []}
        campaigns={campaigns}
        teamProfiles={teamProfiles}
        currentUserId={profile.id}
        role={profile.role}
      />
    </AppShell>
  );
}
