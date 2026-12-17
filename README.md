# Onde Libre Studio — Application de pilotage éditorial & diffusion

Application web tout-en-un conçue pour **Onde Libre Studio** (SAS, Nantes — fondatrice : Camille Vasseur) afin de remplacer l'empilement d'outils isolés avant le lancement de trois nouveaux podcasts à la rentrée.

Projet professionnel réalisé dans le cadre du titre **RNCP 39108 — Product Builder No-Code (Bloc 2 : `C9` à `C14`)**.

## Stack & environnement

> **Adaptation environnement validée** : avec l'accord de l'équipe pédagogique, le développement assisté par IA s'effectue dans **Google Antigravity** avec **Gemini** et la mémoire projet `GEMINI.md` (en substitution de Claude Code et Claude Design), tout en appliquant intégralement les méthodes, standards d'accessibilité et critères RNCP du cursus.

| Couche / Domaine | Choix technique | Rôle dans le projet |
|---|---|---|
| **IDE & Agent IA** | **Google Antigravity + Gemini** (`GEMINI.md`) | Cadrage, génération contrôlée, documentation et revue qualité. |
| **Design & UI** | **TweakCN** + maquettes **Gemini / Google Antigravity** | Tokens centralisés, Design System accessible (**WCAG AA**), écrans par rôle. |
| **Application Web** | **Next.js 15 (App Router)** + React 19 + TypeScript + Tailwind CSS v4 (`@supabase/ssr`, `lucide-react`) | Interface connectée, responsive Desktop, Tablette, Mobile et Smartphones Pliants (*Dual-Pane* W3C `viewport-segments`). |
| **Base de données & Auth** | **Supabase** (PostgreSQL + Auth + **RLS**) | Modèle relationnel anti-doublons, comptes et droits verrouillés par rôle en base. |
| **Intégration externe** | **API REST ou connecteur MCP** (RSS Apple Podcasts / Spotify / Ausha) | Rapatriement de données de diffusion/audience côté serveur + gestion de pannes. |
| **Versionnage & Doc** | **GitHub** + **Markdown** | Suivi des migrations SQL (`supabase/migrations/`), changelog et guides d'autonomie. |

## Avancement par étapes & jalons

| Étape | Contenu | Compétences | Statut |
|---|---|---|---|
| **Étape 1 → Jalon 1** | Cadrage technique, mémoire IA, architecture & note direction *(sans code)* | `C14` | ✅ Validé (`Jalon_1`) |
| **Étape 2** | Modèle de données Supabase, contraintes & politiques RLS (`supabase/migrations/`) | `C10`, `C13` | ✅ Complété & versionné (`Etape_2`) |
| **Étape 3 → Jalon 2** | Design System, maquettes & application web connectée (≥ 3 écrans, pipeline) | `C9` | ✅ Prêt pour revue mentor (`Etape_3`) |
| **Étape 4 → Jalon 3** | Authentification par compte, 3 rôles & tests de blocage d'accès RLS | `C13`, `C9` | ✅ Prêt pour revue mentor (`Etape_4`) |
| **Étape 5** | Intégration API/MCP active, gestion des 3 cas d'erreur, repli, analyse Direction & Notes éditoriales | `C11`, `C12` | ✅ Complété (`Etape_5`) |
| **Étape 6** | Versionnage final GitHub, mise en production, guides d'usage & dépannage | `C14` | ⬜ À faire |

## Démarrage local

**Prérequis** : Node.js 20+ et un projet Supabase configuré avec les migrations de `supabase/migrations/` et les données de démonstration de `supabase/seed.sql`.

1. Copier [le modèle `.env.example`](.env.example) vers `.env.local` et renseigner `NEXT_PUBLIC_SUPABASE_URL` ainsi que `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
2. Installer les dépendances et lancer le serveur de développement :
   ```bash
   npm install
   npm run dev
   ```
3. Ouvrir `http://localhost:3000` dans le navigateur :
   - `/login` : connexion par compte Supabase Auth et demande de réinitialisation de mot de passe ;
   - `/reset-password` : choix d'un nouveau mot de passe (8 caractères minimum) après callback `/auth/callback` ;
   - `/episodes` : pipeline éditorial en 5 statuts (`idee` → `publie`) et suivi des blocages ;
   - `/invites` : annuaire anti-doublon et historique de participation ;
   - `/pilotage` : vue Direction (KPIs, lancements de rentrée et campagnes sponsors) ;
   - `/audience` : analyse d'audience Direction, synchronisation RSS/API (`/api/sync-audience`) avec gestion des 3 pannes et édition des *Notes éditoriales* (réservé à `direction`) ;
   - `/directives` : onglet *Notes éditoriales* permettant aux équipes `production` et `diffusion` de consulter les recommandations Direction et de renvoyer leur suivi.
4. Pour consulter la maquette interactive autonome (avec simulateur de rôles, d'états et de smartphones pliants), ouvrir directement [la maquette HTML (`docs/maquettes/index.html`)](docs/maquettes/index.html) dans le navigateur.

## Documentation du projet

- [Mémoire projet IA (`GEMINI.md`)](GEMINI.md) — règles persistantes, conventions et interdits du projet (`< 200 lignes`).
- [Architecture technique (`docs/architecture.md`)](docs/architecture.md) — architecture 4 couches, modèle relationnel, matrice RLS, intégration externe et arborescence.
- [Note de cadrage direction (`docs/note-cadrage-direction.md`)](docs/note-cadrage-direction.md) — cadrage non technique destiné à Camille Vasseur.
- [Conception UX (`docs/ux-conception.md`)](docs/ux-conception.md) — personas, parcours utilisateurs et wireframes mobile-first.
- [Design System (`docs/DESIGN.md`)](docs/DESIGN.md) — direction artistique, tokens TweakCN, accessibilité WCAG AA et ergonomie multi-écrans.
- [Maquette interactive (`docs/maquettes/index.html`)](docs/maquettes/index.html) et [note de relais (`docs/maquettes/note-relais.md`)](docs/maquettes/note-relais.md).
- [Guide de présentation Jalon 1 (`docs/jalon-1-guide-presentation.md`)](docs/jalon-1-guide-presentation.md), [Jalon 2 (`docs/jalon-2-guide-presentation.md`)](docs/jalon-2-guide-presentation.md) et [Jalon 3 (`docs/jalon-3-guide-presentation.md`)](docs/jalon-3-guide-presentation.md).
- [Justification de l'intégration API (`docs/integration-api-justification.md`)](docs/integration-api-justification.md) — architecture hybride, limites des APIs podcast et gestion des 3 erreurs.
- [Migrations SQL (`supabase/migrations/`)](supabase/migrations/) et [jeu de données de démo (`supabase/seed.sql`)](supabase/seed.sql).
- [Journal de bord (`docs/journal-de-bord.md`)](docs/journal-de-bord.md) — suivi chronologique du projet.
- [Suivi des preuves RNCP (`docs/preuves/README.md`)](docs/preuves/README.md) — registre des captures et preuves par compétence.
- [Brouillon du dossier RNCP (`docs/dossier-rncp-brouillon.md`)](docs/dossier-rncp-brouillon.md) — préparation continue des 4 questions de soutenance.
- [Journal des modifications (`CHANGELOG.md`)](CHANGELOG.md) — historique des versions livrées.

## Sécurité & variables d'environnement

Aucune clé secrète ni variable d'environnement réelle n'est stockée dans le dépôt. Utiliser [le modèle `.env.example`](.env.example) comme base locale pour créer `.env.local` (les fichiers `.env` et `.env.local` sont exclus par `.gitignore`). Seules l'URL du projet et la clé publique (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) sont exposées au navigateur ; les clés secrètes (`SUPABASE_SERVICE_ROLE_KEY`, clés d'API externes) restent strictement côté serveur et ne sont jamais exposées au client.
