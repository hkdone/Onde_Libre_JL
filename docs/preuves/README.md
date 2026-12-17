# Suivi des Preuves — Certification RNCP 39108 (Bloc 2 : C9–C14)

Ce dossier centralise les **preuves datées et exploitables** (captures d'écran, exports de tests, logs) produites à chaque étape pour alimenter le dossier écrit (≤ 20 pages, **plafonds stricts de visuels ci-dessous**) et la soutenance orale.

## Convention de nommage
`[Jalon/Etape]-[Competence]-[description-courte].[png|md|txt]`  
Exemples : `J1-C14-arborescence-initiale.png`, `E2-C10-schema-supabase.png`, `J3-C13-test-acces-refuse.png`.

---

## Tableau de suivi des preuves & plafonds de visuels

| Étape / Jalon | Compétence | Preuves à archiver dans `docs/preuves/` | Question dossier & Plafond visuels | Statut |
|---|---|---|---|---|
| **Étape 1 / Jalon 1** | **C14** | Fiche `J1-C14-synthese-jalon-1.md` + capture optionnelle de l'arborescence (`GEMINI.md`, `docs/`), extraits de `docs/architecture.md` et `docs/note-cadrage-direction.md` | **Q4** *(2 visuels max au total)* | ✅ Prêt pour revue mentor |
| **Étape 2** | **C10, C13** | `Project Overview database onde-libre-studio.png` + `E2-C10-schema-supabase.png` + `E2-C13-politiques-rls.png` + migrations `supabase/migrations/` + tests SQL `CHECK`/`UNIQUE` | **Q2** *(3 visuels max)* & **Q3** | ✅ Complété |
| **Étape 3 / Jalon 2** | **C9** | Maquettes (`E3-C9-maquette-pipeline.png`, `E3-C9-maquette-responsive-fold.png`) + écrans livrés (`E3-C9-app-pipeline.png`, `E3-C9-app-invites.png`, `E3-C9-app-pilotage.png`) | **Q1** *(3 visuels max)* | ✅ Complété |
| **Étape 4 / Jalon 3** | **C13, C9** | `E4-C13-test-RLS-profil-interdit-1.png` (`/invites` bloqué pour `diffusion`) + `E4-C13-test-RLS-profil-interdit-2-preuve.png` (`/pilotage` + test RLS en direct `0 ligne retournée` sur `campagnes_sponsors` et `invites`) + `docs/jalon-3-guide-presentation.md` | **Q3** *(4 visuels max au total)* | ✅ Complété |
| **Étape 5** | **C11, C12** | `E5-C11-sync-rss-ok.png` (synchro RSS réelle + analyse audience Direction) + `E5-C11-gestion-erreurs.png` (tests des 3 cas d'erreur : indisponible/cache, réponse vide, données invalides) + `docs/integration-api-justification.md` | **Q3** *(4 visuels max au total)* | ✅ Complété |
| **Étape 6** | **C14** | Capture de l'historique Git/GitHub + `CHANGELOG.md`, sommaire du guide d'utilisation, extrait d'une procédure de dépannage, preuve du déploiement accessible (sans URL dans le dossier PDF) | **Q4** *(2 visuels max au total)* | ⬜ À faire |
