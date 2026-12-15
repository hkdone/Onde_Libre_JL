# Guide de Présentation & Preuves — Jalon 2 (Étapes 2 & 3)

> **Objet** : tout ce qu'il faut pour préparer tes captures d'écran, répondre à ton mentor au **Jalon 2** (`C10`, `C13` et `C9`), et sélectionner les **3 visuels maximum** autorisés pour la Question 1 du dossier écrit RNCP.

---

## 1. Ce que valide le Jalon 2

Le Jalon 2 atteste de deux blocs complémentaires :
1. **Étape 2 — Base de données Supabase (`C10`, `C13`)** *(déjà validée sur `Etape_2`)* : 10 tables liées, contraintes `UNIQUE` / `CHECK`, triggers, schéma `private`, RLS active sur 100 % des tables et migrations versionnées dans `supabase/migrations/`.
2. **Étape 3 — Design System, Maquettes & Application Web (`C9`)** :
   - Chaîne de conception complète : [ux-conception.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/ux-conception.md) → [DESIGN.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/DESIGN.md) → maquette interactive [index.html](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/maquettes/index.html) → application Next.js connectée.
   - **3 écrans connectés** en direct à Supabase : `/episodes`, `/invites`, `/pilotage` (+ `/login`).
   - **Accessibilité WCAG AA** : contraste ≥ 4.5:1, base `16 px`, zones cliquables ≥ `44 px`, focus clavier visible et **jamais la couleur seule** (icône + libellé textuel sur les 5 statuts).
   - **Ergonomie multi-écrans** : Desktop, Tablette, Mobile (*Bottom Nav* + *Bottom Sheet*) et **Smartphones Pliants** (Galaxy Z Fold 6 / iPhone pliant — mode *Dual-Pane* + standard W3C `viewport-segments`).

---

## 2. Checklist des 5 captures d'écran à enregistrer dans `docs/preuves/`

Utilise **`Win + Maj + S`** sur Windows pour capturer proprement la fenêtre et enregistre chaque image dans `docs/preuves/` avec ces noms exacts :

### Série A — Captures des Maquettes (`docs/maquettes/index.html`)
Ouvre `docs/maquettes/index.html` dans Chrome ou Edge :

1. **`E3-C9-maquette-pipeline.png`** *(Format : Écran réel)*
   - Onglet **Épisodes & Pipeline** en vue Kanban, avec un épisode bloqué visible et le tiroir latéral **Stepper 5 étapes** ouvert à droite.
2. **`E3-C9-maquette-responsive-fold.png`** *(Format : Pliant déplié `740 px · Dual-Pane`)*
   - Montre la maîtrise du responsive avancé : deux volets séparés par la charnière centrale protégée et la barre basse qui respecte le pli.

### Série B — Captures du Serveur Local (`npm run dev` sur `localhost:3000`)
Lance `npm run dev` dans ton terminal, connecte-toi avec ton compte `Testeur1local` (`direction`) :

3. **`E3-C9-app-pipeline.png`** *(écran `/episodes`)*
   - Vue Kanban connectée à Supabase avec les 5 colonnes (`Idée` → `Publié`), les blocages visibles et le tiroir de changement de statut ouvert sur un épisode.
4. **`E3-C9-app-invites.png`** *(écran `/invites`)*
   - Annuaire à gauche + fiche détaillée de *Claire Moreau* à droite avec coordonnées protégées et son **historique de participation multi-épisodes**.
5. **`E3-C9-app-pilotage.png`** *(écran `/pilotage`)*
   - Les 4 compteurs KPI live (*En cours*, *À venir*, *Publiés*, *Points de blocage*), la barre de répartition du pipeline, les 3 lancements de rentrée et le tableau **Campagnes Sponsors (`27 500 €`)**.

### Sélection des 3 visuels max pour le dossier PDF RNCP (Question 1)
Le modèle officiel impose **3 visuels maximum** dans Q1 :
- **Visuel 1** : `E3-C9-maquette-pipeline.png` (ou montage côte à côte *Maquette vs Écran livré* `/episodes`) — prouve le passage maquette → code et le parcours de changement de statut.
- **Visuel 2** : `E3-C9-app-invites.png` — prouve la fiche invité unique et l'historique N:N.
- **Visuel 3** : `E3-C9-app-pilotage.png` — prouve la vue de pilotage direction et les données sponsors.

*(La capture `E3-C9-maquette-responsive-fold.png` reste dans `docs/preuves/` et te sert de carte maîtresse pendant la soutenance orale pour impressionner le jury sur le responsive !)*

---

## 3. Scénario de démonstration live pour ton mentor (4 minutes)

1. **Montrer le Design System & la maquette** (30 s) : ouvrir `docs/DESIGN.md` et `docs/maquettes/index.html`, basculer le format en *Pliant déplié (Dual-Pane)* puis le rôle en *Diffusion* pour montrer la conception amont.
2. **Passer à l'application réelle** (2 min) :
   - Sur `/episodes` : cliquer sur un épisode, changer son statut via le **stepper 5 étapes**, enregistrer, puis appuyer sur **`F5`** pour prouver que la donnée vient bien de PostgreSQL Supabase.
   - Cliquer sur **+ Nouvel épisode** et montrer qu'un doublon de numéro est proprement bloqué avec un message clair (contrainte `UNIQUE`).
   - Passer sur `/invites` : montrer la fiche unique et son historique d'épisodes.
   - Passer sur `/pilotage` : montrer les KPIs calculés en direct, le clic sur *Points de blocage* qui filtre `/episodes?bloque=1`, et les campagnes sponsors.
3. **Expliquer les 3 écarts assumés Maquette → Application livrée** (1 min) :
   - *Sélecteur de rôle simulé* → remplacé par la vraie page `/login` Supabase Auth et le blocage automatique des comptes `en_attente`.
   - *Tableaux JS statiques* → remplacés par des requêtes Supabase avec gestion réelle des erreurs (`23505` anti-doublon, RLS).
   - *Bandeau de simulation* → retiré de l'application finale au profit des media queries CSS natives (`max-width: 767px`, `horizontal-viewport-segments: 2`, `vertical-viewport-segments: 2`).

---

## 4. Message type à envoyer au mentor

> Bonjour,  
> Le **Jalon 2** (Étapes 2 & 3) du projet **Onde Libre Studio** est prêt sur la branche `Etape_3` du dépôt GitHub `hkdone/Onde_Libre_JL`.  
> Il comprend :  
> - La base Supabase versionnée (`supabase/migrations/`) avec les 10 tables, contraintes et politiques RLS actives, plus un jeu de données de démo (`supabase/seed.sql`).  
> - La chaîne de conception UX (`docs/ux-conception.md`, `docs/DESIGN.md` avec tokens TweakCN, et maquette interactive `docs/maquettes/index.html` incluant mobile, tablette et smartphones pliants).  
> - L'application Next.js connectée à Supabase avec les 3 écrans métier (`/episodes`, `/invites`, `/pilotage`) et les preuves archivées dans `docs/preuves/`.  
> Disponible pour la revue du Jalon 2 quand cela vous convient !
