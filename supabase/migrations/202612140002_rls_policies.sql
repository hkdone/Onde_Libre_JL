-- ============================================================================
-- Migration 0002 : Activation RLS & Politiques par rôle — Onde Libre Studio (C13)
-- ============================================================================

-- Activation explicite du RLS sur 100 % des tables publiques
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.episode_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enregistrements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diffusions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campagnes_sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.episode_sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metriques_audience ENABLE ROW LEVEL SECURITY;

-- Fonction helper RLS : retourne le rôle de l'utilisateur connecté s'il est actif
CREATE OR REPLACE FUNCTION private.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT role
  FROM public.profiles
  WHERE id = (SELECT auth.uid())
    AND statut = 'actif';
$$;

GRANT USAGE ON SCHEMA private TO authenticated;
GRANT EXECUTE ON FUNCTION private.current_user_role() TO authenticated;

-- ----------------------------------------------------------------------------
-- 1. public.profiles
-- ----------------------------------------------------------------------------
CREATE POLICY "profiles_select_self_or_direction"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = id
    OR private.current_user_role() = 'direction'
  );

CREATE POLICY "profiles_insert_direction"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (private.current_user_role() = 'direction');

CREATE POLICY "profiles_update_direction"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (private.current_user_role() = 'direction')
  WITH CHECK (private.current_user_role() = 'direction');

CREATE POLICY "profiles_delete_direction"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (private.current_user_role() = 'direction');

-- ----------------------------------------------------------------------------
-- 2. public.emissions
-- ----------------------------------------------------------------------------
CREATE POLICY "emissions_select_active_roles"
  ON public.emissions FOR SELECT
  TO authenticated
  USING (private.current_user_role() IN ('production', 'diffusion', 'direction'));

CREATE POLICY "emissions_insert_prod_or_direction"
  ON public.emissions FOR INSERT
  TO authenticated
  WITH CHECK (private.current_user_role() IN ('production', 'direction'));

CREATE POLICY "emissions_update_prod_or_direction"
  ON public.emissions FOR UPDATE
  TO authenticated
  USING (private.current_user_role() IN ('production', 'direction'))
  WITH CHECK (private.current_user_role() IN ('production', 'direction'));

CREATE POLICY "emissions_delete_direction"
  ON public.emissions FOR DELETE
  TO authenticated
  USING (private.current_user_role() = 'direction');

-- ----------------------------------------------------------------------------
-- 3. public.episodes
-- ----------------------------------------------------------------------------
CREATE POLICY "episodes_select_active_roles"
  ON public.episodes FOR SELECT
  TO authenticated
  USING (private.current_user_role() IN ('production', 'diffusion', 'direction'));

CREATE POLICY "episodes_insert_prod_or_direction"
  ON public.episodes FOR INSERT
  TO authenticated
  WITH CHECK (private.current_user_role() IN ('production', 'direction'));

CREATE POLICY "episodes_update_prod_or_direction"
  ON public.episodes FOR UPDATE
  TO authenticated
  USING (private.current_user_role() IN ('production', 'direction'))
  WITH CHECK (private.current_user_role() IN ('production', 'direction'));

CREATE POLICY "episodes_update_diffusion_publish"
  ON public.episodes FOR UPDATE
  TO authenticated
  USING (
    private.current_user_role() = 'diffusion'
    AND statut IN ('monte', 'publie')
  )
  WITH CHECK (
    private.current_user_role() = 'diffusion'
    AND statut = 'publie'
  );

CREATE POLICY "episodes_delete_direction"
  ON public.episodes FOR DELETE
  TO authenticated
  USING (private.current_user_role() = 'direction');

-- ----------------------------------------------------------------------------
-- 4. public.invites (coordonnées sensibles : diffusion bloquée)
-- ----------------------------------------------------------------------------
CREATE POLICY "invites_select_prod_or_direction"
  ON public.invites FOR SELECT
  TO authenticated
  USING (private.current_user_role() IN ('production', 'direction'));

CREATE POLICY "invites_insert_prod_or_direction"
  ON public.invites FOR INSERT
  TO authenticated
  WITH CHECK (private.current_user_role() IN ('production', 'direction'));

CREATE POLICY "invites_update_prod_or_direction"
  ON public.invites FOR UPDATE
  TO authenticated
  USING (private.current_user_role() IN ('production', 'direction'))
  WITH CHECK (private.current_user_role() IN ('production', 'direction'));

CREATE POLICY "invites_delete_direction"
  ON public.invites FOR DELETE
  TO authenticated
  USING (private.current_user_role() = 'direction');

-- ----------------------------------------------------------------------------
-- 5. public.episode_invites
-- ----------------------------------------------------------------------------
CREATE POLICY "episode_invites_select_active_roles"
  ON public.episode_invites FOR SELECT
  TO authenticated
  USING (private.current_user_role() IN ('production', 'diffusion', 'direction'));

CREATE POLICY "episode_invites_insert_prod_or_direction"
  ON public.episode_invites FOR INSERT
  TO authenticated
  WITH CHECK (private.current_user_role() IN ('production', 'direction'));

CREATE POLICY "episode_invites_update_prod_or_direction"
  ON public.episode_invites FOR UPDATE
  TO authenticated
  USING (private.current_user_role() IN ('production', 'direction'))
  WITH CHECK (private.current_user_role() IN ('production', 'direction'));

CREATE POLICY "episode_invites_delete_prod_or_direction"
  ON public.episode_invites FOR DELETE
  TO authenticated
  USING (private.current_user_role() IN ('production', 'direction'));

-- ----------------------------------------------------------------------------
-- 6. public.enregistrements
-- ----------------------------------------------------------------------------
CREATE POLICY "enregistrements_select_active_roles"
  ON public.enregistrements FOR SELECT
  TO authenticated
  USING (private.current_user_role() IN ('production', 'diffusion', 'direction'));

CREATE POLICY "enregistrements_insert_prod_or_direction"
  ON public.enregistrements FOR INSERT
  TO authenticated
  WITH CHECK (private.current_user_role() IN ('production', 'direction'));

CREATE POLICY "enregistrements_update_prod_or_direction"
  ON public.enregistrements FOR UPDATE
  TO authenticated
  USING (private.current_user_role() IN ('production', 'direction'))
  WITH CHECK (private.current_user_role() IN ('production', 'direction'));

CREATE POLICY "enregistrements_delete_direction"
  ON public.enregistrements FOR DELETE
  TO authenticated
  USING (private.current_user_role() = 'direction');

-- ----------------------------------------------------------------------------
-- 7. public.diffusions
-- ----------------------------------------------------------------------------
CREATE POLICY "diffusions_select_active_roles"
  ON public.diffusions FOR SELECT
  TO authenticated
  USING (private.current_user_role() IN ('production', 'diffusion', 'direction'));

CREATE POLICY "diffusions_insert_diffusion_or_direction"
  ON public.diffusions FOR INSERT
  TO authenticated
  WITH CHECK (private.current_user_role() IN ('diffusion', 'direction'));

CREATE POLICY "diffusions_update_diffusion_or_direction"
  ON public.diffusions FOR UPDATE
  TO authenticated
  USING (private.current_user_role() IN ('diffusion', 'direction'))
  WITH CHECK (private.current_user_role() IN ('diffusion', 'direction'));

CREATE POLICY "diffusions_delete_direction"
  ON public.diffusions FOR DELETE
  TO authenticated
  USING (private.current_user_role() = 'direction');

-- ----------------------------------------------------------------------------
-- 8. public.metriques_audience
-- ----------------------------------------------------------------------------
CREATE POLICY "metriques_select_active_roles"
  ON public.metriques_audience FOR SELECT
  TO authenticated
  USING (private.current_user_role() IN ('production', 'diffusion', 'direction'));

CREATE POLICY "metriques_insert_diffusion_or_direction"
  ON public.metriques_audience FOR INSERT
  TO authenticated
  WITH CHECK (private.current_user_role() IN ('diffusion', 'direction'));

CREATE POLICY "metriques_update_diffusion_or_direction"
  ON public.metriques_audience FOR UPDATE
  TO authenticated
  USING (private.current_user_role() IN ('diffusion', 'direction'))
  WITH CHECK (private.current_user_role() IN ('diffusion', 'direction'));

CREATE POLICY "metriques_delete_direction"
  ON public.metriques_audience FOR DELETE
  TO authenticated
  USING (private.current_user_role() = 'direction');

-- ----------------------------------------------------------------------------
-- 9. public.campagnes_sponsors (réservé strictement à direction)
-- ----------------------------------------------------------------------------
CREATE POLICY "campagnes_sponsors_select_direction"
  ON public.campagnes_sponsors FOR SELECT
  TO authenticated
  USING (private.current_user_role() = 'direction');

CREATE POLICY "campagnes_sponsors_insert_direction"
  ON public.campagnes_sponsors FOR INSERT
  TO authenticated
  WITH CHECK (private.current_user_role() = 'direction');

CREATE POLICY "campagnes_sponsors_update_direction"
  ON public.campagnes_sponsors FOR UPDATE
  TO authenticated
  USING (private.current_user_role() = 'direction')
  WITH CHECK (private.current_user_role() = 'direction');

CREATE POLICY "campagnes_sponsors_delete_direction"
  ON public.campagnes_sponsors FOR DELETE
  TO authenticated
  USING (private.current_user_role() = 'direction');

-- ----------------------------------------------------------------------------
-- 10. public.episode_sponsors (réservé strictement à direction)
-- ----------------------------------------------------------------------------
CREATE POLICY "episode_sponsors_select_direction"
  ON public.episode_sponsors FOR SELECT
  TO authenticated
  USING (private.current_user_role() = 'direction');

CREATE POLICY "episode_sponsors_insert_direction"
  ON public.episode_sponsors FOR INSERT
  TO authenticated
  WITH CHECK (private.current_user_role() = 'direction');

CREATE POLICY "episode_sponsors_update_direction"
  ON public.episode_sponsors FOR UPDATE
  TO authenticated
  USING (private.current_user_role() = 'direction')
  WITH CHECK (private.current_user_role() = 'direction');

CREATE POLICY "episode_sponsors_delete_direction"
  ON public.episode_sponsors FOR DELETE
  TO authenticated
  USING (private.current_user_role() = 'direction');
