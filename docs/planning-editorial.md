> **ARCHIVE, NE PAS SUIVRE** (marqué le 01/01/2027). Document dépassé, gardé pour l'historique. Référence : `docs/webmaster-playbook.md` et `docs/CONTEXTE.md`.

# Planning éditorial global — Tempo-Assurance

> Vue d'ensemble de **tous les flux de contenu** : cadence, rôle, et ce qu'on évite. Règle de fond : **qualité > quantité**, pas de page « pauvre » ni doorway (le site a déjà 26 pages « explorées non indexées » — n'en rajoutons pas).

## Vue synthétique

| Flux | Cadence | Type | Pilote |
|---|---|---|---|
| **Blog (articles)** | **1 / semaine (lundi)** | evergreen, conseil → temporaire | cron auto + calendrier |
| **Guides & comparatifs** | **souple, ~1-2 / mois** | evergreen, comparatif (format le + cité) | à la demande |
| **Actualités** | **événementiel** (quand il y a une vraie news) | daté, court | déclenché par un fait |
| **Pages villes** | ❌ **non** (par défaut) | doorway/thin pour un produit en ligne national | — |
| **Pages durée × véhicule** | ❌ pas de masse (matrice déjà couverte) | seulement combos à forte demande prouvée | Search Console |

---

## 1. Blog — cadence FIXE (le moteur SEO/GEO)
- **1 article/semaine, lundi** (cf. `blog-calendrier.md` : 12 sujets planifiés jusqu'au 14/09/2026).
- Evergreen, recherché, sourcé, illustré, avec pont vers l'assurance temporaire.
- C'est le flux prioritaire : il fait monter l'autorité et la longue traîne sans risque.

## 2. Guides & comparatifs — cadence SOUPLE
- Format **comparatif** (≈33 % des citations IA) ou guide pratique evergreen.
- **Publiés** : « temporaire vs annuelle », « temporaire vs conducteur secondaire ».
- **File d'attente** (~1-2/mois, intercalés entre les articles) :
  - Temporaire vs location courte durée
  - Temporaire vs prêt entre proches
  - « Quelle durée d'assurance temporaire choisir ? »
  - « Que couvre (et ne couvre pas) l'assurance temporaire ? »
  - Extension pays/frontière (Portugal, Suisse, Luxembourg) **avec contenu spécifique par pays**.

## 3. Actualités — ÉVÉNEMENTIEL (pas de calendrier)
- Publier **uniquement** quand il se passe quelque chose de réel. Court, daté.
- **Déclencheurs** : nouveau produit (carte grise, app ChatGPT en prod), changement de tarif, nouveau pays couvert, partenariat, étape réputation (fiche Google, paliers d'avis).
- **Idées immédiates** (news déjà vraies) :
  - « Tempo-Assurance lance la **carte grise en ligne** »
  - « Bientôt sur **ChatGPT** : préparez votre devis directement dans l'IA »
- ⚠️ Ne pas « remplir » les actualités pour faire du volume → ça crée du contenu faible.

## 4. Pages « assurance temporaire [ville] » — ❌ à ÉVITER en masse
- Le produit est **100 % en ligne et national** : une page par ville n'a **aucune spécificité locale réelle** → **doorway/thin** → risque de pénalité Google + aggravation de l'indexation.
- **Recommandation : ne pas les créer.** Mettre l'énergie sur le blog, les guides et l'autorité off-site.
- (Si un jour un vrai ancrage local existe — agence physique, conseiller local — alors quelques pages villes avec contenu réel deviendraient justifiées.)

## 5. Pages durée × véhicule — matrice DÉJÀ couverte
- Durées (1, 2, 3, 7, 15 j ; 1, 2, 3 mois) **et** véhicules (auto, utilitaire, camion, camping-car, bus, voiturette, quad, remorque, caravane, tracteur) ont déjà leurs pages dédiées.
- **Ne pas générer toutes les combinaisons** (ex. « assurance temporaire camion 7 jours ») = pages quasi identiques → thin + cannibalisation.
- **Exception** : créer une combinaison précise **seulement** si Search Console montre une vraie demande **et** qu'on a un contenu spécifique à dire.

---

## Priorités d'effort
1. 🔴 **Blog** (auto, hebdo) + **autorité off-site** (Google Business + avis) — le vrai levier.
2. 🟠 **Guides/comparatifs** (1-2/mois).
3. 🟢 **Actualités** (quand il y a une news).
4. ⛔ **Villes / matrice** : éviter (sauf demande prouvée + contenu réel).
