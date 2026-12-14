-- ============================================================================
-- Seed de démonstration — Onde Libre Studio (Étape 3 / Jalon 2)
-- Données 100 % fictives, idempotentes (ON CONFLICT DO NOTHING)
-- ============================================================================

-- 1. Émissions (3 existantes actives + 3 lancements rentrée en préparation)
INSERT INTO public.emissions (titre, thematique, type_emission, statut) VALUES
  ('Voix de Loire', 'Culture & Territoires', 'original', 'active'),
  ('Mécaniques Sociales', 'Sciences sociales & Travail', 'original', 'active'),
  ('Atelier Fondateurs', 'Entrepreneuriat indépendant', 'marque', 'active'),
  ('Futurs Croisés', 'Transition écologique & Médias', 'original', 'en_preparation'),
  ('Nantes Demain', 'Urbanisme & Mobilités', 'marque', 'en_preparation'),
  ('Ondes Courtes', 'Création sonore & Documentaire', 'original', 'en_preparation')
ON CONFLICT (titre) DO NOTHING;

-- 2. Invités fictifs (coordonnées fictives non sensibles)
INSERT INTO public.invites (nom_complet, email, telephone, organisation, canal_contact, notes) VALUES
  ('Claire Moreau', 'c.moreau@exemple-cnrs.fr', '06 12 34 56 78', 'CNRS — Chercheuse médias', 'Email professionnel', 'Préfère les enregistrements le matin avant 11 h. Micro statique validé.'),
  ('Marc Delacroix', 'marc@atelier-atlantique.exemple', '06 98 76 54 32', 'Atelier Atlantique', 'Téléphone / Signal', 'Disponible en présentiel au studio de Nantes.'),
  ('Sofia Benali', 'sofia.benali@exemple-asso.org', '07 45 23 11 09', 'Collectif Portuaire', 'LinkedIn puis Email', 'Envoyer le conducteur 72 h avant la session.'),
  ('Dr. Thomas Garnier', 'presse@obs-travail.exemple', '01 44 55 66 77', 'Observatoire du Travail', 'Attachée de presse', 'Valide les citations avant diffusion finale.')
ON CONFLICT (email) DO NOTHING;

-- 3. Épisodes couvrant les 5 statuts du pipeline + 2 points de blocage
INSERT INTO public.episodes (emission_id, numero_episode, titre, statut, date_cible_publication, notes_blocage)
SELECT e.id, v.numero_episode, v.titre, v.statut, v.date_cible_publication::date, v.notes_blocage
FROM (VALUES
  ('Futurs Croisés', 1, 'Sobriété numérique dans les rédactions locales', 'idee', '2026-09-22', NULL),
  ('Ondes Courtes', 1, 'Les coulisses du sound design documentaire', 'idee', '2026-09-29', 'En attente de validation du budget studio externe.'),
  ('Nantes Demain', 1, 'Mobilités douces sur la façade atlantique', 'invite_confirme', '2026-09-18', NULL),
  ('Voix de Loire', 14, 'Archivage sonore des quartiers portuaires', 'invite_confirme', '2026-09-15', 'Invitée demande un décalage de créneau de 48 h.'),
  ('Mécaniques Sociales', 21, 'Travail asynchrone et santé mentale des équipes', 'enregistre', '2026-09-10', NULL),
  ('Atelier Fondateurs', 9, 'Financer un média indépendant sans lever de fonds', 'monte', '2026-09-06', NULL),
  ('Voix de Loire', 13, 'Les métiers invisibles de la radio publique', 'monte', '2026-09-04', NULL),
  ('Voix de Loire', 12, 'Écrire pour l’oreille : la grammaire du récit audio', 'publie', '2026-08-28', NULL),
  ('Mécaniques Sociales', 20, 'Coopératives culturelles : retour d’expérience sur 5 ans', 'publie', '2026-08-21', NULL)
) AS v(emission_titre, numero_episode, titre, statut, date_cible_publication, notes_blocage)
JOIN public.emissions e ON e.titre = v.emission_titre
ON CONFLICT (emission_id, numero_episode) DO NOTHING;

-- 4. Liaisons N:N Épisodes <-> Invités
INSERT INTO public.episode_invites (episode_id, invite_id, statut_invitation)
SELECT ep.id, inv.id, 'confirme'
FROM (VALUES
  ('Futurs Croisés', 1, 'c.moreau@exemple-cnrs.fr'),
  ('Nantes Demain', 1, 'marc@atelier-atlantique.exemple'),
  ('Voix de Loire', 14, 'sofia.benali@exemple-asso.org'),
  ('Mécaniques Sociales', 21, 'c.moreau@exemple-cnrs.fr'),
  ('Mécaniques Sociales', 21, 'presse@obs-travail.exemple'),
  ('Atelier Fondateurs', 9, 'marc@atelier-atlantique.exemple'),
  ('Voix de Loire', 13, 'sofia.benali@exemple-asso.org'),
  ('Voix de Loire', 12, 'c.moreau@exemple-cnrs.fr'),
  ('Mécaniques Sociales', 20, 'presse@obs-travail.exemple')
) AS v(emission_titre, numero_episode, invite_email)
JOIN public.emissions em ON em.titre = v.emission_titre
JOIN public.episodes ep ON ep.emission_id = em.id AND ep.numero_episode = v.numero_episode
JOIN public.invites inv ON inv.email = v.invite_email
ON CONFLICT (episode_id, invite_id) DO NOTHING;

-- 5. Campagnes sponsors (données commerciales Direction)
INSERT INTO public.campagnes_sponsors (annonceur, nom_campagne, perimetre, budget_euros, date_debut, date_fin, statut)
SELECT v.annonceur, v.nom_campagne, v.perimetre, v.budget_euros, v.date_debut::date, v.date_fin::date, v.statut
FROM (VALUES
  ('Maison Loire Éditions', 'Rentrée littéraire audio', 'Mid-roll · 4 épisodes', 8500.00, '2026-09-01', '2026-10-31', 'active'),
  ('Crédit Coopératif Ouest', 'Épargne solidaire', 'Pre-roll · 6 épisodes', 14200.00, '2026-09-01', '2026-12-31', 'en_negociation'),
  ('Festival Scopitone', 'Pass Culture & Son', 'Post-roll · 3 épisodes', 4800.00, '2026-09-01', '2026-09-30', 'terminee')
) AS v(annonceur, nom_campagne, perimetre, budget_euros, date_debut, date_fin, statut)
WHERE NOT EXISTS (
  SELECT 1 FROM public.campagnes_sponsors c
  WHERE c.annonceur = v.annonceur AND c.nom_campagne = v.nom_campagne
);

-- 6. Liaisons N:N Campagnes <-> Épisodes
INSERT INTO public.episode_sponsors (campagne_id, episode_id, emplacement)
SELECT c.id, ep.id, v.emplacement
FROM (VALUES
  ('Maison Loire Éditions', 'Rentrée littéraire audio', 'Voix de Loire', 12, 'mid_roll'),
  ('Maison Loire Éditions', 'Rentrée littéraire audio', 'Voix de Loire', 13, 'mid_roll'),
  ('Crédit Coopératif Ouest', 'Épargne solidaire', 'Futurs Croisés', 1, 'pre_roll'),
  ('Crédit Coopératif Ouest', 'Épargne solidaire', 'Nantes Demain', 1, 'pre_roll'),
  ('Festival Scopitone', 'Pass Culture & Son', 'Mécaniques Sociales', 20, 'post_roll')
) AS v(annonceur, nom_campagne, emission_titre, numero_episode, emplacement)
JOIN public.campagnes_sponsors c ON c.annonceur = v.annonceur AND c.nom_campagne = v.nom_campagne
JOIN public.emissions em ON em.titre = v.emission_titre
JOIN public.episodes ep ON ep.emission_id = em.id AND ep.numero_episode = v.numero_episode
ON CONFLICT (campagne_id, episode_id) DO NOTHING;

-- 7. Enregistrements & Diffusions de démonstration
INSERT INTO public.enregistrements (episode_id, date_session, lieu_ou_lien, statut_audio, duree_minutes)
SELECT ep.id, v.date_session::timestamptz, v.lieu, v.statut_audio, v.duree
FROM (VALUES
  ('Mécaniques Sociales', 21, '2026-08-25T09:30:00Z', 'Studio A — Nantes', 'a_monter', 48),
  ('Atelier Fondateurs', 9, '2026-08-18T14:00:00Z', 'Studio A — Nantes', 'valide', 52)
) AS v(emission_titre, numero_episode, date_session, lieu, statut_audio, duree)
JOIN public.emissions em ON em.titre = v.emission_titre
JOIN public.episodes ep ON ep.emission_id = em.id AND ep.numero_episode = v.numero_episode
WHERE NOT EXISTS (
  SELECT 1 FROM public.enregistrements enr WHERE enr.episode_id = ep.id
);

INSERT INTO public.diffusions (episode_id, plateforme, url_externe, guid_externe, date_publication, statut_diffusion)
SELECT ep.id, v.plateforme, v.url, v.guid, v.date_pub::timestamptz, 'publiee'
FROM (VALUES
  ('Voix de Loire', 12, 'Apple Podcasts', 'https://podcasts.apple.com/exemple/voix-de-loire-12', 'ols-vdl-012', '2026-08-28T06:00:00Z'),
  ('Mécaniques Sociales', 20, 'Spotify', 'https://open.spotify.com/exemple/mecaniques-20', 'ols-ms-020', '2026-08-21T06:00:00Z')
) AS v(emission_titre, numero_episode, plateforme, url, guid, date_pub)
JOIN public.emissions em ON em.titre = v.emission_titre
JOIN public.episodes ep ON ep.emission_id = em.id AND ep.numero_episode = v.numero_episode
ON CONFLICT (episode_id, plateforme) DO NOTHING;
