# Design System — Onde Libre Studio (`DESIGN.md`)

> **Statut** : Référentiel visuel et ergonomique verrouillé avant la génération des écrans (méthode Chapitre 6 — TweakCN + Gemini / Google Antigravity).  
> **Cible** : Maquette interactive (`docs/maquettes/index.html`) puis application Next.js (`src/app/globals.css`).

---

## 1. Intention, Ton & Voix éditoriale

- **Direction artistique** : *« Studio audio indépendant premium »* — inspiré de l'univers éditorial radio/podcast (papier chaud, encre profonde, terracotta studio et cuivre feutré), chaleureux et lisible sur de longues sessions de production, loin des tableaux de bord froids ou saturés de néon.
- **Ton de l'interface** : direct, sobre, orienté action métier en français.
- **Voix & formats** :
  - Dates en format lisible français (`18 sept. 2026`, horodatage relatif si besoin), stockées en ISO 8601 UTC côté base.
  - Montants sponsors formatés en euros (`14 500 €`) avec chiffres tabulaires (`tabular-nums`).
  - **Zéro jargon technique dans l'interface** (jamais de mention *« HTTP 500 »*, *« RLS policy violation 42501 »* ou *« JSON payload »* face à l'utilisateur final).

---

## 2. Palette 60/30/10 & Design Tokens (TweakCN)

### 2.1 Répartition 60 / 30 / 10

| Rôle visuel | Proportion | Tokens & Valeurs | Usage |
|---|---|---|---|
| **Fond & respiration** | **60 %** | `--background: #FAF8F5`, `--card: #FFFFFF`, `--muted: #F2EFE9` | Fond général papier studio, cartes blanches épurées, colonnes Kanban neutres |
| **Structure & texte** | **30 %** | `--foreground: #1C1917`, `--muted-foreground: #57534E`, `--border: #E5E0D8` | Titres encre chaude (`16.5:1`), métadonnées (`7.1:1`), bordures fines |
| **Accentuation & CTA** | **10 %** | `--primary: #B8432E` (`#FFFFFF` dessus = `5.4:1`), `--primary-hover: #963423`, `--accent: #B45309` | Boutons d'action principaux, lien actif, focus clavier, indicateurs clés |

*Note Dark Mode (si activé ultérieurement)* : proscrire `#000000` et `#FFFFFF` purs (utiliser `#141210` / `#F5F2EC`).

### 2.2 Tokens CSS TweakCN (prêts pour `src/app/globals.css`)

Architecture à 3 niveaux : **Primitifs → Sémantiques (`:root`) → Composants**.

```css
:root {
  /* Niveau 1 — Primitifs Studio */
  --studio-paper-50: #FAF8F5;
  --studio-paper-100: #F2EFE9;
  --studio-paper-200: #E5E0D8;
  --studio-ink-900: #1C1917;
  --studio-ink-600: #57534E;
  --studio-terracotta-600: #B8432E;
  --studio-terracotta-700: #963423;
  --studio-amber-700: #B45309;

  /* Niveau 2 — Sémantiques TweakCN / shadcn */
  --background: var(--studio-paper-50);
  --foreground: var(--studio-ink-900);
  --card: #FFFFFF;
  --card-foreground: var(--studio-ink-900);
  --popover: #FFFFFF;
  --popover-foreground: var(--studio-ink-900);
  --primary: var(--studio-terracotta-600);
  --primary-foreground: #FFFFFF;
  --secondary: var(--studio-paper-100);
  --secondary-foreground: var(--studio-ink-900);
  --muted: var(--studio-paper-100);
  --muted-foreground: var(--studio-ink-600);
  --accent: #FEF3C7;
  --accent-foreground: #92400E;
  --destructive: #991B1B;
  --destructive-foreground: #FFFFFF;
  --border: var(--studio-paper-200);
  --input: #D6D0C6;
  --ring: var(--studio-terracotta-600);
  --radius: 0.625rem; /* 10px */

  /* Niveau 3 — Élévation chaude (ombres studio) */
  --shadow-sm: 0 1px 2px rgba(28, 25, 23, 0.05), 0 1px 3px rgba(28, 25, 23, 0.04);
  --shadow-md: 0 6px 18px rgba(28, 25, 23, 0.07), 0 2px 6px rgba(28, 25, 23, 0.04);
  --shadow-sheet: 0 -8px 32px rgba(28, 25, 23, 0.16);
}
```

---

## 3. Statuts du Pipeline & Repères de Blocage (WCAG AA)

**Règle absolue** : **jamais la couleur seule** pour transmettre un statut ou une alerte. Chaque statut associe systématiquement **une pastille colorée contrastée (≥ 4.5:1) + une icône dédiée + un libellé textuel explicite**.

| Valeur SQL (`episodes.statut`) | Libellé UI | Icône | Fond | Texte | Bordure | Contraste texte/fond |
|---|---|---|---|---|---|---|
| `idee` | **Idée** | Ampoule | `#F1F5F9` | `#334155` | `#CBD5E1` | `8.5:1` ✅ |
| `invite_confirme` | **Invité confirmé** | Utilisateur validé | `#EFF6FF` | `#1D4ED8` | `#BFDBFE` | `6.1:1` ✅ |
| `enregistre` | **Enregistré** | Microphone | `#FEF3C7` | `#92400E` | `#FDE68A` | `6.8:1` ✅ |
| `monte` | **Monté** | Ciseaux / Onde | `#F3E8FF` | `#6B21A8` | `#DDD6FE` | `8.2:1` ✅ |
| `publie` | **Publié** | Onde / Check | `#ECFDF5` | `#065F46` | `#A7F3D0` | `7.3:1` ✅ |
| *Blocage (`notes_blocage`)* | **Bloqué** | Triangle alerte | `#FEF2F2` | `#991B1B` | `#FECACA` | `6.9:1` ✅ |

---

## 4. Typographie (maximum 3 niveaux hiérarchiques)

- **Police Titres** : `Fraunces`, fallback `Georgia, serif` (caractère éditorial chaleureux).
- **Police Interface & Corps** : `Plus Jakarta Sans`, fallback `system-ui, -apple-system, sans-serif`.
- **Chiffres** : `font-variant-numeric: tabular-nums` sur les numéros d'épisodes, compteurs KPI et budgets sponsors.

| Niveau | Usage | Taille / Graisse / Interlignage |
|---|---|---|
| **Niveau 1 — Titre de page (`H1`)** | En-tête d'écran (`Épisodes & Pipeline`, `Annuaire Invités`, `Pilotage Direction`) | `28 px` (`1.75rem`) · `700` · `1.2` |
| **Niveau 2 — Titre de section (`H2`)** | Titres de blocs, tiroirs, modales, colonnes | `20 px` (`1.25rem`) · `600` · `1.3` |
| **Niveau 3 — Corps & Métadonnées** | Corps standard à **`16 px` (`1rem`)** · `400` · `1.5` (métadonnées/badges min `13 px`–`14 px`, jamais sous `12 px` ni en tout-majuscules) |

---

## 5. Espacements, Grille & Composants

- **Échelle d'espacement (base 8 px)** : `4 px` (micro), `8 px` (entre icône et texte), `12 px`, `16 px` (padding interne carte/champ), `24 px` (gouttière de grille), `32 px` (séparation de sections), `48 px` (marge macro).
- **Rayons de bordure (`border-radius`)** : `10 px` (cartes, panneaux), `8 px` (boutons, champs de formulaire), `9999px` (badges de statut).
- **Zones interactives** : minimum `40 × 40 px` sur desktop et **`48 × 48 px`** sur mobile/tablette pour tout bouton, onglet ou carte cliquable (largement au-dessus du seuil WCAG `24 × 24 px`).
- **Focus clavier** : `outline: 2px solid #B8432E; outline-offset: 2px;` visible sur tous les éléments interactifs (`:focus-visible`).
- **Finitions éditoriales premium (sans perte de lisibilité)** :
  - Ombres chaudes subtiles (`--shadow-sm`, `--shadow-md`) et filet latéral discret sur les cartes bloquées.
  - En-tête d'accueil Direction avec motif onde acoustique SVG décoratif (`aria-hidden="true"`).
  - Avatars monogrammes contrastés (`CM`, `MD`, `SB`, `TG`) sur les fiches invités.
  - **Stepper interactif 5 étapes** dans le tiroir épisode (boutons cliquables avec icône + libellé), plus lisible et tactile qu'une simple liste déroulante.
  - Respect strict de `@media (prefers-reduced-motion: reduce)` (désactivation des transitions et animations de chargement).

### 5.1 Ergonomie Mobile (`< 768 px`) & Tablette (`768–1199 px`)

- **Mobile (`< 768 px`)** :
  - **Navigation basse fixe** (`64 px` + `env(safe-area-inset-bottom)`) avec 3 onglets à hauteur ≥ `48 px` + en-tête sticky compact.
  - **Épisodes & Pipeline** : barre de pilules tactiles par statut (*Tous* + les 5 statuts avec compteurs) pour filtrer en 1 tap sans scroll vertical excessif.
  - **Invités** : navigation en **2 temps** (liste annuaire → clic sur un invité → fiche détaillée plein écran avec bouton `← Retour à l'annuaire`).
  - **Campagnes Sponsors** : bascule automatique du tableau en **cartes empilées** (zéro scroll horizontal forcé).
  - **Tiroir épisode → Bottom Sheet** : glisse depuis le bas (`border-radius: 20px 20px 0 0`, poignée visuelle, `max-height: 88vh`, barre d'actions collante en bas).
- **Tablette (`768–1199 px`)** :
  - Sidebar compacte (`216 px`), Kanban à défilement horizontal fluide (`scroll-snap-type: x proximity`, colonnes `268 px`), grille KPI `2×2`, vue Invités maître-détail `280 px / 1fr`.

### 5.2 Support progressif des smartphones pliants (Fold 6 / Pliants)

- **Justification métier** : en déplacement ou en régie studio, un smartphone pliant déplié permet d'afficher deux volets simultanément de part et d'autre de l'axe central sans masquer le contexte.
- **3 états gérés** :
  1. **Écran externe fermé (`≤ 374 px`, ex. Galaxy Z Fold 6 fermé à `344 px`)** : marges condensées (`12 px`), H1 réduit à `21 px`, KPIs lisibles sans coupure, zéro débordement horizontal, cibles tactiles ≥ `48 px`.
  2. **Écran interne déplié (`660–840 px`, ratio ~1:1, ex. Fold 6 / iPhone pliant)** : barre de navigation basse compacte + disposition **Dual-Pane** centrée de part et d'autre d'une gouttière centrale protégée (`24 px` minimum) :
     - *Épisodes* : liste cliquable à gauche + panneau détail et **stepper 5 étapes épinglé** à droite (aucun tiroir recouvrant l'écran).
     - *Invités* : annuaire à gauche + fiche complète à droite.
     - *Direction* : KPIs `2×2` et répartition pipeline à gauche + Campagnes Sponsors à droite.
  3. **Standard W3C Viewport Segments** : prise en charge de `@media (horizontal-viewport-segments: 2)` et `@media (vertical-viewport-segments: 2)` avec `env(viewport-segment-width 0 0)` et `env(viewport-segment-left 1 0)` afin qu'aucun bouton ni texte ne chevauche la charnière physique.

---

## 6. États obligatoires (Vide, Chargement, Erreur)

1. **État de chargement** : squelettes visuels animés doux (`#F2EFE9`) respectant la géométrie des cartes ou du tableau + attribut `aria-busy="true"`.
2. **État vide (0 résultat / 0 épisode)** : icône sobre, message clair (*« Aucun épisode ne correspond à ce filtre. »* ou *« Aucun invité enregistré pour le moment. »*) et bouton d'action direct si le rôle le permet (*« + Nouvel épisode »*).
3. **État d'erreur (réseau / permission)** : bandeau lisible (`#FEF2F2` / `#991B1B`) avec icône alerte, explication humaine sans jargon technique (*« Impossible de charger les données pour le moment. Vérifiez votre connexion et réessayez. »*) et bouton **Réessayer**.

---

## 7. Accessibilité WCAG AA & Contrôles de qualité

### 7.1 Les 5 contrôles WCAG AA obligatoires
1. **Contraste** : ≥ `4.5:1` (texte normal) et ≥ `3:1` (grand texte / bordures d'interface).
2. **Lisibilité** : corps à `16 px`, zoom navigateur à `200 %` sans chevauchement ni perte de contenu.
3. **Cibles tactiles** : ≥ `24 × 24 px` (cible projet `40 × 40 px`).
4. **Indépendance à la couleur** : 100 % des statuts et alertes doublés d'une icône et d'un texte.
5. **Clavier** : navigation complète via `Tab` / `Shift+Tab` / `Entrée` / `Échap` (fermeture du tiroir/modale), `aria-current="page"` sur le menu actif.

### 7.2 Grille de relecture (4 familles) & 3 angles morts contrôlés
- **4 familles vérifiées** : Organisation (proximité/alignement) → Couleurs (60/30/10) → Typographie (3 niveaux max) → Accessibilité (contraste + focus + icône/texte).
- **3 angles morts testés directement dans la maquette** :
  1. *Contenus réels longs* : titres d'épisodes de 90+ caractères tronqués proprement (`line-clamp-2`) sans casser la hauteur des colonnes Kanban.
  2. *Cas limites (0 ligne / beaucoup de lignes)* : état vide dédié + défilement propre des colonnes.
  3. *Pertinence métier* : blocages mis en avant dès le premier coup d'œil et cloisonnement explicite des rôles (`diffusion` vs `direction`).

### 7.3 À ne pas faire
- Ne **jamais** utiliser uniquement une pastille de couleur sans texte pour indiquer un statut.
- Ne **jamais** afficher de budgets sponsors ou d'e-mails/téléphones d'invités au rôle `diffusion` (même en lecture seule).
- Ne **jamais** empiler plus de 3 niveaux typographiques ou multiplier les couleurs d'accentuation concurrentes.
- Ne **jamais** exposer de message d'erreur brut PostgreSQL/HTTP à l'utilisateur final.
