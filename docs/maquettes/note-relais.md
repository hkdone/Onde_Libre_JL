# Note de Relais Maquette → Code Next.js (`C9`)

> **Objet** : document de passation entre la phase de maquettage (`docs/maquettes/index.html`) et l'implémentation Next.js (App Router) connectée à Supabase (Phase 3B).

---

## 1. Parcours couverts à conserver dans l'application

1. **Épisodes & Pipeline (`Écran 1`)** :
   - Bascule **Vue Kanban (5 colonnes ordonnées : `idee` → `invite_confirme` → `enregistre` → `monte` → `publie`)** / **Vue Liste**.
   - Filtres par émission et filtre rapide **« Bloqués uniquement »**.
   - Ouverture du **tiroir latéral** au clic sur un épisode pour modifier son statut et sa `notes_blocage` sans quitter la vue d'ensemble.
   - Respect de la restriction du rôle `diffusion` : verrouillage des statuts amont (`idee` → `enregistre`), seul le passage `monte` → `publie` est actif.
2. **Annuaire Invités (`Écran 2`)** :
   - Vue maître-détail (liste filtrable à gauche, fiche complète + **historique des épisodes liés via `episode_invites`** à droite).
   - Masquage des coordonnées privées (`email`, `telephone`, `notes`) lorsque le rôle `diffusion` est actif, avec bannière explicative RGPD.
3. **Pilotage Direction (`Écran 3`)** :
   - 4 cartes KPI (*En cours*, *À venir*, *Publiés*, *Points de blocage* cliquable pour filtrer le pipeline), barre de répartition visuelle, et tableau **Campagnes Sponsors** strictement réservé au rôle `direction`.

---

## 2. Intentions visuelles & ergonomiques

- **Direction artistique** : « Studio audio indépendant premium » (`#FAF8F5` fond papier chaud, `#1C1917` encre, `#B8432E` terracotta accent, polices `Fraunces` + `Plus Jakarta Sans`).
- **Accessibilité WCAG AA** : contraste ≥ `4.5:1`, corps à `16 px`, zones cliquables ≥ `40 × 40 px`, focus clavier visible, et **jamais la couleur seule** (chaque statut associe pastille + icône SVG + libellé).
- **États limites intégrés** : squelettes de chargement, état vide actionnable et message d'erreur sans jargon avec bouton **Réessayer**.

---

## 3. Points ouverts pour la suite (Phase 3B, Étapes 4 & 5)

| Point ouvert | Phase / Étape responsable | Action attendue |
|---|---|---|
| Connexion réelle aux 10 tables Supabase (`sb_publishable_`) et persistance des mutations | **Étape 3 — Phase 3B** | Remplacer les tableaux JS statiques par des requêtes Supabase typées (`@supabase/supabase-js` + `@supabase/ssr`). |
| Authentification par compte (`auth.users`) et vérification réelle du blocage RLS (`diffusion` vs `direction`) | **Étape 4 (Jalon 3)** | Remplacer le sélecteur de rôle simulé par Supabase Auth et exécuter le test à 2 fenêtres. |
| Intégration externe (RSS / Spotify / Ausha) et gestion des 3 erreurs dans `metriques_audience` | **Étape 5** | Ajouter la route API serveur Next.js + affichage des données d'audience et du repli en cache. |
