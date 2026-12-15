# Journal des modifications (Changelog)

Toutes les évolutions notables du projet **Onde Libre Studio** sont consignées dans ce fichier.

Le format suit les principes de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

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
