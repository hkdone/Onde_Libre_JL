-- ============================================================================
-- Migration 0003 : Directives Direction éditables & boucle équipe (C10, C13)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.directives_direction (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  episode_id uuid NOT NULL UNIQUE REFERENCES public.episodes(id) ON DELETE CASCADE,
  zap_minute int CHECK (zap_minute IS NULL OR zap_minute >= 0),
  diagnostic_pourquoi text NOT NULL,
  conseil_action text NOT NULL,
  directive_direction text,
  destinataire text NOT NULL DEFAULT 'tous'
    CHECK (destinataire IN ('production', 'diffusion', 'tous')),
  statut text NOT NULL DEFAULT 'a_faire'
    CHECK (statut IN ('a_faire', 'en_cours', 'traitee')),
  retour_equipe text,
  auteur_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_directives_direction_episode_id
  ON public.directives_direction(episode_id);
CREATE INDEX IF NOT EXISTS idx_directives_direction_auteur_id
  ON public.directives_direction(auteur_id);

DROP TRIGGER IF EXISTS trg_directives_direction_updated_at ON public.directives_direction;
CREATE TRIGGER trg_directives_direction_updated_at
  BEFORE UPDATE ON public.directives_direction
  FOR EACH ROW
  EXECUTE FUNCTION private.set_updated_at();

-- Trigger : seuls les comptes direction peuvent modifier les champs éditoriaux/consignes
CREATE OR REPLACE FUNCTION private.guard_directives_team_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF private.current_user_role() <> 'direction' THEN
    IF NEW.episode_id IS DISTINCT FROM OLD.episode_id
       OR NEW.zap_minute IS DISTINCT FROM OLD.zap_minute
       OR NEW.diagnostic_pourquoi IS DISTINCT FROM OLD.diagnostic_pourquoi
       OR NEW.conseil_action IS DISTINCT FROM OLD.conseil_action
       OR NEW.directive_direction IS DISTINCT FROM OLD.directive_direction
       OR NEW.destinataire IS DISTINCT FROM OLD.destinataire
       OR NEW.auteur_id IS DISTINCT FROM OLD.auteur_id THEN
      RAISE EXCEPTION 'Seule la Direction peut modifier le diagnostic ou la directive.'
        USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_directives_guard_team_update ON public.directives_direction;
CREATE TRIGGER trg_directives_guard_team_update
  BEFORE UPDATE ON public.directives_direction
  FOR EACH ROW
  EXECUTE FUNCTION private.guard_directives_team_update();

-- Activation RLS
ALTER TABLE public.directives_direction ENABLE ROW LEVEL SECURITY;

CREATE POLICY "directives_select_direction"
  ON public.directives_direction FOR SELECT
  TO authenticated
  USING (private.current_user_role() = 'direction');

CREATE POLICY "directives_select_target_role"
  ON public.directives_direction FOR SELECT
  TO authenticated
  USING (
    private.current_user_role() IN ('production', 'diffusion')
    AND destinataire IN (private.current_user_role(), 'tous')
  );

CREATE POLICY "directives_insert_direction"
  ON public.directives_direction FOR INSERT
  TO authenticated
  WITH CHECK (private.current_user_role() = 'direction');

CREATE POLICY "directives_update_direction"
  ON public.directives_direction FOR UPDATE
  TO authenticated
  USING (private.current_user_role() = 'direction')
  WITH CHECK (private.current_user_role() = 'direction');

CREATE POLICY "directives_update_target_role"
  ON public.directives_direction FOR UPDATE
  TO authenticated
  USING (
    private.current_user_role() IN ('production', 'diffusion')
    AND destinataire IN (private.current_user_role(), 'tous')
  )
  WITH CHECK (
    private.current_user_role() IN ('production', 'diffusion')
    AND destinataire IN (private.current_user_role(), 'tous')
  );

CREATE POLICY "directives_delete_direction"
  ON public.directives_direction FOR DELETE
  TO authenticated
  USING (private.current_user_role() = 'direction');

-- Données initiales d'exemple (modifiables librement par Direction dans /audience)
INSERT INTO public.directives_direction (
  episode_id,
  zap_minute,
  diagnostic_pourquoi,
  conseil_action,
  directive_direction,
  destinataire,
  statut
)
VALUES
  (
    '89c00351-2596-449e-b026-38104336ddee',
    14,
    'Coupure pub mid-roll trop longue (45 s) à 14 min.',
    'Ramener la lecture du message sponsor sous 25 s et l''annoncer par une virgule sonore.',
    'Merci de caler un jingle court avant la prise de parole annonceur dès le prochain épisode de Voix de Loire.',
    'diffusion',
    'a_faire'
  ),
  (
    '6610e6c4-e3e3-4fb4-b0e1-d6429e4bdf4f',
    28,
    'Décrochage massif à 28 min : l''épisode de 50 min dépasse la durée d''un trajet quotidien.',
    'Scinder les sujets denses en deux épisodes de 26 min plutôt qu''un bloc de 50 min.',
    'À appliquer sur les prochains épisodes de Mécaniques Sociales et revoir le placement sponsor en pre_roll ou mid_roll.',
    'tous',
    'a_faire'
  ),
  (
    'bd60cd5a-2c22-4b25-9997-7eb7baae3d92',
    3,
    'Générique d''ouverture de 55 s : quelques auditeurs zappent avant le début de l''interview.',
    'Raccourcir l''intro musicale à 15 s et annoncer l''invité dès les 10 premières secondes.',
    'Gabarit validé pour les 3 nouveaux podcasts de rentrée : 25–30 min max, intro courte.',
    'production',
    'en_cours'
  )
ON CONFLICT (episode_id) DO NOTHING;
