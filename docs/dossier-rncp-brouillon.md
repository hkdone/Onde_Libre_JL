# Brouillon du Dossier Écrit — RNCP 39108 Bloc 2 (Onde Libre Studio)

> **Rappels de conformité impératifs avant export PDF :**
> - **20 pages maximum tout compris** (≈ 15 pages de contenu rédigé + page de garde + instructions + annexe).
> - **Dépôt PDF au plus tard à J-5** avant la soutenance **ET 100 % de complétion sur `learning.cube.fr`** (sinon annulation automatique).
> - **ZÉRO URL** dans le dossier écrit (non consultées par le jury ; les démos ont lieu en direct en soutenance).
> - **Posture professionnelle** : choisir les exemples les plus parlants, justifier les arbitrages et reconnaître honnêtement les limites/écarts.

---

## Question 1 — Conception des interfaces utilisateur (`C9`) — *3 visuels max*

**Attendus du modèle officiel :**
- Maquettes des écrans clés (gestion d'épisode, fiche invité, vue pilotage direction) et passage maquette → interface développée.
- Parcours le plus révélateur : changement de statut d'un épisode (`idée` → `publié`) et repères visuels montrant ce qui avance et ce qui bloque.
- Fiche invité et historique de participation : organisation de l'information.
- Vue de pilotage direction (épisodes en cours, à venir, publiés) et hiérarchie visuelle.
- Adaptation de l'affichage selon le rôle (`production`, `diffusion`, `direction`).
- Effet recherché vs anciens outils dispersés + écarts assumés entre maquettes et écrans livrés.

**Brouillon rédigé (Jalon 2 — 0 URL) :**
- *Démarche de conception amont & Design System* : avant d'écrire le code applicatif, la conception a suivi la chaîne complète : personas métier (`Camille` en direction, `Léa` en production, `Hugo` en diffusion), diagrammes de parcours (*User Flows* incluant les cas d'erreur), wireframes mobile-first, puis formalisation d'un Design System (`DESIGN.md` + tokens CSS TweakCN) et d'une maquette interactive haute fidélité. La direction artistique retenue (« studio audio indépendant premium » : fond papier chaud `#FAF8F5`, encre `#1C1917`, terracotta `#B8432E`, polices *Fraunces* et *Plus Jakarta Sans*) respecte WCAG AA (contraste ≥ 4.5:1, corps `16 px`, zones interactives ≥ `44 px`, navigation clavier et `prefers-reduced-motion`).
- *Parcours le plus révélateur (`idee` → `publie`) et repères de blocage* : l'écran **Épisodes & Pipeline** propose une bascule Vue Kanban (5 colonnes ordonnées) / Vue Liste. Sur chaque carte, le statut n'est **jamais communiqué par la couleur seule** : chaque pastille associe une couleur contrastée, une icône dédiée et un libellé textuel. Dès qu'une note de blocage (`notes_blocage`) est renseignée, un encadré rouge dédié et un filet latéral signalent immédiatement ce qui bloque. Le clic sur une carte ouvre un tiroir latéral (transformé en *Bottom Sheet* sur mobile) doté d'un **stepper interactif en 5 étapes** permettant de faire progresser l'épisode ou de lever le blocage en deux clics.
- *Fiche invité et historique de participation* : l'écran **Annuaire Invités** adopte une organisation maître-détail (liste filtrable à gauche, fiche complète à droite ; navigation en deux temps avec bouton retour sur mobile). Chaque fiche regroupe identité, organisation, canal de contact, coordonnées protégées, notes éditoriales et l'historique consolidé de tous les épisodes associés via la table de liaison `episode_invites`.
- *Vue de pilotage direction* : l'écran **Pilotage Direction** offre à Camille Vasseur une lecture immédiate : 4 compteurs synthétiques (*En cours*, *À venir*, *Publiés*, *Points de blocage* cliquable pour filtrer le pipeline), une barre de répartition visuelle, le suivi des 3 nouveaux podcasts lancés à la rentrée et le tableau des **campagnes sponsors** (annonceur, périmètre, budget total engagé).
- *Adaptation par rôle & ergonomie multi-écrans* : dès l'interface, le rôle `diffusion` voit la création d'épisode masquée, ses transitions verrouillées sur le seul passage `monte` → `publie`, les coordonnées privées d'invités bloquées et la section financière sponsors remplacée par un avis de restriction. L'interface s'adapte du desktop à la tablette, au mobile et aux **smartphones pliants** (mode *Dual-Pane* respectant la charnière centrale via `viewport-segments`).
- *Gain vs anciens outils & écarts assumés maquette / livré* : l'équipe passe de tableurs et agendas éclatés à une vue unique sans ressaisie. Trois écarts assumés séparent la maquette de l'application livrée : (1) le sélecteur de rôle simulé a été remplacé par l'authentification réelle Supabase Auth (`/login`) et le blocage des comptes `en_attente` ; (2) les tableaux statiques ont cédé la place aux requêtes PostgreSQL avec gestion réelle des doublons (`23505`) ; (3) le bandeau de simulation a été retiré au profit des media queries CSS natives. *(3 visuels max à insérer : comparatif maquette/pipeline `/episodes`, fiche invité `/invites`, vue direction `/pilotage`.)*

---

## Question 2 — Architecture des données et modèle relationnel (`C10`) — *3 visuels max*

**Attendus du modèle officiel :**
- Schéma relationnel et dictionnaire des données (tables `emissions`, `episodes`, `invites`, `enregistrements`, `diffusions`, `campagnes_sponsors`).
- Cardinalités retenues et tables de liaison (`episode_invites`, `episode_sponsors`).
- Clés et contraintes d'intégrité anti-doublons / anti-incohérences.
- Statuts d'épisode : stockage, valeurs autorisées et enchaînement du pipeline.
- Place des données rapatriées par l'intégration externe (`metriques_audience`).
- Écarts entre le modèle prévu au Jalon 1 et l'implémentation finale à l'Étape 2.

**Brouillon amorcé au Jalon 1 :**
- *Pourquoi ce modèle met fin aux doublons* : dans l'ancien outillage d'Onde Libre Studio, un invité était ressaisi entre l'agenda et le suivi de production. Le passage à une table unique `invites` reliée à `episodes` via la table de jonction `episode_invites` (avec contrainte `UNIQUE (episode_id, invite_id)`) garantit une fiche unique par personne et un historique fiable.
- *Verrouillage du pipeline* : la colonne `episodes.statut` est contrainte par une liste fermée (`idee`, `invite_confirme`, `enregistre`, `monte`, `publie`), alignée sur la validation métier.
- *Préparation des données externes* : la table `metriques_audience` rattachée à `diffusions` stocke à la fois les métriques, l'horodatage `synced_at` et l'état de synchronisation (`ok`, `erreur`, `cache`) afin de dissocier l'affichage UI de la disponibilité immédiate de l'API externe.
- *Implémenté à l'Étape 2* :
  - **Migrations versionnées** : `supabase/migrations/202612140001_init_schema.sql` (10 tables, PK/FK, 10 index FK, contraintes `UNIQUE`/`CHECK`, triggers `updated_at` et `auth.users` → `profiles`) et `202612140002_rls_policies.sql` (RLS sur 10/10 tables).
  - **Tests vérifiés** : rejet confirmé d'un statut d'épisode invalide (`'brouillon'`, violation `CHECK`) et d'un doublon `(emission_id, numero_episode)` (violation `UNIQUE`). Preuve visuelle archivée : `E2-C10-schema-supabase.png`.
  - **Écarts positifs vs `docs/architecture.md` (Jalon 1)** : (1) ajout de `profiles.statut` (`en_attente`, `actif`, `desactive`) afin de désactiver un compte sans perdre l'historique éditorial ; (2) isolement des fonctions `SECURITY DEFINER` (`handle_new_user`, `current_user_role`) dans un schéma `private` non exposé par la Data API avec `SET search_path = ''` ; (3) ajout à l'Étape 5 d'une 11e table `directives_direction` (`202612170001_directives_direction.sql`) pour persister les notes éditoriales Direction → équipes avec RLS filtrée par destinataire et trigger de garde (`private.guard_directives_team_update()`).

---

## Question 3 — Intégration d'un service externe et sécurisation des données (`C11`, `C12`, `C13`) — *4 visuels max*

**Attendus du modèle officiel :**
- Choix du service externe (API ou MCP) : besoin couvert, options écartées, limites connues.
- Fonctionnement de l'appel : déclenchement, données demandées, traitement et affichage.
- Comportement en cas de service indisponible, réponse vide ou données invalides : message, repli, tests réalisés.
- Apport métier (diffusion & direction) et effet sur les temps de réponse.
- Classification des données sensibles (coordonnées invités, campagnes sponsors, clés API) et niveau de sécurité appliqué.
- Politiques RLS par rôle en base + **test prouvant qu'un utilisateur `diffusion` n'accède pas aux données `direction`**.
- Stockage des clés hors navigateur + règles de traitement et de conservation.

**Brouillon amorcé au Jalon 1 :**
- *Classification posée dès le cadrage* : séparation en 3 niveaux — données internes non sensibles (émissions, statuts d'épisodes), données personnelles sensibles (`invites.email`, `invites.telephone`), données commerciales sensibles (`campagnes_sponsors`) et secrets techniques (clés API / `service_role` exclusivement côté serveur).
- *Architecture de résilience prévue* : appels externes effectués côté serveur + cache en base (`metriques_audience`) pour ne pas pénaliser le temps de chargement des pages et garantir un repli immédiat en cas de panne.
- *Sécurité posée dès l'Étape 2 (RLS)* : RLS activé sur 10/10 tables, séparation des clés (`sb_publishable_` côté client vs `sb_secret_` hors navigateur), blocage automatique des comptes `en_attente`/`desactive` dans `private.current_user_role()`, isolation de `campagnes_sponsors` / `episode_sponsors` pour `direction` et de `invites` pour `production`/`direction`. Preuve archivée : `E2-C13-politiques-rls.png`.
- *Authentification, rôles et preuve RLS livrés au Jalon 3 (Étape 4)* :
  - **Protection SSR & réinitialisation** : middleware Next.js (`src/middleware.ts`) rafraîchissant le JWT Supabase et redirigeant toute requête anonyme vers l'écran de connexion ; parcours mot de passe oublié et réinitialisation avec exigence de 8 caractères minimum et message générique anti-énumération.
  - **3 rôles actifs & gouvernance Direction** : 3 comptes distincts confirmés et actifs en base (`direction`, `production`, `diffusion`), administrables depuis l'écran de pilotage via le panneau de gestion des accès protégé en base par la politique `profiles_update_direction`.
  - **Preuve directe à 2 fenêtres (`diffusion` vs `direction`)** : en session `diffusion`, la page Invités bloque l'accès aux coordonnées privées (`E4-C13-test-RLS-profil-interdit-1.png`) et la vue Pilotage masque les campagnes sponsors tout en exécutant une requête de vérification directe vers PostgreSQL confirmant `0 ligne retournée — accès bloqué par RLS Supabase` sur `campagnes_sponsors` et `invites` (`E4-C13-test-RLS-profil-interdit-2-preuve.png`).
- *Intégration externe hybride et gestion des 3 pannes livrées à l'Étape 5 (`C11`, `C12`)* :
  - **Architecture hybride en 2 couches** : (1) **Couche 1 (réelle)** : appel serveur sur la route interne de synchronisation vers un flux RSS public paramétrable avec mesure réelle de latence, normalisation JSONB dans `metriques_audience` et option extensible de clé API serveur hors navigateur (`EXTERNAL_PODCAST_API_KEY`) ; (2) **Couche 2 (Direction)** : analyse d'audience réservée à `direction` (courbe de rétention et point de zap, exposition sponsors croisée avec `campagnes_sponsors`, et **Notes éditoriales** collaboratives persistées dans `directives_direction` vers `production` et `diffusion`).
  - **Transparence sur les limites des APIs podcast** : un flux RSS ne fournit que le catalogue et les métadonnées publiques ; une API d'hébergeur fournit les écoutes IAB et impressions DAI via clé serveur ; la rétention minute par minute n'est disponible que sur les portails éditeurs (Apple Podcasts Connect, Spotify for Creators) via export CSV ou agrégateur partenaire.
  - **Tests des 3 cas d'erreur vérifiés** : (1) *service indisponible* (`HTTP 503`, repli immédiat sur la dernière métrique valide en cache dans `metriques_audience` avec `statut_synchro = 'cache'`) ; (2) *réponse vide* (`HTTP 200`, conservation de l'existant sans écrasement) ; (3) *données invalides* (`HTTP 422`, rejet de la mise à jour et journalisation `statut_synchro = 'erreur'`). Preuves archivées : `E5-C11-sync-rss-ok.png` et `E5-C11-gestion-erreurs.png`.

---

## Question 4 — Documentation et passation de l'outil (`C14`) — *2 visuels max*

**Attendus du modèle officiel :**
- Architecture et configurations documentées : base, sécurité/RLS, intégration, déploiement.
- Instructions d'utilisation par rôle (`production`, `diffusion`, `direction`).
- Procédures de dépannage : intégration en échec, utilisateur sans accès, déploiement qui échoue.
- Enregistrement des modifications : historique du dépôt GitHub, journal des changements (`CHANGELOG.md`).
- Rôle du fichier de mémoire projet (`GEMINI.md`) dans la collaboration avec l'agent IA et pour la reprise du projet.

**Brouillon amorcé au Jalon 1 :**
- *Dès l'Étape 1, la documentation et la reprise sont posées comme fondations* :
  - **Arbitrage d'outillage documenté** : avec l'accord des responsables pédagogiques, l'environnement **Google Antigravity + Gemini** est utilisé en substitution de Claude Code et Claude Design. Cet arbitrage démontre la portabilité des méthodes apprises (cadrage amont, hygiène de contexte, Design System, sécurité RLS).
  - `GEMINI.md` (< 200 lignes à la racine, équivalent natif d'`agent.md` / `CLAUDE.md`) fixe de façon persistante l'architecture, les conventions de nommage, la stack, le rythme par jalons et les interdits explicites (ex. interdiction de contourner la RLS côté UI ou d'exposer des clés côté client), évitant toute dérive de l'agent IA d'une session à l'autre.
  - `docs/architecture.md` formalise les choix techniques (schéma relationnel, matrice de droits, flux API et gestion d'erreurs) pour tout développeur repreneur.
  - `docs/note-cadrage-direction.md` garantit l'alignement avec Camille Vasseur sans jargon technique.
  - `README.md`, `CHANGELOG.md` (`v0.1.0`) et `.env.example` posent dès le Jalon 1 les bases de passation, de traçabilité des versions et d'hygiène des secrets (preuve archivée dans `docs/preuves/J1-C14-synthese-jalon-1.md`).
- *À compléter à l'Étape 6* : guides d'usage par rôle, procédures de dépannage testées, capture de l'historique des commits/migrations et du `CHANGELOG.md` *(sans aucune URL dans le PDF final)*.
