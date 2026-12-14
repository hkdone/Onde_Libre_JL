# Conception UX — Onde Libre Studio (Jalon 2)

> **Statut** : Livrable Étape 3 / **Jalon 2** (`C9`) — Chaîne de conception amont (*Brief → Personas → User Flows → Wireframes*) réalisée avant le développement Next.js.  
> **Références** : [architecture.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/architecture.md), [SYNTHESE_SUJET.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/_ressources/SYNTHESE_SUJET.md), [SYNTHESE_COURS.md](file:///c:/Users/jeanv/Desktop/Formation%20Cube/_ressources/SYNTHESE_COURS.md).

---

## 1. Brief UX & Personas métier (3 rôles)

L'application remplace l'empilement d'outils dispersés d'Onde Libre Studio (7 podcasts originaux + podcasts de marque + **3 nouveaux podcasts lancés à la rentrée**) par un poste de travail unique structuré autour de **3 personas** alignés sur les 3 rôles RLS en base Supabase :

| Persona | Rôle | Contexte & Objectif principal | Points de friction actuels | Besoins UX prioritaires |
|---|---|---|---|---|
| **Camille Vasseur** | `direction` *(Fondatrice-productrice)* | Pilote les 11 collaborateurs, arbitre le planning de rentrée et négocie avec les annonceurs | Doit relancer 3 personnes pour savoir où en est un épisode ou quel sponsor est rattaché à quelle sortie | Lecture en 5 secondes des compteurs (en cours, à venir, publiés), alerte immédiate sur les blocages, accès sécurisé aux **campagnes sponsors** |
| **Léa Martin** | `production` *(Chargée de production éditoriale)* | Suit les sujets, confirme les invités, planifie les enregistrements et valide le montage | Fiches invités en double entre agenda et tableur, oublis sur les relances ou blocages | Pipeline visuel des 5 statuts, création rapide d'épisode, fiche invité unique avec **historique de participation** |
| **Hugo Bernard** | `diffusion` *(Chargé de diffusion & audience)* | Récupère les épisodes montés, publie sur Apple Podcasts / Spotify / Ausha et suit les écoutes | Ne voit pas clairement quels épisodes sont prêts (`monte`) et n'a pas à voir les coordonnées privées des invités ni les budgets sponsors | Filtre immédiat sur les épisodes `monte`, passage fluide `monte` → `publie`, interface épurée sans données confidentielles |

---

## 2. User Flows (parcours, back-end & cas d'erreur)

### 2.1 Parcours principal (`Q1`) : Changement de statut d'un épisode & gestion d'un blocage

Ce parcours est le cœur de la valeur métier pour la Question 1 (`C9`) : il montre comment l'équipe fait avancer un épisode sur les 5 statuts (`idee` → `invite_confirme` → `enregistre` → `monte` → `publie`) et rend visibles les blocages (`notes_blocage`).

```mermaid
flowchart TD
  A["Utilisateur ouvre l'écran Épisodes & Pipeline"] --> B["Clic sur une carte épisode"]
  B --> C["Ouverture du tiroir latéral de détail (divulgation progressive)"]
  C --> D{"Action souhaitée ?"}
  D -->|"Changer de statut"| E{"Rôle autorisé pour cette transition ?"}
  E -->|"diffusion sur statut amont (idee -> monte)"| F["Action verrouillée dans l'UI + rappel du périmètre diffusion"]
  E -->|"production / direction OU diffusion (monte -> publie)"| G["Sélection du nouveau statut + clic Enregistrer"]
  G --> H["Requête PATCH vers Supabase (JWT utilisateur)"]
  H --> I{"Réponse Supabase / RLS / CHECK ?"}
  I -->|"200 OK"| J["Mise à jour carte + badge (couleur + icône + libellé) + toast de confirmation"]
  I -->|"401 / 403 RLS"| K["Message clair : Accès non autorisé pour ce rôle (aucune modification)"]
  I -->|"Erreur réseau / 500"| L["Message sans jargon + bouton Réessayer (état précédent préservé)"]
  D -->|"Signaler ou lever un blocage"| M["Saisie ou effacement de notes_blocage"]
  M --> G
```

### 2.2 Parcours Invité : Anti-doublon & Historique de participation

```mermaid
flowchart TD
  A["Ouverture de l'écran Invités"] --> B{"Rôle connecté ?"}
  B -->|"diffusion"| C["Bannière RGPD : coordonnées privées masquées par RLS, noms publics uniquement"]
  B -->|"production ou direction"| D["Accès complet à l'annuaire + barre de recherche"]
  D --> E{"Invité trouvé dans la liste ?"}
  E -->|"Oui"| F["Clic sur la ligne -> Fiche détaillée + historique des épisodes liés (N:N)"]
  E -->|"Non"| G["Clic Nouvel invité -> Formulaire (nom, email, téléphone, organisation, canal)"]
  G --> H["Requête INSERT Supabase"]
  H --> I{"Contrainte UNIQUE (email) ?"}
  I -->|"Doublon détecté (23505)"| J["Alerte claire : Un invité existe déjà avec cet email + lien vers la fiche"]
  I -->|"Succès"| K["Fiche ajoutée et sélectionnée immédiatement"]
```

### 2.3 Parcours Pilotage Direction & Campagnes Sponsors

```mermaid
flowchart TD
  A["Ouverture de l'écran Pilotage Direction"] --> B["Lecture des 4 compteurs KPI (En cours, À venir, Publiés, Bloqués)"]
  B --> C{"Action ?"}
  C -->|"Clic sur compteur Bloqués"| D["Redirection / filtre vers les épisodes avec notes_blocage"]
  C -->|"Consulter Campagnes Sponsors"| E{"Rôle = direction ?"}
  E -->|"Oui"| F["Affichage tableau campagnes (annonceur, périmètre, budget €, épisodes associés)"]
  E -->|"Non (production / diffusion)"| G["Bloc Accès restreint (RLS Direction uniquement) — 0 donnée financière chargée"]
```

---

## 3. Wireframes basse fidélité & règles ergonomiques

### 3.1 Structure générale & approche Mobile-First

| Breakpoint | Cible | Navigation | Mise en page |
|---|---|---|---|
| `< 768 px` | Mobile (tournage terrain, consultation rapide) | Barre haute compacte + navigation inférieure/tiroir | 1 colonne empilée, pipeline en accordéon/liste filtrable par statut, zones tactiles ≥ `44×44 px` |
| `768 px – 1199 px` | Tablette | Barre latérale repliable ou compacte | Grille 2 colonnes pour KPIs et fiches invités, défilement horizontal fluide du Kanban |
| `≥ 1200 px` | Desktop (bureau studio) | Sidebar fixe (`248 px`) à gauche + zone de contenu fluide | Kanban 5 colonnes lisibles simultanément, vue maître-détail Invités (`40 % / 60 %`) |

### 3.2 Wireframes des 3 écrans clés

#### Écran 1 — Épisodes & Pipeline
```text
+-----------------------------------------------------------------------+
| [Sidebar] | Épisodes & Pipeline              [+ Nouvel épisode]       |
|           | [Filtre Émission v] [x Bloqués only]   [Kanban | Liste]   |
| - Épisodes|-----------------------------------------------------------|
| - Invités | [Idée (2)] [Inv. conf.(2)] [Enreg.(2)] [Monté(2)] [Pub.(3)]|
| - Pilote  | +--------+ +-------------+ +---------+ +--------+ +------+ |
|           | | EP #14 | | EP #12      | | EP #09  | | EP #07 | |EP #04| |
| [Rôle     | | Titre  | | [!] BLOQUÉ  | | Titre   | | Prêt   | |Live  | |
|  actif]   | | Invité | | Motif visible| | Date    | | diff.  | |      | |
|           | +--------+ +-------------+ +---------+ +--------+ +------+ |
+-----------------------------------------------------------------------+
  -> Clic carte = Tiroir latéral droit (Statut 5 étapes + Blocage + Notes)
```

#### Écran 2 — Invités (Maître-Détail)
```text
+-----------------------------------------------------------------------+
| [Sidebar] | Annuaire Invités                 [+ Nouvel invité]        |
|           | [Rechercher par nom, média, organisation...]              |
|           |---------------------------+-------------------------------|
|           | Liste (40 %)              | Fiche sélectionnée (60 %)     |
|           | > Claire Moreau (active)  | Claire Moreau — CNRS          |
|           |   Marc Delacroix          | Canal : Email | Tél : 06...   |
|           |   Sofia Benali            | Notes éditoriales...          |
|           |                           | Historique épisodes (N:N) :   |
|           |                           | - Voix de Loire #04 [Publié]  |
|           |                           | - Futurs Croisés #02 [Monté]  |
+-----------------------------------------------------------------------+
```

#### Écran 3 — Pilotage Direction
```text
+-----------------------------------------------------------------------+
| [Sidebar] | Pilotage Direction — Vue d'ensemble Onde Libre Studio     |
|           | [En cours: 6]  [À venir: 4]  [Publiés: 3]  [Bloqués: 2 !] |
|           |-----------------------------------------------------------|
|           | Répartition du pipeline (barre segmentée + légende texte) |
|           | Lancements Rentrée (3 nouveaux podcasts suivis)           |
|           |-----------------------------------------------------------|
|           | Campagnes Sponsors (Accès réservé Direction)              |
|           | | Annonceur | Campagne | Périmètre | Budget | Statut |    |
+-----------------------------------------------------------------------+
```

### 3.3 Application des principes de Gestalt & divulgation progressive

- **Proximité & Régions communes** : sur chaque carte épisode, le titre, l'émission et le numéro forment un bloc ; la date, les invités et le statut un second bloc ; le motif de blocage (`notes_blocage`) est isolé dans un encadré dédié immédiatement visible.
- **Similarité** : tous les badges de statut partagent la même géométrie pilule, un couple icône + libellé textuel et une palette cohérente (jamais la couleur seule).
- **Continuité** : les 5 colonnes du Kanban s'enchaînent de gauche à droite dans l'ordre chronologique exact du pipeline (`idee` → `publie`).
- **Divulgation progressive** : la grille principale reste respirante (60 % d'espace clair) ; l'édition détaillée du statut, du blocage ou de la création d'épisode s'ouvre dans un **tiroir latéral** ou une **modale** sans quitter la vue d'ensemble.
