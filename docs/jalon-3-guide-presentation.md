# Guide de Présentation — Jalon 3 (`C13`, `C9`) : Onde Libre Studio

> **Objectif du Jalon 3** : démontrer que l'application dispose d'une authentification complète par compte utilisateur (**Supabase Auth**), de **3 rôles distincts** (`production`, `diffusion`, `direction`) avec des droits différenciés dans l'interface ET verrouillés côté base par **Row Level Security (RLS)**, avec **preuve par test d'accès refusé**.

---

## 1. Checklist de conformité Jalon 3

- [x] **Authentification par compte & protection SSR** : `src/middleware.ts` rafraîchit le JWT Supabase et redirige tout visiteur non authentifié vers `/login`.
- [x] **Parcours mot de passe oublié / réinitialisation** : `/login` (mode réinitialisation avec message générique anti-énumération), `/auth/callback` et `/reset-password` (minimum 8 caractères).
- [x] **3 rôles actifs vérifiés en base** (`public.profiles` + `auth.users` confirmés) :
  - `direction` (Camille Vasseur / `Testeur1local`) : accès complet, campagnes sponsors et gestion des accès équipe (`TeamAccessPanel` gouverné par la politique `profiles_update_direction`).
  - `production` : gestion du pipeline éditorial et des fiches invités ; bloqué par RLS sur `campagnes_sponsors`.
  - `diffusion` : suivi des diffusions et passage `monte` → `publie` ; bloqué par RLS sur `campagnes_sponsors` et sur les coordonnées sensibles de `invites`.
- [x] **Preuve directe du blocage RLS (C13)** : `RlsCheckCard` sur `/pilotage` exécute des requêtes réelles vers PostgreSQL depuis la session connectée et affiche `0 ligne retournée — accès bloqué par RLS Supabase`.

---

## 2. Scénario de démonstration en direct (2 fenêtres)

1. **Fenêtre normale — Compte `direction`** :
   - Se connecter sur `/login`.
   - Montrer `/pilotage` : affichage complet des KPIs, des lancements de rentrée, des **Campagnes Sponsors** (`27 500 €`) et du panneau **Gestion des accès & rôles équipe** (montrant les 3 comptes `direction`, `production`, `diffusion` en `statut = actif`).
2. **Fenêtre de navigation privée — Compte `diffusion`** :
   - Se connecter avec le compte `diffusion`.
   - Ouvrir `/invites` : montrer que les coordonnées privées (`email`, `telephone`, `notes`) sont protégées par RLS (voir capture `E4-C13-test-RLS-profil-interdit-1.png`).
   - Ouvrir `/pilotage` : montrer le bandeau *« Campagnes Sponsors — Accès restreint (RLS) »*, puis cliquer sur **« Tester le blocage RLS en direct (C13) »** pour prouver en direct que PostgreSQL retourne `0 ligne retournée` sur `campagnes_sponsors` et `invites` (voir capture `E4-C13-test-RLS-profil-interdit-2-preuve.png`).

---

## 3. Preuves archivées dans `docs/preuves/`

- [E2-C13-politiques-rls.png](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/preuves/E2-C13-politiques-rls.png) — Politiques RLS actives sur les 10 tables dans Supabase.
- [E4-C13-test-RLS-profil-interdit-1.png](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/preuves/E4-C13-test-RLS-profil-interdit-1.png) — Session `diffusion` sur `/invites` (coordonnées bloquées par RLS).
- [E4-C13-test-RLS-profil-interdit-2-preuve.png](file:///c:/Users/jeanv/Desktop/Formation%20Cube/docs/preuves/E4-C13-test-RLS-profil-interdit-2-preuve.png) — Session `diffusion` sur `/pilotage` avec preuve live `0 ligne retournée` sur `campagnes_sponsors` et `invites`.
