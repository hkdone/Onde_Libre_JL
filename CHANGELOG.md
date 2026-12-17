# Journal des modifications (Changelog)

Toutes les évolutions notables du projet **Onde Libre Studio** sont consignées dans ce fichier.

Le format suit les principes de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

## [0.5.0] - 2026-12-17 — Étape 5 : Intégration API RSS, Gestion des 3 Erreurs & Notes éditoriales (`C11`, `C12`)

### Ajouté
- **Route serveur de synchronisation externe** (`src/app/api/sync-audience/route.ts`) : appel HTTP réel côté serveur vers un flux RSS public paramétrable (mesure de latence, parsing XML, persistance JSONB dans `metriques_audience`, option de clé API serveur via variables d'environnement) et gestion des 3 erreurs (`error_unavailable` HTTP `503` + repli cache, `error_empty` HTTP `200`, `error_invalid` HTTP `422`).
- **Espace Analyse d'audience Direction (`/audience`)** : `src/app/audience/page.tsx` et `src/components/AudienceClient.tsx` réservés à `direction` (KPIs dynamiques par épisode, courbe de rétention SVG avec point de zap, performances invités, exposition sponsors croisée avec `campagnes_sponsors`, avis auditeurs et édition des *Notes éditoriales*).
- **Workflow collaboratif *Notes éditoriales* (`/directives`)** : migration SQL `supabase/migrations/202612170001_directives_direction.sql` (11e table `directives_direction` avec RLS filtrée par destinataire et trigger `private.guard_directives_team_update()`), `src/app/directives/page.tsx` et `src/components/DirectivesClient.tsx` pour `production` et `diffusion`.
- **Preuves & justification** : `docs/integration-api-justification.md`, `docs/preuves/E5-C11-sync-rss-ok.png`, `docs/preuves/E5-C11-gestion-erreurs.png`.

### Modifié
- `src/app/globals.css` & `src/components/AppShell.tsx` : navigation à 4 onglets équilibrés selon le rôle et durcissement responsive du mode *Fold Dual-Pane* (`minmax(0, 1fr)`).
- `docs/architecture.md`, `docs/journal-de-bord.md`, `docs/preuves/README.md`, `docs/dossier-rncp-brouillon.md` (`Q2`, `Q3`) et `README.md` : mise à jour complète de l'Étape 5.

## [0.4.0] - 2026-12-17 — Jalon 3 : Authentification, 3 Rôles & Preuve RLS (`C13`, `C9`)

### Ajouté
- **Protection SSR & réinitialisation de mot de passe** : `src/middleware.ts` (rafraîchissement de session Supabase et redirection vers `/login`), `src/app/auth/callback/route.ts`, `src/app/reset-password/page.tsx` (≥ 8 caractères) et mode *Mot de passe oublié* dans `src/app/login/page.tsx`.
- **Gestion des accès Direction & Preuve RLS en direct** :
  - `src/components/TeamAccessPanel.tsx` sur `/pilotage` : activation des comptes (`en_attente` / `actif` / `desactive`) et attribution des rôles (`production`, `diffusion`, `direction`) protégées en base par `profiles_update_direction`.
  - `src/components/RlsCheckCard.tsx` sur `/pilotage` : test en direct côté PostgreSQL confirmant `0 ligne retournée` sur `campagnes_sponsors` et `invites` pour `diffusion`.
- **Preuves & documentation Jalon 3** : `docs/preuves/E4-C13-test-RLS-profil-interdit-1.png`, `docs/preuves/E4-C13-test-RLS-profil-interdit-2-preuve.png`, `docs/jalon-3-guide-presentation.md`.

### Modifié
- `docs/architecture.md` & `docs/journal-de-bord.md` : validation de l'Étape 4 / Jalon 3 et cadrage de l'architecture hybride en 2 couches pour l'Étape 5.
- `docs/preuves/README.md`, `docs/dossier-rncp-brouillon.md` (`Q3`) et `README.md` : intégration des preuves et liens du Jalon 3.

## [0.3.0] - 2026-12-15 — Jalon 2 : Design System, Maquettes & Application Next.js (`C9`, `C10`, `C13`)

### Ajouté
- **Conception UX & Design System** : `docs/ux-conception.md` (3 personas, 3 User Flows Mermaid avec cas d'erreur, wireframes mobile-first), `docs/DESIGN.md` (palette 60/30/10, tokens TweakCN, 5 statuts WCAG AA icône + libellé, règles mobile/tablette/pliants), et `docs/maquettes/note-relais.md`.
- **Maquette interactive v2** (`docs/maquettes/index.html`) : simulation des 3 rôles, états limites (vide, chargement, erreur, textes longs), responsive Desktop / Tablette / Mobile (*Bottom Nav* + *Bottom Sheet*) et support **Smartphones Pliants** (Galaxy Z Fold 6 / iPhone pliant — mode *Dual-Pane* + W3C `viewport-segments`).
- **Application Next.js (App Router + TypeScript + Tailwind v4)** connectée à Supabase (`src/`) :
  - `/login` (Supabase Auth), `/episodes` (Kanban 5 colonnes / Liste, filtres, création anti-doublon `23505`, stepper 5 étapes + blocages persistés en base), `/invites` (annuaire maître-détail + historique N:N), `/pilotage` (KPIs live, lancements rentrée, Campagnes Sponsors réservées à `direction`).
- **Données de démo & Preuves** : `supabase/seed.sql` idempotent + 5 captures archivées dans `docs/preuves/` + `docs/jalon-2-guide-presentation.md` + `Q1` complétée dans `docs/dossier-rncp-brouillon.md`.

### Modifié
- `.env.example` : alignement sur `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- `docs/journal-de-bord.md` & `docs/preuves/README.md` : validation de l'Étape 3 / Jalon 2.

## [0.1.0] - 2026-11-24 — Jalon 1 : Cadrage technique & documentation initiale (`C14`)

### Ajouté
- `GEMINI.md` : fichier de mémoire projet persistant (`< 200 lignes`) cadrant la stack, les conventions, le rythme par jalons et les interdits explicites.
- `docs/architecture.md` : architecture 4 couches, périmètre v1 / hors v1, modèle relationnel à 10 tables avec contraintes anti-doublons et pipeline 5 statuts, matrice RLS pour 3 rôles (`production`, `diffusion`, `direction`), stratégie d'intégration externe et matrice des 3 cas d'erreur.
- `docs/note-cadrage-direction.md` : note de cadrage non technique adressée à Camille Vasseur (fondatrice d'Onde Libre Studio).
- `docs/jalon-1-guide-presentation.md` : checklist de conformité et trame de présentation orale pour le Jalon 1 avec le mentor.
- `docs/preuves/README.md` et `docs/preuves/J1-C14-synthese-jalon-1.md` : dispositif de collecte continue des preuves RNCP (`C9`–`C14`) et fiche de preuve du Jalon 1.
- `docs/dossier-rncp-brouillon.md` : trame continue des 4 questions du dossier écrit de certification.
- `README.md` et `.env.example` : vitrine du dépôt et modèle de variables d'environnement séparant variables publiques client et secrets serveur.

### Modifié
- `.gitignore` : ajout des règles d'exclusion préventive pour les secrets (`.env`, `.env.*` sauf `!.env.example`), artefacts de build et fichiers système.
- Adaptation environnement validée avec l'équipe pédagogique : **Google Antigravity + Gemini** (`GEMINI.md`) en substitution de Claude Code et Claude Design.
