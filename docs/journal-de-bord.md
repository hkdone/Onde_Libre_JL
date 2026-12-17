# Journal de Bord & Pilotage — Onde Libre Studio

> **Rôle de ce fichier** : document unique de suivi du projet de bout en bout. Il permet de garder le cap, comprendre ce qu'on demande à l'agent IA à chaque étape, tracer les décisions et les écarts, et nourrir en continu le dossier écrit RNCP (≤ 20 pages, sans URL) ainsi que la soutenance orale.  
> **Références** : [architecture.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/architecture.md), [dossier-rncp-brouillon.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/dossier-rncp-brouillon.md), [SYNTHESE_SUJET.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/_ressources/SYNTHESE_SUJET.md), [SYNTHESE_COURS.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/_ressources/SYNTHESE_COURS.md).

---

## 1. Tableau récapitulatif des 6 étapes & 3 jalons

| Étape | Objectif concret | Compétences RNCP | Livrables & Preuves attendus | Jalon | Statut |
|---|---|---|---|---|---|
| **1. Cadrage & Architecture** | Poser le périmètre, les tables prévues, les rôles et la note pour Camille **sans coder** | `C14` | [GEMINI.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/GEMINI.md), [architecture.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/architecture.md), [note-cadrage-direction.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/note-cadrage-direction.md) | **Jalon 1** | ✅ Terminé |
| **2. Base de données & RLS** | Créer les 10 tables dans Supabase avec contraintes anti-doublons et sécurité ligne par ligne | `C10`, `C13` | Migrations SQL dans `supabase/migrations/`, schéma actif, RLS sur 100 % des tables, captures preuves | — | ✅ Terminé |
| **3. Design System & App Web** | Concevoir les écrans (WCAG AA) et connecter l'app (≥ 3 écrans + pipeline 5 statuts) | `C9` | `DESIGN.md`, tokens TweakCN, application connectée (Épisodes, Invités, Direction) | **Jalon 2** | ✅ Terminé |
| **4. Authentification & Rôles** | Activer les comptes et prouver par test qu'un rôle non autorisé est bloqué en base | `C13`, `C9` | Supabase Auth (`profiles` + trigger), 3 rôles actifs, test à 2 comptes (`diffusion` bloqué sur sponsors) | **Jalon 3** | ✅ Terminé |
| **5. Intégration API / MCP** | Architecture hybride : flux RSS réel paramétrable (3 erreurs) + couche analytique Direction & Notes éditoriales | `C11`, `C12` | Route serveur `/api/sync-audience` (RSS réel + option clé serveur), gestion indisponible / vide / invalide + cache, page Analyse Direction + `/directives` | — | ✅ Terminé |
| **6. Production, Doc & Dossier** | Déployer sur Vercel via GitHub, finaliser les guides et boucler le dossier écrit RNCP | `C14` | Repo GitHub + `CHANGELOG.md`, app en ligne, guide d'usage + dépannage, PDF ≤ 20 p. (J-5 + 100 % `learning.cube.fr`) | — | ⬜ À venir |

---

## 2. Comprendre l'Étape 2 : les tables Supabase et les droits RLS

### 2.1 Comment on déduit les 10 tables à partir du métier (4 blocs)

Pour ne jamais créer de tables « au hasard », on part des besoins réels d'Onde Libre Studio décrits dans le sujet :

1. **Bloc 1 — Utilisateurs & Accès (`1 table`)**
   - `profiles` : reliée à `auth.users` (géré par Supabase). Elle porte le `role` fermé (`production`, `diffusion`, `direction`) et le `statut` du compte (`en_attente`, `actif`, `desactive`), car Supabase Auth gère *qui* se connecte, mais c'est notre table qui dit *ce que la personne a le droit de faire*.
2. **Bloc 2 — Cœur éditorial : la fabrique d'un podcast (`3 tables`)**
   - `emissions` : les 7 podcasts existants + les 3 nouveaux de la rentrée (originaux ou de marque).
   - `episodes` : chaque émission contient plusieurs épisodes (**1:N**). Cette table porte le **pipeline strict en 5 statuts** (`idee` → `invite_confirme` → `enregistre` → `monte` → `publie`) et les éventuelles `notes_blocage`.
   - `enregistrements` : un épisode peut nécessiter plusieurs prises ou sessions (**1:N**).
3. **Bloc 3 — Invités & relation N:N (`2 tables`)**
   - `invites` : l'annuaire unique des personnes invitées (avec coordonnées `email`, `telephone`, `notes` classées **sensibles**).
   - `episode_invites` : **table de jonction N:N**. Pourquoi ? Un épisode peut recevoir plusieurs invités, et un même invité peut revenir dans plusieurs épisodes. Sans cette table intermédiaire, on dupliquerait les fiches invités.
4. **Bloc 4 — Diffusion, audience externe & sponsors (`4 tables`)**
   - `diffusions` : un épisode monté est publié sur une ou plusieurs plateformes (**1:N**, ex. Apple Podcasts, Spotify).
   - `metriques_audience` : stocke en base les données rapatriées par l'API externe (Étape 5), sert de **cache de repli** si l'API tombe et trace `statut_synchro` (`ok`, `erreur`, `cache`).
   - `campagnes_sponsors` : regroupe les annonceurs, périmètres et `budget_euros` (**données commerciales sensibles réservées à `direction`**).
   - `episode_sponsors` : **table de jonction N:N** reliant les campagnes aux épisodes diffusés (`pre_roll`, `mid_roll`, `post_roll`).

### 2.2 Les 3 règles d'or de la base (ce qui est évalué en `C10`)

- **Clés primaires & étrangères (`PK` / `FK`)** : aucune donnée orpheline (un épisode appartient forcément à une émission existante).
- **Contraintes anti-doublons (`UNIQUE`) & valeurs fermées (`CHECK`)** :
  - Impossible de créer deux fois le même couple `(episode_id, invite_id)` ou `(episode_id, plateforme)` ou `(campagne_id, episode_id)`.
  - Impossible d'écrire un statut d'épisode hors des 5 valeurs officielles, ni un rôle hors de `production` / `diffusion` / `direction`.
- **Traçabilité** : tout le SQL est versionné dans `supabase/migrations/` (jamais uniquement à la souris sans garder le script).

### 2.3 Comment on déduit les droits RLS (`C13`)

Le **RLS (Row Level Security)** s'applique table par table directement dans PostgreSQL (jamais seulement dans l'interface, car la clé `sb_publishable_...` est visible côté navigateur). Chaque politique répond aux **4 questions** : *Qui (`TO`) · Quelle action (`SELECT`/`INSERT`/`UPDATE`/`DELETE`) · Quelle table (`ON`) · À quelle condition (`USING`/`WITH CHECK`)*.

| Bloc de tables | `production` | `diffusion` | `direction` (Camille) |
|---|---|---|---|
| `emissions`, `episodes`, `enregistrements` | Lit, crée, modifie | Lit ; modifie `episodes` uniquement pour passer `monte` → `publie` | Tout accès (lecture, écriture, suppression) |
| `invites` & `episode_invites` | Lit, crée, modifie | **Bloqué** sur coordonnées sensibles (`email`, `telephone`) ; lit uniquement les noms publics pour publier | Tout accès |
| `diffusions` & `metriques_audience` | Lecture seule | Lit, crée, modifie et déclenche la synchro API | Tout accès |
| `campagnes_sponsors` & `episode_sponsors` | **Aucun accès (0 ligne / refus RLS)** | **Aucun accès (0 ligne / refus RLS)** | Tout accès |

---

## 3. Journal chronologique du projet

### Étape 1 — Cadrage & Architecture (Jalon 1) — ✅ Terminée
- **Ce qui a été fait** : distillation des 66 supports de cours dans [SYNTHESE_COURS.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/_ressources/SYNTHESE_COURS.md) et du sujet dans [SYNTHESE_SUJET.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/_ressources/SYNTHESE_SUJET.md) ; création de [GEMINI.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/GEMINI.md), [architecture.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/architecture.md), [note-cadrage-direction.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/note-cadrage-direction.md) et [dossier-rncp-brouillon.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/dossier-rncp-brouillon.md) ; branche `Jalon_1` créée ; serveur MCP `supabase_mcp` connecté.
- **Décisions actées** : utilisation validée de Google Antigravity + Gemini + `GEMINI.md` (en substitution de Claude Code / Claude Design) ; périmètre v1 / hors v1 verrouillé.

### Étape 2 — Modèle de données & RLS Supabase — ✅ Terminée
- **Prérequis validés** : projet Supabase `onde-libre-studio` (`qrcprjmfsxmhimvlpyak`, région `eu-west-1`, PostgreSQL 17) créé sur l'emplacement gratuit disponible, mot de passe BDD rangé en coffre, captures archivées dans `docs/preuves/`.
- **Liste de contrôle d'exécution** :
  - [x] Créer le projet `onde-libre-studio` et stocker le mot de passe BDD dans un gestionnaire (hors dépôt).
  - [x] Écrire et versionner la migration SQL initiale dans `supabase/migrations/` (`202612140001_init_schema.sql` : 10 tables, PK/FK, `UNIQUE`, `CHECK`, 10 index FK, triggers `updated_at` et `auth.users` → `profiles`).
  - [x] Activer le RLS sur 100 % des tables + fonction `private.current_user_role()` + politiques granulaires par rôle (`202612140002_rls_policies.sql`).
  - [x] Exécuter les vérifications (`list_tables` = 10/10 RLS actif, `get_advisors` = 0 alerte critique sur nos objets, test SQL `CHECK` et `UNIQUE` rejetés, alignement `.env.example` sur `sb_publishable_` / `sb_secret_`).
  - [x] Archiver les captures `E2-C10-schema-supabase.png` et `E2-C13-politiques-rls.png` dans `docs/preuves/` et mettre à jour `Q2`/`Q3` dans [dossier-rncp-brouillon.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/dossier-rncp-brouillon.md).
- **Journal d'exécution & écarts constatés (vs `docs/architecture.md`)** :
  - *Ajout positif 1* : ajout de `profiles.statut` (`en_attente` / `actif` / `desactive`) afin de désactiver un compte sans casser l'historique ni l'audit, conformément au Chapitre 9.
  - *Ajout positif 2* : placement des fonctions `SECURITY DEFINER` (`handle_new_user`, `current_user_role`, `set_updated_at`) dans un schéma `private` non exposé par la Data API, avec `SET search_path = ''`, afin d'éviter toute exposition RPC publique.
  - *Note `get_advisors`* : 0 alerte de sécurité sur nos 10 tables/fonctions (seul `public.rls_auto_enable()` natif de l'option dashboard apparaît en `WARN`) ; 1 `WARN` perf sur `episodes` dû aux deux politiques `UPDATE` distinctes (`production`/`direction` vs `diffusion`), conservé volontairement pour isoler le passage `monte` → `publie`.

### Étape 3 — Design System & Application Web (Jalon 2) — ✅ Terminée
- **Stack validée** : **Next.js (App Router + Tailwind CSS)** avec tokens **TweakCN**.
- **Phase 3A — Conception UX, Design System & Maquettage (complétée)** :
  - [x] Créer la branche `Etape_3` depuis `Etape_2`.
  - [x] Rédiger [ux-conception.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/ux-conception.md) (3 personas, 3 User Flows Mermaid avec cas d'erreur, wireframes basse fidélité mobile-first, Gestalt & divulgation progressive).
  - [x] Rédiger [DESIGN.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/DESIGN.md) (direction artistique *Studio audio indépendant premium*, palette 60/30/10, tokens TweakCN, 5 statuts WCAG AA avec icône + libellé, typo 3 niveaux, états vide/chargement/erreur).
  - [x] Créer la maquette interactive autonome [index.html](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/maquettes/index.html) et la note de passation [note-relais.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/maquettes/note-relais.md).
  - [x] **Itération Maquette v1 → v2** *(retour utilisateur Chapitre 6)* : refonte responsive mobile/tablette (barre de navigation basse mobile, pilules de statut 1-tap, vue Invités en 2 temps avec retour, Campagnes Sponsors en cartes mobiles, tiroir transformé en *Bottom Sheet*) + **support progressif smartphones pliants (Fold 6 / iPhone pliant : écran fermé `344 px`, mode déplié *Dual-Pane* avec charnière centrale protégée et standard W3C `viewport-segments`)** + polish éditorial premium, capitalisés dans [DESIGN.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/DESIGN.md).
- **Phase 3B — Application Next.js connectée à Supabase (réalisée)** :
  - [x] Initialiser l'application Next.js (App Router + TypeScript + Tailwind v4) + installer `@supabase/supabase-js` et `@supabase/ssr` + `.env.local` (hors Git).
  - [x] Injecter un jeu de données de démonstration idempotent (`supabase/seed.sql` : 6 émissions, 9 épisodes, 4 invités, 3 campagnes sponsors).
  - [x] Développer les 3 écrans connectés ([episodes/page.tsx](file:///c:/Users/jeanv/Desktop/Formation%20Cube/src/app/episodes/page.tsx), [invites/page.tsx](file:///c:/Users/jeanv/Desktop/Formation%20Cube/src/app/invites/page.tsx), [pilotage/page.tsx](file:///c:/Users/jeanv/Desktop/Formation%20Cube/src/app/pilotage/page.tsx)) + page `/login`.
  - [x] Archiver les captures *Maquettes vs Écrans livrés* dans `docs/preuves/` (`E3-C9-maquette-pipeline.png`, `E3-C9-maquette-responsive-fold.png`, `E3-C9-app-pipeline.png`, `E3-C9-app-invites.png`, `E3-C9-app-pilotage.png`) et compléter `Q1` dans [dossier-rncp-brouillon.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/dossier-rncp-brouillon.md).
- **Journal d'exécution & écarts maquette/livré** : (1) sélecteur de rôle simulé remplacé par l'authentification réelle Supabase Auth (`/login`) + blocage `en_attente` ; (2) données statiques remplacées par requêtes PostgreSQL avec gestion réelle `23505`/RLS ; (3) bandeau simulation retiré au profit des media queries CSS natives (mobile, tablette, pliants `viewport-segments`). Guide de soutenance rédigé dans [jalon-2-guide-presentation.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/jalon-2-guide-presentation.md).

### Étape 4 — Authentification & Rôles (Jalon 3) — ✅ Terminée
- **Attendus** : Supabase Auth par email + mot de passe, middleware SSR de protection des routes, parcours mot de passe oublié (≥ 8 car.), gestion des accès par `direction`, et test à 2 comptes dans 2 fenêtres prouvant que `diffusion` est bloqué sur `campagnes_sponsors` et `invites` (erreur RLS / 0 ligne).
- **Liste de contrôle d'exécution** :
  - [x] Créer la branche `Etape_4` depuis `main`.
  - [x] Ajouter le middleware Next.js SSR (`src/middleware.ts`) pour rafraîchir la session et protéger les routes privées.
  - [x] Ajouter le parcours mot de passe oublié / réinitialisation (`src/app/auth/callback/route.ts`, `src/app/reset-password/page.tsx`, mot de passe ≥ 8 caractères).
  - [x] Ajouter la gestion des rôles/statuts équipe pour `direction` (`TeamAccessPanel`) et la preuve live RLS (`RlsCheckCard`) sur `/pilotage`.
  - [x] Créer et activer les 3 comptes de test (`direction`, `production`, `diffusion`) dans Supabase Auth + configurer `Site URL` / `Redirect URLs`.
  - [x] Exécuter le test à 2 fenêtres (`diffusion` bloqué sur sponsors/invités), archiver `E4-C13-test-RLS-profil-interdit-1.png` et `E4-C13-test-RLS-profil-interdit-2-preuve.png` dans `docs/preuves/` et rédiger [jalon-3-guide-presentation.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/jalon-3-guide-presentation.md).
- **Journal d'exécution & preuves de blocage** : 3 comptes confirmés et actifs vérifiés dans `public.profiles` (`direction`, `production`, `diffusion`) ; test réel en session `diffusion` confirmant `0 ligne retournée — accès bloqué par RLS Supabase` sur `campagnes_sponsors` et `invites`.

### Étape 5 — Intégration API / MCP & Gestion d'erreurs — ✅ Terminée
- **Décision hybride validée** :
  - **Couche 1 (réelle, `C11`/`C12`)** : menu de paramétrage + appel serveur `/api/sync-audience` vers un flux RSS public / API Apple Podcasts (URL paramétrable), mesure réelle du temps de réponse, option extensible pour connecteur à clé API serveur (Ausha/Spotify hors navigateur), et démonstration des 3 pannes (indisponible + cache, réponse vide, données invalides).
  - **Couche 2 (démonstration métier Direction)** : page `/audience` d'analyse d'audience réservée à `direction` (courbe de rétention et point de « zap », durée idéale par émission, impact des invités, exposition/ROI des emplacements sponsors `pre_roll`/`mid_roll`/`post_roll`, avis auditeurs & 3 ajustements recommandés).
- **Liste de contrôle d'exécution** :
  - [x] Créer la branche `Etape_5` depuis `main`.
  - [x] Implémenter la route serveur `src/app/api/sync-audience/route.ts` (appel RSS réel + latence + 3 cas d'erreur + repli cache `metriques_audience`).
  - [x] Créer l'écran `/audience` (`AudiencePage` + `AudienceClient` réservé `direction`) responsive Desktop / Mobile / Fold Dual-Pane, l'édition des notes éditoriales (`directives_direction` + RLS par destinataire) et l'onglet **`Notes éditoriales`** (`/directives`) pour `production` et `diffusion`.
  - [x] Rédiger la justification écrite dans [integration-api-justification.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/integration-api-justification.md).
  - [x] Tester en direct la synchro RSS réelle, les 3 boutons d'erreur et la vue Direction `/audience`, archiver les captures dans `docs/preuves/` et mettre à jour `Q3`.
- **Journal d'exécution & tests d'erreurs** : synchronisation RSS réelle vérifiée avec mesure de latence et stockage JSONB dans `metriques_audience` (`E5-C11-sync-rss-ok.png`) ; les 3 cas d'erreur (`HTTP 503` indisponible + repli cache, `HTTP 200` réponse vide sans écrasement, `HTTP 422` données invalides rejetées) validés en direct (`E5-C11-gestion-erreurs.png`) ; 11e table `directives_direction` déployée et testée entre `direction`, `production` et `diffusion` (`/directives` — *Notes éditoriales*) avec support responsive Fold Dual-Pane corrigé.

### Étape 6 — Déploiement Vercel, Documentation & Soutenance — ⬜ À venir
- **Attendus** : push GitHub propre + déploiement Vercel + 5 vérifications post-déploiement, `docs/guide-utilisation.md`, `docs/depannage.md`, `CHANGELOG.md`, et export PDF final du dossier RNCP (≤ 20 pages, **0 URL**, dépôt à J-5 + 100 % `learning.cube.fr`).
- **Journal d'exécution & check final** : *(à compléter à l'Étape 6)*.

---

## 4. Fil conducteur de la soutenance orale (notes vivantes)

- **Q1 — Interfaces (`C9`, ≤ 3 visuels)** : pourquoi le pipeline en 5 statuts visibles + fiches invités avec historique + vue direction dédiée résolvent l'éparpillement des outils ; respect WCAG AA (jamais la couleur seule).
- **Q2 — Données (`C10`, ≤ 3 visuels)** : comment les 10 tables et les 2 tables de jonction (`episode_invites`, `episode_sponsors`) suppriment les doublons ; contraintes `CHECK`/`UNIQUE` ; écarts entre prévu et implémenté.
- **Q3 — Intégration & Sécurité (`C11`, `C12`, `C13`, ≤ 4 visuels)** : justification du choix d'API externe + cache `metriques_audience` + démonstration des 3 erreurs ; séparation des clés (`sb_publishable_` vs `sb_secret_` hors navigateur) + preuve du test `diffusion` bloqué sur `campagnes_sponsors` par RLS.
- **Q4 — Documentation & Passation (`C14`, ≤ 2 visuels)** : rôle de `GEMINI.md` et du journal de bord pour piloter l'IA sans dérive, versionnage `supabase/migrations/` + GitHub/Vercel, guide par rôle et fiches de dépannage pour Camille.
