# Justification de l'Intégration Externe — Étape 5 (`C11`, `C12`)

> **Objet** : documenter et justifier le choix de l'intégration externe d'Onde Libre Studio, son architecture sécurisée côté serveur, son impact sur les temps de réponse et le traitement des 3 cas d'erreur obligatoires.

---

## 1. Besoin métier couvert

Camille Vasseur et l'équipe Diffusion souhaitent éviter les relevés manuels dispersés entre hébergeurs et plateformes d'écoute, tout en conservant une indépendance vis-à-vis d'un prestataire unique avant le lancement des 3 nouveaux podcasts de la rentrée.

---

## 2. Comparatif des options et arbitrage

| Option | Données récupérables | Coût / Dépendance | Décision |
|---|---|---|---|
| **Flux RSS Podcast (standard ouvert / Apple Podcasts)** | Titre du podcast, liste des épisodes publiés, GUID, durées, URLs audio | Gratuit, zéro clé secrète requise, universel | **Retenu (Couche 1 active)** |
| **Spotify Web API (Show/Episodes)** | Métadonnées show/épisodes | Nécessite OAuth client credentials ; pas de rétention privée sans compte éditeur | **Écarté comme source principale** *(extensible via clé serveur)* |
| **Ausha API / Connecteur partenaire** | Métadonnées + statistiques d'audience | Nécessite un abonnement/accès API partenaire payant | **Prévu en extension (`EXTERNAL_PODCAST_API_KEY` côté serveur)** |

### Architecture hybride en 2 couches
1. **Couche 1 — Intégration réelle paramétrable (`C11`/`C12`)** : la route serveur `/api/sync-audience` exécute un véritable appel HTTP vers l'URL de flux RSS configurée dans l'interface (par défaut un flux public Radio France), valide la structure XML, mesure la latence réseau réelle et persiste le résultat dans `public.metriques_audience` (`payload_brut` JSONB + `statut_synchro`). Un second mode permet de brancher ultérieurement une clé API partenaire (`EXTERNAL_PODCAST_API_KEY`) lue uniquement côté serveur.
2. **Couche 2 — Analyse d'audience Direction & Notes éditoriales collaboratives** : les podcasts d'Onde Libre Studio étant fictifs, les indicateurs fins d'écoute (courbe de rétention et minute de « zap », durée optimale, performance des invités, exposition des emplacements sponsors `pre_roll`/`mid_roll`/`post_roll`, avis auditeurs) sont présentés sous forme d'un jeu analytique dédié au rôle `direction`. Le diagnostic (« Pourquoi »), la piste d'amélioration et la note éditoriale sont **éditables par `direction`** et persistés dans `public.directives_direction` (avec filtrage RLS par destinataire) afin que `production` et `diffusion` puissent les consulter et y répondre depuis leur onglet dédié **`Notes éditoriales`** (`/directives`).

---

## 3. Impact sur les temps de réponse & sécurité (`C13`)

- **Découplage par cache PostgreSQL** : la lecture des écrans `/audience` et `/pilotage` interroge uniquement `public.metriques_audience` en base Supabase (< 50 ms) et ne bloque jamais l'affichage sur la latence du serveur externe (généralement 150–600 ms mesurés lors de la synchro à la demande).
- **Secrets hors navigateur** : toute clé API éventuelle (`EXTERNAL_PODCAST_API_KEY`) et l'URL par défaut vivent exclusivement dans les variables d'environnement serveur (`.env.local` / Vercel), jamais préfixées par `NEXT_PUBLIC_`.
- **Contrôle par rôle (`C13`)** : l'onglet `/audience` et la route serveur `/api/sync-audience` (`GET` et `POST`) sont réservés exclusivement au rôle `direction` (HTTP `403` et écran d'accès restreint pour `production` et `diffusion`).

---

## 4. Traitement des 3 cas d'erreur obligatoires (`C11`)

| Cas d'erreur | Détection côté serveur (`/api/sync-audience`) | Comportement & repli | Trace en base (`metriques_audience`) |
|---|---|---|---|
| **1. Service indisponible** | Timeout (`AbortSignal.timeout(6000)`), erreur réseau ou HTTP ≥ 500 | Retourne HTTP `503` + bannière claire et affiche la dernière métrique valide en cache | `statut_synchro = 'cache'` + `message_erreur` |
| **2. Réponse vide** | Flux RSS valide mais `items.length === 0` | Retourne un message neutre et **n'écrase pas** les données déjà en base | Aucune écriture destructrice |
| **3. Données invalides** | URL non HTTP(S) ou XML dépourvu de balises `<rss>` / `<channel>` | Rejette la mise à jour (HTTP `422`), alerte l'utilisateur et préserve le dernier état sain | `statut_synchro = 'erreur'` + `message_erreur` |
