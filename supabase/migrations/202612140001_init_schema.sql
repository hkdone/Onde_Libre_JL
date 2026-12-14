-- ============================================================================
-- Migration 0001 : Schéma relationnel initial — Onde Libre Studio (C10)
-- ============================================================================

-- Schéma privé non exposé par la Data API (fonctions triggers & helpers RLS)
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;

-- 1. Profils utilisateurs (liés à auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nom_complet text,
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'production'
    CHECK (role IN ('production', 'diffusion', 'direction')),
  statut text NOT NULL DEFAULT 'en_attente'
    CHECK (statut IN ('en_attente', 'actif', 'desactive')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Émissions (podcasts originaux et de marque)
CREATE TABLE IF NOT EXISTS public.emissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titre text NOT NULL UNIQUE,
  thematique text,
  type_emission text NOT NULL DEFAULT 'original'
    CHECK (type_emission IN ('original', 'marque')),
  statut text NOT NULL DEFAULT 'active'
    CHECK (statut IN ('en_preparation', 'active', 'archivee')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Épisodes (pipeline éditorial strict en 5 statuts)
CREATE TABLE IF NOT EXISTS public.episodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  emission_id uuid NOT NULL REFERENCES public.emissions(id) ON DELETE CASCADE,
  numero_episode int NOT NULL CHECK (numero_episode > 0),
  titre text NOT NULL,
  statut text NOT NULL DEFAULT 'idee'
    CHECK (statut IN ('idee', 'invite_confirme', 'enregistre', 'monte', 'publie')),
  date_cible_publication date,
  responsable_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  notes_blocage text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (emission_id, numero_episode)
);

-- 4. Invités (coordonnées email/téléphone/notes classées sensibles)
CREATE TABLE IF NOT EXISTS public.invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nom_complet text NOT NULL,
  email text UNIQUE,
  telephone text,
  organisation text,
  canal_contact text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Table de jonction N:N Épisodes <-> Invités
CREATE TABLE IF NOT EXISTS public.episode_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  episode_id uuid NOT NULL REFERENCES public.episodes(id) ON DELETE CASCADE,
  invite_id uuid NOT NULL REFERENCES public.invites(id) ON DELETE RESTRICT,
  statut_invitation text NOT NULL DEFAULT 'pressenti'
    CHECK (statut_invitation IN ('pressenti', 'contacte', 'confirme', 'annule')),
  date_confirmation timestamptz,
  UNIQUE (episode_id, invite_id)
);

-- 6. Enregistrements (sessions/prises par épisode)
CREATE TABLE IF NOT EXISTS public.enregistrements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  episode_id uuid NOT NULL REFERENCES public.episodes(id) ON DELETE CASCADE,
  date_session timestamptz NOT NULL,
  lieu_ou_lien text,
  realisateur_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  statut_audio text NOT NULL DEFAULT 'planifie'
    CHECK (statut_audio IN ('planifie', 'enregistre', 'a_monter', 'valide')),
  duree_minutes int CHECK (duree_minutes IS NULL OR duree_minutes > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 7. Diffusions multi-plateformes par épisode
CREATE TABLE IF NOT EXISTS public.diffusions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  episode_id uuid NOT NULL REFERENCES public.episodes(id) ON DELETE CASCADE,
  plateforme text NOT NULL,
  url_externe text,
  guid_externe text,
  date_publication timestamptz,
  statut_diffusion text NOT NULL DEFAULT 'planifiee'
    CHECK (statut_diffusion IN ('planifiee', 'publiee', 'echec')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (episode_id, plateforme)
);

-- 8. Campagnes sponsors (données commerciales sensibles réservées à direction)
CREATE TABLE IF NOT EXISTS public.campagnes_sponsors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  annonceur text NOT NULL,
  nom_campagne text NOT NULL,
  perimetre text,
  budget_euros numeric(10,2) CHECK (budget_euros IS NULL OR budget_euros >= 0),
  date_debut date NOT NULL,
  date_fin date NOT NULL,
  statut text NOT NULL DEFAULT 'en_negociation'
    CHECK (statut IN ('en_negociation', 'active', 'terminee', 'annulee')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (date_fin >= date_debut)
);

-- 9. Table de jonction N:N Campagnes sponsors <-> Épisodes
CREATE TABLE IF NOT EXISTS public.episode_sponsors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campagne_id uuid NOT NULL REFERENCES public.campagnes_sponsors(id) ON DELETE CASCADE,
  episode_id uuid NOT NULL REFERENCES public.episodes(id) ON DELETE CASCADE,
  emplacement text NOT NULL DEFAULT 'mid_roll'
    CHECK (emplacement IN ('pre_roll', 'mid_roll', 'post_roll')),
  UNIQUE (campagne_id, episode_id)
);

-- 10. Métriques d'audience rapatriées par API externe + cache de repli
CREATE TABLE IF NOT EXISTS public.metriques_audience (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  diffusion_id uuid NOT NULL REFERENCES public.diffusions(id) ON DELETE CASCADE,
  source_api text NOT NULL,
  ecoutes_total int CHECK (ecoutes_total IS NULL OR ecoutes_total >= 0),
  payload_brut jsonb,
  statut_synchro text NOT NULL DEFAULT 'ok'
    CHECK (statut_synchro IN ('ok', 'erreur', 'cache')),
  message_erreur text,
  synced_at timestamptz NOT NULL DEFAULT now()
);

-- Index sur toutes les clés étrangères
CREATE INDEX IF NOT EXISTS idx_episodes_emission_id
  ON public.episodes(emission_id);
CREATE INDEX IF NOT EXISTS idx_episodes_responsable_id
  ON public.episodes(responsable_id);
CREATE INDEX IF NOT EXISTS idx_episode_invites_episode_id
  ON public.episode_invites(episode_id);
CREATE INDEX IF NOT EXISTS idx_episode_invites_invite_id
  ON public.episode_invites(invite_id);
CREATE INDEX IF NOT EXISTS idx_enregistrements_episode_id
  ON public.enregistrements(episode_id);
CREATE INDEX IF NOT EXISTS idx_enregistrements_realisateur_id
  ON public.enregistrements(realisateur_id);
CREATE INDEX IF NOT EXISTS idx_diffusions_episode_id
  ON public.diffusions(episode_id);
CREATE INDEX IF NOT EXISTS idx_episode_sponsors_campagne_id
  ON public.episode_sponsors(campagne_id);
CREATE INDEX IF NOT EXISTS idx_episode_sponsors_episode_id
  ON public.episode_sponsors(episode_id);
CREATE INDEX IF NOT EXISTS idx_metriques_audience_diffusion_id
  ON public.metriques_audience(diffusion_id);

-- Triggers : mise à jour automatique de updated_at
CREATE OR REPLACE FUNCTION private.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_episodes_updated_at ON public.episodes;
CREATE TRIGGER trg_episodes_updated_at
  BEFORE UPDATE ON public.episodes
  FOR EACH ROW
  EXECUTE FUNCTION private.set_updated_at();

-- Trigger : création automatique d'un profil à l'inscription dans auth.users
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, nom_complet, role, statut)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'nom_complet', ''),
    'production',
    'en_attente'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION private.handle_new_user();
