# Playbook webmaster — tempo-assurance.com

> Référentiel de travail pour toute intervention sur le site, et base de la routine quotidienne.
> Mis à jour le 26/09/2026.

## 1. Le principe qui prime sur tous les autres

**Mesurer avant de décider.** Sur ce site, trois hypothèses de bon sens ont été
invalidées par les données. Ne jamais repartir d'une intuition SEO générique.

| Hypothèse plausible | Ce que disent les données | Statut |
|---|---|---|
| « Les pages minces ne sont pas indexées » | Les **58 URLs sont indexées** (URL Inspection API, 25/09/2026) | FAUX |
| « Il faut étoffer les pages minces pour monter » | Pages < 350 mots : position 11,6. Pages ≥ 350 mots : 10,8. `belgique.html` = 264 mots, position 4,3 | FAUX |
| « Réécrire les meta descriptions va gagner des clics » | Inutile en position 12-18. Les CTR faibles en page 1 étaient un artefact des sitelinks de marque | FAUX |
| « Les autres domaines cannibalisent tempo » | Ils pèsent 2,8 % des impressions et perdent sur toutes les requêtes communes | FAUX |

**Le seul vrai problème du site est la POSITION, pas l'indexation ni le volume de contenu.**

## 2. État de référence (25/06 → 24/09/2026)

- Search Console : **161 891 impressions, 4 065 clics, CTR 2,51 %, position moyenne 12,5**
- GA4 : 11 140 sessions, 7 731 utilisateurs, 58,7 % de sessions engagées
- Marque saine : « tempo assurance » = 850 clics, position 1,2, CTR 46,8 %
- L'accueil porte le site : 59 077 impressions (36 %), 48 % des clics, mais position 13,5 sur les têtes de gondole

### Taux d'ouverture du tarificateur par page (proxy de conversion)
camping-car 78 % · plaque-ww 76 % · utilitaire 75 % · **auto 74 %** · véhicule importé 66 %
caravane 63 % · belgique 50 % · tunisie 47 % · frontière 42 % · **accueil 41 %** · tarifs 31 %

### Taxonomie des evenements (corrigee le 25/09/2026)

| Evenement | Declencheur | Ce qu'il mesure |
|---|---|---|
| `ouverture_tarificateur` | clic sur un `.cta-btn-modal` (assets/site.js) | une **intention** : le visiteur ouvre volontairement le tarificateur |
| `affichage_tarificateur` | chargement de `devis-ou-souscription.html` (script inline) | un **affichage** : le tunnel est montre d'emblee, sans action |

> Avant le 25/09/2026 les deux portaient le meme nom, ce qui gonflait la metrique
> d'intention (2 798 declenchements pour 2 800 vues sur la page devis). Les donnees
> anterieures a cette date sont donc a lire avec cette reserve : sur la page devis,
> `ouverture_tarificateur` valait pour une vue de page, pas pour un clic.


### Evenement cle GA4 (pose le 25/09/2026)

`ouverture_tarificateur` est desormais **marque comme evenement cle** dans GA4.
Trois consequences a connaitre avant de lire des chiffres :

1. **Ce n'est pas retroactif.** Le comptage demarre au 25/09/2026. Interroger l'API
   sur une periode anterieure renverra toujours `keyEvents = 0`. Ce n'est pas une panne.
2. **Le volume va CHUTER apres le deploiement de la separation des evenements**, parce que
   la page devis cesse de compter ses affichages. Ce n'est pas une regression de trafic,
   c'est le passage d'un comptage faux a un comptage juste.
3. **Compter environ 10 jours** avant d'avoir un volume par page exploitable.

Les trois evenements cles presents avant (`close_convert_lead`, `purchase`, `qualify_lead`)
sont des valeurs par defaut de GA4 que le site n'envoie jamais : ils expliquent le
`keyEvents = 0` initial. `purchase` resterait l'ideal, mais la vente se conclut dans
l'iframe JL Assure, donc hors de portee de la propriete sans action du partenaire.

## 2 ter. Rupture de mesure du 03/10/2026 : `ouverture_tarificateur` change de périmètre

**À rappeler dans tout rapport qui compare avant et après le 03/10.**

Jusqu'au 03/10, l'événement clé `ouverture_tarificateur` n'était envoyé que sur les pages
**qui contiennent la fenêtre de devis**. Sur **28 pages** sans cette fenêtre (articles de
blog, FAQ, pages carte grise, veille, contact, à propos…), le bouton est un simple lien vers
`devis-ou-souscription.html` et **aucun clic n'était compté**. Les deux articles qui
attirent le plus de trafic éditorial du site étaient dans ce cas.

Depuis le 03/10 (`site.js?v=15`), ces clics sont comptés, avec le paramètre **`mode`** :

| `mode` | Signification |
| --- | --- |
| `fenetre` | la fenêtre de devis s'ouvre sur place (comportement historique) |
| `lien` | le visiteur part vers la page devis (nouveau, `transport_type: beacon`) |

**Conséquence : l'événement clé va monter mécaniquement.** Ce n'est pas un gain de
conversion, c'est la fin d'un angle mort. Pour comparer à l'historique, filtrer sur
`mode = fenetre`. Pour savoir enfin quelles pages envoient au devis, regarder `mode = lien`
par `page_path`.

Sur la page devis elle-même, rien n'est envoyé au clic : le tarificateur y est déjà
affiché, et `affichage_tarificateur` le compte au chargement.

**Filtrer par l'API, depuis le 07/10/2026.** Les paramètres `mode`, `bouton` (sur
`ouverture_tarificateur`) et `zone` (sur `clic_telephone`) sont déclarés comme dimensions
personnalisées depuis le 06/10 : `customEvent:mode`, `customEvent:bouton`,
`customEvent:zone`. Ce n'est pas rétroactif : **à partir du 07/10, 0 % de `(not set)`**, on
filtre directement sur `customEvent:mode = fenetre`. Avant le 07/10 (et pour une partie du
06/10), il faut reconstituer le mode par page : les pages en mode `lien` sont celles qui
n'ont pas de fenêtre de devis.

`bouton` enregistre le texte du bouton **tel que le visiteur le voit**, donc traduit quand
son navigateur traduit la page (russe, arabe, portugais relevés le 07/10). Regrouper par
sens avant de comparer des libellés.

**Règle pour l'avenir** : la classe `cta-btn-modal` est réservée aux boutons qui mènent au
devis d'assurance. Un bouton « Faire ma carte grise » la portait sur l'article occasion ; avec
la nouvelle mesure, chacun de ses clics aurait compté comme une ouverture du tarificateur.
Corrigé. Pour tout autre bouton, utiliser `btn cta-btn`, qui a exactement le même rendu.

## 2 bis. Test en cours : titre et description de l'accueil

**Changé le 29/09/2026. Relever au 27/10, soit quatre semaines.** Sans ce point de
référence, on ne saura pas si le changement a servi.

| | Avant | Après |
| --- | --- | --- |
| `<title>` | Assurance temporaire en ligne \| Tempo Assurance | Assurance temporaire **immédiate** en ligne \| Tempo Assurance |
| longueur | 47 | 57 |
| description | 187 caractères, prix rejeté en fin de phrase | 160 caractères, « attestation immédiate » et « dès 50,75 € » avant la troncature |

**Pourquoi.** 3 748 impressions sur « assurance temporaire immédiate » et ses variantes,
en positions 9 à 17, et le mot n'était nulle part dans le titre. « assurance temporaire
immédiate en ligne » est une requête réelle à 1 390 impressions : le nouveau titre en est
la correspondance quasi exacte.

### État de référence, à comparer au 27/10

| Mesure (27/06 → 24/09) | Valeur |
| --- | --- |
| « assurance temporaire », 90 j | 4 848 impressions, 93 clics, CTR 1,9 %, position 12,7 |
| « assurance temporaire », 30 derniers jours | 2 889 impressions, 57 clics, CTR 1,97 %, position 10,6 |
| cluster « immédiate » | 3 748 impressions, positions 9 à 17 |
| cluster prix et « pas cher » | 2 862 impressions, 12 clics, **CTR 0,4 %** |
| accueil, toutes requêtes | 945 requêtes, 48 287 impressions |
| marque « tempo assurance » | 1 725 impressions, 777 clics, **CTR 45 %**, position 1,3 |

### Résultat du test (relevé du 29/10/2026)

Quatre semaines après le changement (29/09-26/10) contre les quatre précédentes (01-28/09), page d'accueil, Search Console :

| | 01-28/09 | 29/09-26/10 | Écart |
| --- | --- | --- | --- |
| clics / impressions (toutes requêtes) | 749 / 27 034 | 886 / 32 460 | +18 % / +20 % |
| CTR | 2,77 % | 2,73 % | stable |
| marque « tempo assurance » (CTR) | 48,2 % (216 / 448) | 44,0 % (311 / 707) | -4 points, **au-dessus du seuil de 40 %** |
| hors marque (CTR) | 1,33 % (280 / 20 978) | 1,15 % (307 / 26 696) | -0,18 point |
| position hors marque | 13,7 | 14,2 | -0,5 |
| cluster « immédiate » | 2 629 impr., 35 clics, pos. 12,1 | 4 378 impr., 47 clics, pos. 12,0 | impressions +67 %, clics +34 % |
| « assurance temporaire » | 3 033 impr., 62 clics, pos. 10,3 | 2 901 impr., 57 clics, pos. 9,0 | position meilleure, clics -8 % |

**Lecture.** Le titre fait gagner des impressions sur le cluster visé (+67 %) et des clics en valeur
absolue (+18 % sur l'accueil), mais le CTR hors marque baisse un peu (1,33 → 1,15 %) alors que la
position hors marque recule aussi (13,7 → 14,2) : le critère « à position égale » n'est pas rempli, et
l'impression de baisse peut venir de l'élargissement vers des requêtes plus lointaines. Marque au-dessus
de 40 %. **Décision : on garde le titre, pas de retour en arrière.** Les deux effets (titre et contenu
de l'accueil, changés le même jour) restent inséparables. Nouveau relevé comparable : **26/11**.

**Relevé du 26/11/2026** (27/10-23/11 contre 29/09-26/10, détail dans `docs/releves/2026-11-26.md`) :
accueil 1 291 clics contre 886 (+46 %), hors marque 678 clics contre 244, CTR 2,21 % contre 0,92 %,
position 9,3 contre 14,3 ; « assurance temporaire » position 3,4 contre 8,7 (163 clics contre 57) ;
marque exacte 45 % de CTR. Le reste du site recule sur la même période (position 13,5 → 15,6) : le gain
est propre à l'accueil. **Test clos, titre définitivement conservé.** Ne plus le retoucher sans raison
chiffrée : c'est la page qui porte le site.

### Quand revenir en arrière

- **Si le CTR de la marque passe sous 40 %** : le titre gêne la requête qui convertit le
  mieux du site. Revenir immédiatement.
- **Si le CTR hors marque de l'accueil baisse** sur quatre semaines pleines, à position
  égale : le titre est moins bon, revenir.
- Une position qui bouge dans les deux premières semaines ne prouve rien. Google met deux
  à six semaines à réévaluer une page, et le contenu de l'accueil a changé le même jour :
  **les deux effets ne seront pas séparables.** Le dire dans le rapport plutôt que
  d'attribuer le mouvement à l'un ou à l'autre.

**Attention au piège de mesure.** Filtrer les requêtes de marque sur la chaîne « tempo »
attrape aussi « assurance **tempo**raire » et gonfle la marque à 49 % des impressions. La
vraie requête de marque est « tempo assurance », 1 725 impressions.

## 3. Règles produit à ne jamais enfreindre

- Durées **selon le véhicule** : 1 à 90 jours au maximum (voir `tarifs.md`). Conducteur **21 ans minimum, 90 maximum**, permis depuis
  **2 ans et plus, sauf voiturette et buggy sans permis**.
  Les tarifs affichés valent pour **23 ans et plus** (légère surprime entre 21 et 22).
- Garanties réelles : **RC + défense et recours**. Assistance en option, **voiture et utilitaire uniquement**.
- **NON couverts** : vol, bris de glace, dommages au véhicule. **Il n'existe pas de formule tous risques.**
  Quand une requête demande « tous risques », répondre franchement et orienter vers un contrat annuel.
- Assureur **Accelerant Insurance Europe SA/NV** (assureur belge, contrôlé par la Banque nationale de Belgique,
  libre prestation de services en France) depuis octobre 2026 : JL Assure a quitté **HDI Global Specialty SE**
  (annoncé par le propriétaire le 15/10/2026). Les contrats souscrits avant gardent les documents HDI. Courtier
  **MCJ Courtage, ORIAS 26008651**.
- **Voiturette (voiture sans permis) : le contrat accepte un conducteur sans aucun permis** (confirmé par le
  propriétaire le 27/12/2026). La règle « permis depuis 2 ans » ne s'y applique donc pas. La loi exige le permis AM
  pour les personnes nées à partir du 01/01/1988. Permis B suspendu ou annulé : accepté aussi (confirmé le
  27/12/2026), à condition que le juge n'ait pas interdit les véhicules sans permis. Toujours dire cette condition.
- **Ne jamais citer de critère d'antécédents chiffré** (nombre d'accidents, sinistres, condamnations) sans
  accord du propriétaire : les conditions générales Accelerant sont lues (26/12), ceux du site venaient de HDI et ont été retirés.
- Interdits absolus : moto, « camion < 3,5 t », annoncer 23 ans comme minimum, prix 90 j à 290,16 €.
- **Aucun prix inventé.** Source unique de vérité : `tarifs.md` (8 grilles par catégorie).
  Attention : la voiturette démarre à 10 jours, les poids lourds s'arrêtent à 15 jours, **le camping-car de
  plus de 3,5 t (CAM-Fou) aussi** (confirmé par le propriétaire le 16/12/2026).
- **La carte verte n'existe plus.** Supprimée en France le **1er avril 2024**
  (décret n° 2023-1152 du 8 décembre 2023). La preuve d'assurance passe par le
  **Fichier des Véhicules Assurés (FVA)**, interrogé sur la plaque, et l'assureur remet un
  **mémo véhicule assuré**. Dire « attestation d'assurance », jamais « carte verte ».
  Argument utile et vrai : un véhicule assuré depuis **moins de 72 heures** peut ne pas encore
  figurer au FVA, donc l'attestation téléchargée reste à conserver. C'est précisément le cas
  d'un contrat d'un jour.
  **Seule exception** : les pays hors reconnaissance automatique (Maroc, Tunisie, Turquie,
  Ukraine, Albanie, Azerbaïdjan, Moldavie, Macédoine du Nord). Là le document existe toujours et
  s'appelle **carte internationale d'assurance** ; on peut ajouter « dite carte verte » une fois
  par page, parce que c'est le mot que les visiteurs cherchent. Le contrôle `verif-qualite.mjs`
  bloque toute autre page qui la mentionne (liste blanche `CV_AUTORISEES`).

- **Carte grise barrée et export** (ajouté le 02/01/2027) : on ne peut pas circuler à l'étranger avec une carte grise
  barrée. Un véhicule acheté en France pour l'export part sous certificat provisoire WW, valable selon l'accord du pays
  traversé (service-public, fiche F116). Ne jamais laisser entendre que l'assurance temporaire suffit pour passer la
  frontière avec une carte grise barrée.

## 4. Règles de rédaction

- Apostrophes **droites** (`'`), jamais typographiques.
- **Jamais de tiret cadratin** en prose française (tell d'écriture IA). Virgules ou parenthèses.
- Ton courtier : factuel, sourcé, concret. Pas de « n'hésitez pas », « il est important de », superlatifs creux.
- Toute affirmation juridique ou chiffrée doit porter un lien vers une source fiable
  (service-public, Legifrance, France Assureurs, sécurité routière).
- Liens externes systématiquement en `target="_blank" rel="noopener"`.

## 5. Contraintes techniques

- Site statique, pas de build. Chaque page embarque d'énormes blocs `<style>` inlinés sur une seule ligne :
  **ne jamais les modifier ni les reformater**. Idem header, nav, footer, modale, sticky CTA.
- Tout changement de `assets/site.js` impose de **bumper le cache-buster** `site.js?v=N` sur les 58 pages,
  sinon les visiteurs de retour gardent l'ancien JS (incident déjà survenu : menu mobile mort).
- Classes réutilisables : `.tldr .callout .tableau .table-scroll .steps .cards .card .faq-q .btn .cta-btn-modal .breadcrumb .muted .maillage`
- **Ne jamais toucher aux blocs CTA et estimateur** : ce sont eux qui convertissent.

## 5 bis. Acces aux donnees Google (Search Console et GA4)

**L'acces est automatique.** Le proxy de l'environnement signe les appels grace a un
identifiant d'API stocke dans son coffre : aucun jeton a fabriquer, aucune cle a lire.
Un `curl` sans en-tete d'authentification suffit.

```bash
curl -s https://www.googleapis.com/webmasters/v3/sites

curl -s -X POST -H "Content-Type: application/json" \
  "https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Atempo-assurance.com/searchAnalytics/query" \
  -d '{"startDate":"2026-09-01","endDate":"2026-09-23","dimensions":["query"],"rowLimit":25}'

 curl -s -X POST -H "Content-Type: application/json" \
  "https://analyticsdata.googleapis.com/v1beta/properties/540804517:runReport" \
  -d '{"dateRanges":[{"startDate":"2026-09-01","endDate":"2026-09-23"}],"metrics":[{"name":"sessions"}]}'
```

Propriete Search Console : `sc-domain:tempo-assurance.com`. Propriete GA4 : `540804517`.

En cas d'echec, le code HTTP suffit au diagnostic : voir `docs/acces-donnees-google.md`.

## 5 bis 2. Le balisage FAQPage ne produit plus rien dans Google

**21 pages sur 61 portent un balisage `FAQPage`. Il ne sert plus au référencement Google.**
Le résultat enrichi FAQ a été restreint aux sites gouvernementaux et de santé en août 2023,
puis **retiré complètement le 7 mai 2026**. Google a supprimé la fonctionnalité de Search,
le rapport dans la Search Console, et le support dans l'outil de test.

Conséquences concrètes :

- **Ne jamais présenter un ajout de `FAQPage` comme un gain SEO.** Ce serait vendre un
  résultat qui n'existe plus.
- **Ne pas le retirer pour autant.** Un balisage non supporté est ignoré, pas pénalisé, et il
  reste lu par Bing, par les assistants et par les IA qui parcourent le site. Vu que le site
  entretient un `llms.txt` et une application ChatGPT, c'est un canal qui compte ici.
- Une FAQ **visible en clair dans la page** garde toute sa valeur : c'est du contenu qui
  répond à une requête, indépendamment de tout balisage.

## 5 ter. Microsoft Clarity : les frictions que GA4 ne voit pas

GA4 dit combien de gens passent et où. Clarity dit **où ça coince**. Ce sont les seules
métriques du site qui pointent un défaut réparable :

| Signal | Ce que ça veut dire |
| --- | --- |
| **Rage clicks** | quelqu'un clique frénétiquement sur un élément qui ne répond pas |
| **Dead clicks** | un clic sur ce qui ressemble à un bouton et n'en est pas un |
| **Erreurs JS** | du code qui casse chez de vrais visiteurs, pas en test |
| **Quickbacks** | arrivée puis retour immédiat : la page a menti sur son contenu |
| **Excessive scroll** | l'information cherchée est trop bas, ou introuvable |
| Scroll moyen, temps actif | l'engagement réel, par page |

```bash
node scripts/clarity.mjs            # relevé du jour, enregistré et résumé
node scripts/clarity.mjs --relire   # relire le dernier instantané sans appeler l'API
node scripts/clarity.mjs --brut     # réponse brute, pour la mise au point
```

Le jeton est dans `CLARITY_API_TOKEN`. **Une session démarrée avant l'ajout de la variable
ne la verra jamais** : il faut une session neuve.

### Pourquoi l'instantané quotidien n'est pas optionnel

L'API ne donne que les **1 à 3 derniers jours** et plafonne à **10 requêtes par jour**.
Clarity ne conserve aucun historique exploitable. Le script enregistre donc la réponse
brute dans `donnees/clarity/AAAA-MM-JJ.json`, un fichier par jour.

**C'est le seul historique dont on disposera jamais.** Une journée non relevée est perdue
définitivement. Sans cette série, on ne saura pas si une friction est apparue hier ou
traîne depuis six semaines, et on ne pourra pas dire si une correction a servi à quelque
chose.

Le script consomme **2 requêtes sur 10**. Le quota est **par projet et par jour, pas par
session** : deux sessions qui relancent le script le même jour le vident à quatre. Le
script s'en protège — si l'instantané du jour existe, il le relit au lieu d'appeler l'API,
et il faut `--force` pour passer outre.

**Ne jamais supprimer un instantané pour « refaire proprement ».** Le 26/09, le quota a été
épuisé en re-testant, juste après avoir supprimé le fichier du jour : la journée est perdue
définitivement. En cas de journée manquante, le lendemain, `numOfDays=2` ou `3` permet de la
rattraper.

### L'evenement `clic_sans_effet`

Clarity compte les dead clicks mais **n'expose pas quel element les reçoit** : la
dimension heatmap n'est pas dans l'API. Un écouteur posé sur `devis-ou-souscription.html`,
`index.html` et `faq-assurance-temporaire.html` complète le relevé : à chaque clic dans
`<main>` sur un élément non interactif, il envoie à GA4 et à Clarity le **chemin CSS** de
la cible, en trois niveaux.

Il n'envoie **aucun texte, aucun contenu saisi, rien de personnel** : balise et première
classe, 90 caractères au plus. Plafonné à 5 par chargement de page.

Lecture : `element` dans GA4 (événement `clic_sans_effet`), ou le tag personnalisé
`clic_sans_effet` dans les filtres Clarity.

**Pourquoi cet écouteur existe** : une enquête menée le 27/09 par une session dédiée a
produit quatre coupables présumés, dont **un élément qui n'existe pas dans le DOM**, avec
des dimensions au pixel près, et un autre **masqué sur mobile** alors que le mobile fait
66 % des sessions. Sans mesure directe, on ne fait que supposer avec assurance.

### Quand c'est une alerte

- **Rage clicks non nuls** sur une page de conversion (accueil, devis, tarifs) : à traiter
  le jour même, c'est un visiteur qui essaie d'acheter et n'y arrive pas.
- **Erreurs JS au-dessus de 1 % des sessions** : chercher la page et le navigateur.
- **Dead clicks au-dessus de 10 %** : en général un texte qui ressemble à un lien, ou
  l'inverse. Gênant, rarement urgent.
- Un ordre de grandeur relevé le 26/09 pour comparaison : **414 sessions sur 24 h dont 38
  bots, scroll moyen 59,8 %, dead clicks 8,2 %, erreurs JS 0,24 %, rage clicks 0.**

### Ce que Clarity ne dit pas

Les chiffres sont **agrégés et anonymes**, sans identité ni parcours individuel. Un pic de
dead clicks désigne une page, jamais une personne. Et comme pour tout le reste : un signal
n'est pas une cause. Une page à fort taux de rebond peut simplement avoir répondu à la
question du visiteur.

## 6. Contrôles obligatoires avant tout commit

```bash
# tous les JSON-LD parsent
node -e "const fs=require('fs');fs.readdirSync('.').filter(f=>f.endsWith('.html')).forEach(f=>{const h=fs.readFileSync(f,'utf8');[...h.matchAll(/<script type=\"application\/ld\+json\">([\s\S]*?)<\/script>/g)].forEach(m=>{try{JSON.parse(m[1])}catch(e){console.log('ERREUR',f,e.message)}})})"
# apostrophes typographiques et tirets cadratins en prose
grep -l "’" *.html ; grep -o "<p[^>]*>[^<]*—" *.html
```
En pratique, un seul appel couvre tout : `node scripts/verif-qualite.mjs` (même contrôle que la CI).

Et une fois par jour, avant de choisir le chantier :

```bash
node scripts/surveillance.mjs   # disponibilité, écart de déploiement, SSL
node scripts/clarity.mjs        # frictions réelles, et instantané du jour
```
Plus : rendu sans erreur JS, balises équilibrées, questions FAQ présentes en texte visible.

**Scripts intégrés aux pages (depuis le 27/10/2026)** : `verif-qualite.mjs` compile chaque `<script>` des
pages et chaque fichier de `assets/`. Une apostrophe non échappée dans une chaîne JS (`'d'assurance'`)
casse toute la fonction de la page sans aucun signe visible côté HTML : c'est ce qui a rendu le
diagnostic inutilisable du 26/09 au 27/10. Toute modification de texte en masse (remplacement d'une
expression sur tout le site) passe désormais par ce contrôle, et toute page interactive (diagnostic,
estimateurs, tarificateur) est testée en cliquant jusqu'au résultat avant le commit.

## 7. Cadence éditoriale

- **Dimanche** : veille auto (`veille-auto.html`), édition n+1, archivage de la précédente
  en `veille-auto-AAAA-MM-JJ.html` avec bandeau « édition archivée ». Voir `blog-calendrier.md`.
  Dans l'archive, remplacer aussi le titre (« Veille auto n°15 (13 décembre 2026) : départs de Noël »), `og:title`,
  `og:url`, l'adresse canonique et `mainEntityOfPage` par ceux de l'archive (contrôlé par `verif-qualite.mjs`).
- **Lundi** : brève d'actualité dans `actualites.html`.
- Enregistrer toute nouvelle page dans `blog.html`, `sitemap.xml` et `llms.txt`.

### Sources de veille

```bash
node scripts/veille-sources.mjs            # nouveautes depuis le dernier passage
node scripts/veille-sources.mjs --tout     # tout le fonds, sans filtre de nouveaute
node scripts/veille-sources.mjs --jours 20 # elargir la fenetre
```

Trois flux institutionnels, retenus **après test** sur quatorze candidats : Sécurité
routière, Bercy (`/rss/toutesactualites`), France Assureurs. Les sites de presse auto,
Légifrance, l'Intérieur et l'ACPR renvoient 403 aux robots, et plusieurs flux annoncés
n'existent plus.

**Un HTTP 200 ne suffit pas à valider une source** : `economie.gouv.fr/rss` répond 200
sur une page qui *liste* des flux sans en être un. Vérifier qu'elle renvoie des entrées
avant de l'ajouter.

**Ce que ça vaut, honnêtement : 3 entrées pertinentes sur 20 jours.** Ces flux sont un
filet de sécurité, pas une source d'inspiration. Ils garantissent qu'une annonce
institutionnelle ne passe pas à travers, mais **la recherche web reste l'outil principal
de la veille du dimanche**. Ne pas construire une édition uniquement à partir d'eux.

Le filtre travaille sur **deux axes** : un sujet doit toucher l'automobile ET l'assurance,
ou porter un terme intrinsèquement automobile. Une première version, qui donnait le
maximum à tout titre contenant « assurance », faisait remonter le photovoltaïque, le
ramonage et l'assurance-vie en tête d'une veille auto. Un mot-clé seul ne veut rien dire.

Les entrées déjà vues sont mémorisées dans `donnees/veille/vus.json` : c'est ce qui évite
de publier deux fois le même sujet à deux semaines d'intervalle.

### Pourquoi pas X (Twitter)

Question tranchée le 27/09/2026. **L'API X n'a plus de palier gratuit depuis février 2026**,
et les paliers Basic (200 $/mois) et Pro (5 000 $/mois) ont été dépréciés : un nouveau
compte n'a accès qu'au pay-per-use, à **0,005 $ par post lu**. Une veille quotidienne de
150 posts coûterait environ 23 $ par mois.

Écarté pour l'actualité : l'actualité de l'assurance auto française sort des institutions
qui la produisent, pas de leur écho sur les réseaux, et la veille est hebdomadaire — une
avance de quelques heures ne vaut rien.

**Reste ouvert pour la réputation**, qui est un autre besoin : X est le seul endroit où
voir ce qu'on dit de la marque et ce qu'annoncent les concurrents. `api.x.com` est
joignable depuis l'environnement (401 sans clé, donc pas bloqué par la politique réseau).
Si cela se fait un jour : le pay-per-use n'a pas de plafond naturel, un script qui boucle
coûte de l'argent réel, donc plafond dur écrit dans le code.

## 8. Git

Branche de travail `claude/upbeat-cerf-yjyYC`, PR vers `main`, déploiement par le propriétaire, **toujours avec le
compte du site, jamais en root** (cause de la panne PHP du 04/11) :
`su -s /bin/bash tempoass -c 'cd /home/tempoass/public_html && git pull origin main'`
Quand la PR est mergée, repartir de `origin/main` (ne jamais empiler sur de l'historique déjà mergé).

### Vérifier l'état de la PR AVANT chaque push

Une branche n'est pas une PR. Quand le propriétaire merge, GitHub **ferme la PR au commit
fusionné** : tout ce qui est poussé ensuite reste sur la branche et **n'est porté par
aucune PR**. Le push réussit, la branche avance, et le travail n'arrive jamais en ligne.
C'est arrivé le 26/09 : cinq commits sont restés orphelins derrière une PR déjà mergée,
et ils ont été annoncés au propriétaire comme faisant partie de cette PR.

Avant tout commit, et de nouveau avant d'annoncer un livrable :

```bash
git fetch origin
# commits de la branche qui ne sont pas dans main
git log --oneline origin/main..origin/claude/upbeat-cerf-yjyYC
```

- **Aucun commit** : la branche est à jour, repartir de `origin/main`.
- **Des commits, et une PR ouverte qui les contient** : continuer dessus.
- **Des commits, et aucune PR ouverte** (ou une PR mergée à un commit antérieur) :
  les rebaser sur `origin/main` (`git rebase origin/main`), pousser en
  `--force-with-lease`, et **ouvrir une nouvelle PR**. Ne jamais rouvrir ni réutiliser une
  PR mergée.

Ne jamais annoncer un numéro de PR sans avoir relu son état et la liste de ses commits.
Une PR mergée à un commit antérieur affiche encore le bon titre et le bon lien : rien ne
signale l'erreur, sauf la vérification.

## 9. Chantiers ouverts

Liste **ordonnée**. Prendre le premier chantier non fait, en entier, et rien d'autre.
Chaque entrée tient dans une session : si ce n'est pas le cas, elle est mal découpée, la
redécouper et le dire dans le rapport.

**Chantier en attente : passer au suivant.** Si le premier chantier non fait attend des
données (une date de relevé est fixée, comme la fin du test des dead clicks le 12/10) ou une
réponse du propriétaire, faire le relevé du jour, puis passer au chantier suivant et y livrer
du code. Un relevé ne compte pas comme le livrable du jour. Règle posée le 10/10/2026 après
trois sessions (08, 09 et 10/10) qui n'ont fait qu'ajouter des relevés.

**Où écrire le relevé du jour (depuis le 09/11/2026) : dans un fichier à part,
`docs/releves/AAAA-MM-JJ.md` (un fichier neuf par jour), jamais dans ce playbook.** Le relevé
(GA4, Search Console, surveillance) et la ligne « Chantier livré à la place » y vont tous les deux.
Raison : quand la PR de la veille n'est pas encore fusionnée, deux branches qui ajoutent des
lignes au même endroit d'un même fichier entrent en conflit, même sans rien remplacer. C'est
arrivé presque chaque jour entre le 21/10 et le 08/11 (PR #148, #149, #156, #169, #172). Un
fichier par jour ne peut pas entrer en conflit. Les relevés jusqu'au 08/11 restent ci-dessous
pour l'historique ; ne plus en ajouter ici. Modèle et règles : `docs/releves/README.md`.

0. ~~**Wakam interdit de souscription**~~ **Livré le 03/10/2026** : article
   `blog-contrat-auto-non-renouvele.html`, enregistré dans `blog.html`, `sitemap.xml` et
   `llms.txt`.

   Le 25/09/2026, l'ACPR a interdit à Wakam de souscrire et de **renouveler** des contrats,
   faute de solvabilité (66 % du capital requis, SFCR 2025 de Wakam). Ses assurés ne seront
   pas reconduits à l'échéance. La mesure accompagne une **procédure contradictoire pouvant
   aller jusqu'au retrait d'agrément** ; dans ce cas les contrats cessent de plein droit
   40 jours après publication au JO (art. L326-12). Ne jamais écrire « valable jusqu'à
   l'échéance » sans cette réserve. « Adossement » n'est confirmé par aucune source de
   premier rang : Wakam parle de « renforcement de ses fonds propres et ouverture du capital ».

   **Antécédents : le formulaire ne demande rien, les conditions générales si.** Le
   formulaire (`preparer_session_souscription`) ne pose aucune question sur le bonus-malus,
   les résiliations, la sinistralité ni l'alcoolémie. Mais les CG HDI (définitions
   « conducteur principal » et « conducteur occasionnel ») fixent des critères : 23 ans
   pour le conducteur occasionnel, **pas plus de 3 accidents responsables matériels, aucun
   sinistre corporel responsable, aucune condamnation alcool ou stupéfiants**, avec nullité
   du contrat si l'assuré cache des faits qui ne correspondent pas à ces critères. La
   correction du propriétaire (« ça n'empêche pas la temporaire ») vaut donc pour un
   résilié pour non-paiement, pas pour un malussé lourd. Ne jamais écrire que la temporaire
   est ouverte « quel que soit votre passé ». *(Consigne annulée le 15/10/2026 : ces critères venaient de HDI.)* Écrire « ne demande pas de relevé
   d'information » et rappeler les critères. À faire confirmer par JL Assure (portée exacte
   pour le conducteur principal, période de référence des 3 accidents). Corrigé dans
   l'article le 03/10 après vérification par un agent.

   **Solly Azar n'est pas nommé dans l'article.** Le lien « Solly Azar → Wakam » ne vient que
   d'une source secondaire ; la page auto de Solly Azar ne nomme pas son assureur. L'article
   s'en tient à Wakam, dont la situation repose sur une décision publique, et explique au
   lecteur comment vérifier son propre assureur. Ne pas ajouter de nom de courtier sans
   source de premier rang.

   **À suivre dans le relevé du matin** : « wakam », « non renouvelé », « contrat non
   reconduit ». Au 02/10, zéro impression. La mesure est provisoire : si l'ACPR la lève,
   mettre l'article à jour plutôt que de le laisser affirmer une interdiction terminée.
   **09/10** : une seule requête contenant « wakam » (« wakam news », 2 impressions, position 4,5, 1 clic) du 03 au 06/10.

1. **Dead clicks sur la page devis.** Relevé du 26/09 : 29 dead clicks, contre 13 sur
   l'accueil qui a pourtant deux fois plus de sessions. L'hypothèse la plus courante, un texte
   qui ressemble à un lien, a été **écartée** : aucun faux cliquable sur la page, vérifié au
   navigateur en 390 px et 1280 px. Reprendre avec le tableau par page, qui affiche désormais
   le pourcentage de sessions touchées et non le nombre de clics. Pistes restantes : la zone
   autour de l'iframe du tarificateur, les puces `.quote-trust`, le bandeau `.quote-head`.
   **Relevé du 29/09** : 27 % des sessions de la page (50 clics sur 59 sessions), contre 14 % sur
   l'accueil. L'API Clarity ne donne pas l'élément cliqué : impossible de trancher par les chiffres.
   Hypothèse la plus probable : clics dans l'iframe cross-origin du tarificateur (jlassure.com), que
   Clarity ne peut pas suivre, ou clics sur l'iframe `loading="lazy"` avant son affichage. À tester
   **sur décision du propriétaire** (le bloc tarificateur est protégé) : retirer `loading="lazy"` de
   l'iframe de `devis-ou-souscription.html`, puis comparer le % de dead clicks sur 3 jours.
   Ne pas conclure à un défaut UX tant que ce test n'est pas fait.
   **Test lancé le 05/10/2026** (feu vert du propriétaire) : `loading="lazy"` retiré de l'iframe. Référence avant test :
   18 % à 21 % des sessions de la page touchées (Clarity 01/10 et 05/10). Comparer le % de dead clicks du 09/10 au 12/10.
   **Relevé du 08/10** (avant la fenêtre de comparaison) : 34 % des sessions de la page devis (57 clics sur 90 sessions), en hausse par rapport au 21 % du 05/10 ; le trafic a presque doublé ce jour-là (575 sessions Clarity contre 306), donc rien à conclure avant le 12/10.
   **Relevé du 01/10** : l'écouteur `clic_sans_effet` a remonté 117 événements depuis le 27/09, dont
   **86 sur la page devis** et 30 sur l'accueil. Mais le paramètre `element` n'est **pas déclaré comme
   dimension personnalisée dans GA4** (l'API répond « customEvent:element is not a valid dimension ») : on
   voit où ça clique morts, pas sur quoi. **Action propriétaire, 2 minutes** : GA4 > Admin > Définitions
   personnalisées > Créer une dimension personnalisée, portée « Événement », paramètre `element` (et
   `page_path`). Non rétroactif : le comptage par élément démarre à la déclaration.
   Clarity du 01/10 : dead clicks 21 % des sessions de la page devis (21 clics sur 70), 3 % sur l'accueil.
   **Relevé du 09/10 (jour 1 du test)** : dead clicks de la page devis à **47 % des sessions (60 clics sur 62)**, contre
   18-21 % avant le retrait de `loading="lazy"`. L'accueil est à 4 %, le site entier à 11,8 % (6,5 % le 05/10). Le retrait du
   lazy n'a donc **pas** fait baisser le chiffre, il a plutôt monté : l'hypothèse « clic avant affichage de l'iframe » est
   affaiblie. Une seule journée, échantillon de 62 sessions : ne pas conclure avant le 12/10. Autre effet à noter :
   `affichage_tarificateur` GA4 passe de 98 (01/10) à 62 (08/10) alors que `ouverture_tarificateur` monte de 81 à 121.
   **Correction du 10/10** : ce n'est pas un effet du test. `affichage_tarificateur` suit exactement les vues de la page
   devis (98 vues le 01/10, 62 le 08/10, 102 le 09/10) : il y a simplement eu moins de visites ce jour-là. L'événement
   fonctionne et reste comparable.
   **Relevé du 10/10 (jour 2 du test)** : dead clicks de la page devis à **27 % des sessions (40 clics sur 88)**, contre 47 % le
   09/10 et 34 % le 08/10 : le chiffre est redescendu, mais reste au-dessus des 18-21 % d'avant le test. Site entier 9,5 % (11,8 % le
   09/10). L'accueil a 13 rage clicks (1 % des sessions, 140 sessions), non nul alors que le seuil d'alerte du §5 ter vise tout rage click sur une page de conversion : à surveiller, une
   journée ne suffit pas. Trois jours très variables (34, 47, 27 %) sur 60 à 90 sessions : **le bruit est du même ordre que l'effet**,
   conclure le 12/10 sur la moyenne des quatre jours et non sur la dernière valeur.
   Search Console 04-06/10 (3 jours, données arrêtées au 06/10) : 135 clics, 8 487 impressions, CTR 1,6 %, position 12,4. Contre
   27-30/09 (4 jours) : 220 clics, 9 596 impressions, CTR 2,3 %, position 11,8. Par jour : 45 clics contre 55 (-18 %), mais le 04/10
   est un dimanche. Marque « tempo assurance » 04-06/10 : CTR 49 % (25 clics sur 51), contre 61 % (30 sur 49) sur 27-29/09 ; au-dessus
   du seuil de 40 % du test de titre, mais en baisse sur de très petits volumes.
   **Relevé du 12/10 (fin du test)** : fenêtre 09-12/10 non mesurable ce matin (Clarity du 12/10 incomplet) : conclure à la prochaine session sur les quatre jours 09-12/10. GA4 11/10 : 189 sessions contre 118 le 04/10 (+60 %, dimanche contre dimanche), 111 événements clés contre 85. Search Console 07-09/10 : 218 clics, 8 767 impressions, position 12,0 (30/09-02/10 : 205 clics, 8 471 impressions, position 11,8).
   **Relevé du 13/10** : GA4 12/10 (lundi) 100 sessions contre 158 le 05/10 (-37 %), 57 événements clés contre 74 ; cause non établie (Search Console s'arrête au 10/10). Clarity 13/10 : page devis 32 % de dead clicks (27 clics sur 53 sessions), toujours au-dessus des 18-21 % d'avant test. Fenêtre 09-12/10 toujours non concluable (pas d'instantané 11 et 12/10).
   **Chantier livré à la place le 13/10** : `assurance-temporaire-camion.html`, requête « assurance temporaire poids lourd » (227 impressions, position 6,7, 1 clic, 13/09-10/10) absente du titre et de la description : ajout de « poids lourd » (plus de 3,5 t) dans le titre, la description et l'intro. À mesurer à partir du 20/10.
   **Relevé du 14/10** : GA4 13/10 184 sessions contre 173 le 06/10 (+6 %), 111 événements clés contre 118. Clarity 14/10 : page devis 26 % de dead clicks (29 sur 58 sessions), site entier 7,5 %, 0 rage click. Fenêtre 09-12/10 toujours sans instantané complet.
   **Chantier livré à la place le 14/10** : `assurance-temporaire-1-jour.html`, requête « assurance a la journée » (147 impressions, position 12,5, 1 clic, 14/09-11/10) absente de la page : « à la journée » ajouté au titre, à la description et au résumé. À mesurer à partir du 21/10.
   **Relevé du 15/10** : GA4 14/10 210 sessions contre 219 le 07/10 (-4 %), 119 événements clés contre 133. Search Console 08-12/10 : 297 clics, 14 610 impressions, position 12,5. Fenêtre dead clicks 09-12/10 toujours sans instantané complet.
   **Chantier livré à la place le 15/10** : `assurance-temporaire-voiturette.html`, requête « assurance temporaire voiture sans permis » (302 impressions, position 9,2, 5 clics, 15/07-12/10) absente du titre : « voiture sans permis » ajouté au titre, à la description et au résumé, avec le prix dès 102,37 € (tarifs.md, 10 jours). À mesurer à partir du 22/10.
   **Relevé du 16/10** : GA4 15/10 193 sessions et 113 événements clés, contre 193 et 121 le 08/10. Surveillance sans alerte. Fenêtre dead clicks 09-12/10 toujours sans instantané complet.
   **Chantier livré à la place le 16/10** : `assurance-temporaire-1-mois.html`, requêtes « assurance temporaire 1 mois » (131 impressions, position 15,0) et « assurance auto 1 mois » (146, position 16,9), 16/09-13/10 : l'expression exacte « assurance temporaire 1 mois » n'était pas dans le titre. Titre, description et résumé réécrits. À mesurer à partir du 23/10.
   **Relevé du 17/10** : GA4 16/10 182 sessions et 124 événements clés, contre 235 et 170 le 09/10 (-23 %, cause non établie). Surveillance : 1 page sur 25 en retard de déploiement (`assurance-temporaire-1-mois.html`, le correctif du 16/10).
   **Chantier livré à la place le 17/10** : `assurance-temporaire-7-jours.html`, requête « assurance temporaire 7 jours » (84 impressions, position 15,8, 1 clic, 20/09-14/10) : la page n'affichait pas le prix 7 jours alors que tarifs.md le donne (83,58 €). Description, résumé et paragraphe prix réécrits. À mesurer à partir du 24/10.
   **Relevé du 20/10** : GA4 19/10 (lundi) 106 sessions et 62 événements clés, contre 194 et 114 le 12/10 (-45 %) ; 18/10 : 179 sessions. Cause non établie, surveillance sans alerte. Search Console 10-17/10 stable (50 à 67 clics/jour, position 12,0 à 12,8).
   **Chantier livré à la place le 20/10** : `assurance-temporaire-1-jour.html`, requête « assurance provisoire 1 jour » (265 impressions, position 12,2, 1 clic, 20/09-17/10) : le mot « provisoire » n'était nulle part sur la page. Ajouté au titre, à la description et au résumé. À mesurer à partir du 27/10.
   **Relevé du 21/10** : GA4 20/10 (mardi) 95 sessions et 89 événements clés, contre 184 et 111 le 13/10 (-48 % de sessions, cause non établie, deuxième baisse de suite après le lundi 19/10). Surveillance : 1 page sur 25 en retard de déploiement (`assurance-temporaire-1-jour.html`, correctif du 20/10).
   **Chantier livré à la place le 21/10** : `assurance-temporaire-remorque.html`, requête « assurance remorque en ligne » (161 impressions, position 13,2, 3 clics, 22/09-18/10) : l'expression n'était pas contiguë dans le titre. Titre « Assurance temporaire remorque en ligne et semi-remorque » (garde « assurance temporaire remorque », position 1,4), description et résumé ajustés. À mesurer à partir du 28/10.
   **Relevé du 22/10** : GA4 21/10 187 sessions et 147 événements clés, contre 210 et 119 le 14/10 (-11 % sessions, +24 % événements clés). Surveillance sans alerte.
   **Chantier livré à la place le 22/10** : `assurance-temporaire-week-end.html`, requêtes « assurance 24h voiture » et « assurance auto 24h » (140 impressions, positions 8-11, 0 clic, 24/09-19/10) : « 24h » n'était qu'un « 24h/24 » de disponibilité. Titre, description et résumé réécrits avec la formule 1 jour dès 50,74 €. À mesurer à partir du 29/10.
   **Relevé du 23/10** : GA4 22/10 173 sessions et 103 événements clés, contre 194 et 113 le 15/10 (-11 %). Search Console 13-20/10 stable (48 à 77 clics/jour, position 11,7 à 13,6). Surveillance sans alerte.
   **Chantier du 23/10 annulé** : la routine a refait le chantier remorque du 21/10 (PR #149, doublon de #147 déjà fusionnée). Version du 21/10 conservée, aucune modification de page. Rappel : avant de lancer un chantier, vérifier qu'aucune PR ouverte ou fusionnée la veille ne porte déjà sur la même page.
   **Relevé du 24/10** : GA4 23/10 177 sessions et 91 événements clés, contre 197 et 133 le 16/10 (-10 % sessions, -32 % événements clés, cause non établie). Search Console 14-21/10 stable (48 à 77 clics/jour, position 11,7 à 13,6). Surveillance sans alerte.
   **Chantier livré à la place le 24/10** : `blog-assurer-voiture-occasion.html`, requêtes « achat véhicule occasion assurance » et variantes (~140 impressions, positions 12-14, 0 clic, 26/09-21/10) : « véhicule d'occasion » n'était que dans les sources. Ajouté à la description et au résumé. Accueil non touché (test de titre jusqu'au 27/10). À mesurer à partir du 31/10.
   **Relevé du 27/10** : GA4 26/10 (lundi) 148 sessions et 83 événements clés, contre 194 et 119 le 19/10 (-24 %, cause non établie). Search Console 20-24/10 : 46 à 77 clics/jour, position 11,8 à 13,4. Surveillance sans alerte. Fin du test de titre de l'accueil : relevé comparatif à faire dans une session dédiée (non fait ce jour).
   **Chantier livré à la place le 27/10** : `assurance-temporaire-1-mois.html`, requête « assurance provisoire 1 mois » (103 impressions, position 14,5, portée par l'accueil, 27/09-24/10) : le mot « provisoire » n'était pas sur la page 1 mois. Ajouté à la description (balise, Open Graph) et au résumé. À mesurer à partir du 03/11.
   **Relevé du 29/10** : GA4 28/10 183 sessions et 107 événements clés, contre 187 et 147 le 21/10 (-2 % sessions, -27 % événements clés, cause non établie). Search Console 12-25/10 stable (46 à 77 clics/jour, position 11,7 à 13,6). Surveillance sans alerte.
   **Chantier livré à la place le 29/10** : comparatif de fin de test du titre de l'accueil, voir le tableau du §2 bis. Titre conservé, relevé suivant le 26/11.
   **Relevé du 30/10** : GA4 29/10 193 sessions et 123 événements clés, contre 173 et 103 le 22/10 (+12 % sessions, +19 % événements clés). Search Console 24-27/10 : 39 à 61 clics/jour, position 11,7 à 12,2. Surveillance sans alerte.
   **Chantier livré à la place le 30/10** : `assurance-temporaire-caravane.html`, requête « assurance caravane prix » (62 impressions, position 9,3, 1 clic, 03-27/10) : « prix » absent du titre et de la description. Ajouté au titre, à la description et au résumé (57,67 € à 120,47 €, tarifs.md). À mesurer à partir du 06/11.
   **Relevé du 31/10** : GA4 30/10 231 sessions et 116 événements clés, contre 177 et 91 le 23/10 (+31 %, +27 %). Search Console 22-28/10 : 39 à 67 clics/jour, position 11,7 à 13,4. Surveillance sans alerte.
   **Chantier livré à la place le 31/10** : `assurance-temporaire-camping-car.html`, requête « assurance temporaire camping car » (345 impressions, position 18,6, 1 clic, 01-28/10) : aucun prix dans le titre ni la description. « dès 63,49 € » (1 jour, ≤ 3,5 t, tarifs.md) ajouté au titre et à la description. À mesurer à partir du 07/11.
   **Relevé du 01/11** (dimanche) : GA4 31/10 (samedi) 163 sessions et 115 événements clés, contre 174 et 84 le 24/10 (-6 % sessions, +37 % événements clés). Surveillance sans alerte. Chantier du jour : veille auto n°9 (la n°8 du 18/10 archivée ; aucune édition n'avait été publiée le 25/10). Relecture du 01/11 : dossier « tarifs 2027 » retiré (sources du 12/08 et du 03/10, contraire à la règle du fait daté de la semaine), « autres carburants non concernés » corrigé (GNR et fioul baissent aussi), samedi Bison Futé corrigé (orange vers l'Île-de-France).
   **Relevé du 03/11** : GA4 02/11 (lundi) 179 sessions et 88 événements clés, contre 148 et 83 le 26/10 (+21 %, +6 %). Search Console 27-31/10 : 44 à 82 clics/jour, position 9,8 à 13,0. Surveillance sans alerte.
   **Chantier livré à la place le 03/11** : `assurance-temporaire-week-end.html`, requête « assurance ouverte le samedi » (149 impressions, position 7,0, 1 clic, 04-31/10) : « samedi » absent du titre et de la description. Titre « Assurance auto 24h ouverte le samedi et le dimanche, en ligne », description ajustée (balise, Open Graph, JSON-LD). À mesurer à partir du 10/11 ; la modification du 22/10 sur « assurance 24h voiture » reste à mesurer aussi (121 impressions, position 8,5 au 31/10).
   **Relevé du 04/11** : GA4 03/11 (mardi) 164 sessions et 60 événements clés, contre 188 et 107 le 27/10 (-13 % sessions, -44 % événements clés, cause non établie). Search Console 28/10-01/11 : 43 à 82 clics/jour, position 9,8 à 13,0. Surveillance sans alerte.
   **Chantier livré à la place le 04/11** : `assurance-temporaire-15-jours.html`, requête « assurance auto 15 jours » (25 impressions, position 28,1, 08/10-02/11) : le mot « auto » n'était ni dans le titre, ni dans la description, ni dans le résumé. Titre « Assurance auto 15 jours dès 107,82 € : devis en 2 min » (prix de tarifs.md). À mesurer à partir du 11/11.
   **Relevé du 05/11** : GA4 04/11 (mercredi) 181 sessions et 69 événements clés, contre 183 et 107 le 28/10 (-1 % sessions, -36 % événements clés, cause non établie). Search Console 26/10-01/11 : 39 à 82 clics/jour, position 9,8 à 13,0. Surveillance sans alerte.
   **Chantier livré à la place le 05/11** : `assurance-temporaire-1-jour.html`, requêtes « assurance auto 1 jour pas cher » (150 impressions, position 17,2) et « assurance auto 1 jour » (112, position 20,6), 06/10-01/11 : « pas cher » absent de la page. Ajouté au titre, à la description, au JSON-LD et au résumé (dès 50,74 €, tarifs.md). À mesurer à partir du 12/11.
   **Relevé du 06/11** : GA4 05/11 190 sessions et 87 événements clés, contre 193 et 123 le 29/10 (-2 % sessions, -29 % événements clés, cause non établie). Search Console 28/10-03/11 : 43 à 83 clics/jour, position 9,8 à 13,0. Surveillance sans alerte.
   **Chantier livré à la place le 06/11** : `assurance-temporaire-3-jours.html`, requête « assurance provisoire 3 jours » (53 impressions, position 9,0, 1 clic, 08/10-03/11) : « provisoire » absent de la page, et le titre affichait « dès 50,74 € », prix du 1 jour. Titre « dès 68,58 € » (3 jours, tarifs.md) + « provisoire », description (balise, Open Graph, JSON-LD) réécrite. À mesurer à partir du 13/11.
   **Relevé du 07/11** : GA4 06/11 (vendredi) 192 sessions et 83 événements clés, contre 232 et 116 le 30/10 (-17 % sessions, -28 % événements clés, cause non établie). Search Console 28/10-04/11 : 43 à 83 clics/jour, position 9,8 à 13,0. Surveillance : 1 page sur 25 en retard de déploiement (`assurance-temporaire-3-jours.html`, correctif du 06/11).
   **Chantier livré à la place le 07/11** : `assurance-temporaire-7-jours.html`, requête « assurance temporaire 7 jours » (101 impressions, position 24,3, 1 clic, 08/10-04/11) : le prix 83,58 € (tarifs.md) était dans la description depuis le 17/10 mais pas dans le titre, contrairement aux pages 3 et 15 jours. Titre « Assurance temporaire 7 jours (1 semaine) dès 83,58 € : devis en 2 min ». À mesurer à partir du 14/11 (la position n'avait pas bougé après la modification du 17/10).
   **Chantier du 08/11** (dimanche) : veille auto n°10 (la n°9 du 01/11 archivée en `veille-auto-2026-11-01.html`). Deux dossiers seulement (gazole, TSCA au budget 2027) : aucun autre fait daté de la semaine n'a pu être vérifié, et mieux vaut 2 dossiers sourcés que 4 dont 2 de remplissage. Surveillance : 1 page sur 25 en retard de déploiement (`assurance-temporaire-3-jours.html`). Relevé GA4/Search Console non fait ce jour.
   **04/12/2026 : la dimension `element` répond, premier relevé par élément** (06/11-03/12, détail dans `docs/releves/2026-12-04.md`). Page devis : pastilles `quote-trust` 203 clics morts (dont ORIAS 72), `quote-head` 129, fond `main` 86, `quote-secure` 66. Les pastilles sont devenues des liens (registre ORIAS, réponses de FAQ), à mesurer à partir du 11/12. Reste en attente de décision du propriétaire : `quote-head` et `quote-secure`, dans le bloc tarificateur protégé.
   **11/12/2026 : pastilles mesurées, objectif atteint** (11,5 clics morts pour 100 vues de la page avant, 0,3 après, sur 05-10/12 ; ratio et non volume, à cause du bandeau cookies). Encadré des garanties et liste « Quels véhicules » passés en liens le même jour, à mesurer à partir du 18/12. `quote-head` est désormais le premier clic mort de la page (6,3 pour 100 vues).
   **18/12/2026 : encadré des garanties et liste des véhicules mesurés, objectif atteint** (3,8 puis 0,9 et 1,3 puis 0 clic mort pour 100 vues, 12-17/12). L'encadré de prix « dès 4,47 € / jour » (7,4 pour 100 vues) devient un lien vers la grille des tarifs, à mesurer à partir du 25/12. Détail dans `docs/releves/2026-12-18.md`.
   **25/12/2026 : encadré de prix mesuré, objectif atteint** (7,4 puis 0,8 clic mort pour 100 vues, 19-24/12). Il ne reste que
   `quote-head` et `quote-secure`, en attente de décision du propriétaire : passer au chantier suivant sans attendre de mesure.
2. ~~**Erreur JS sur `/devis-ou-souscription.html#tarificateur`**~~ **Clos le 30/09/2026 : pas notre code.**
   Les instantanes Clarity du 28/09 (15 erreurs, 2,78 % des sessions) et du 30/09 (10 erreurs, 1 %)
   placent toutes les erreurs sur l'URL `www.jlassure.com/sousfiche/assure_tempo_rapide_mb.php`, c'est-a-dire
   dans l'iframe du partenaire. `/devis-ou-souscription.html` est a 0 % (0 erreur) le 30/09. Rien a corriger
   cote site ; si le volume monte, le signaler a JL Assure (modele : `docs/message-jlassure-*.md`).
   Lecon : Clarity rattache aussi les pages jlassure.com aux sessions, lire l'URL avant de conclure.
3. ~~**Passerelle de paiement** : la FAQ dit encore `CM-CIC p@iement`~~ **Clos le 10/10/2026** :
   le propriétaire confirme **Monetico** (solution de paiement du Crédit Mutuel). Réponse FAQ
   « Puis-je régler en ligne en toute sécurité ? » réécrite (texte visible et JSON-LD) : Monetico,
   numéro de carte jamais vu par nous, authentification forte 3-D Secure, Apple Pay. Les anciens
   noms « Verified by Visa » et « MasterCard SecureCode » ont disparu. Page À propos corrigée.
   Plus aucune mention de CM-CIC sur le site.
4. **Crawl espacé** : des pages non recrawlées depuis fin juillet. Vérifier dans Search Console
   quelles pages, et si le `lastmod` du sitemap est bien à jour pour celles-là.
   **02/10** : `lastmod` resynchronisé sur la dernière modification git pour 57 pages sur 59 (la plupart
   étaient figées au 25/06). L'API d'inspection d'URL (`searchconsole.googleapis.com`) renvoie 401 : le proxy
   n'authentifie que `www.googleapis.com` et `analyticsdata`. Les dates de dernier crawl restent donc à relever
   à la main dans Search Console (Pages > Explorées). Effet sur le crawl à mesurer d'ici une semaine.
   **06/10** : `lastmod` du sitemap en retard sur git pour de nombreuses pages (09/26-09/30 contre 10/03), mais
   le 03/10 est un commit transversal : ne pas resynchroniser à l'aveugle, ce serait déclarer des modifications
   de contenu inexistantes. Search Console 29/09-03/10 : 312 clics, 13 487 impressions, position 11,9 (22-26/09 :
   297 clics, 12 452 impressions, position 11,1). Mesure de l'effet du lastmod : 09/10.
   **08/10** : relu page par page en ignorant les commits transversaux (cache-buster, tirets, correctif du 03/10) :
   seules 2 pages avaient un vrai contenu plus récent que leur `lastmod` (`devis-ou-souscription.html`, `blog.html`),
   corrigées. Le retard annoncé le 06/10 n'était donc presque que l'effet du commit transversal. Search Console
   04-06/10 : 77 clics, 5 225 impressions, position 12,7 (27-29/09 : 151 clics, 6 998 impressions, position 11,8),
   mais les 2 derniers jours sont encore incomplets côté API : ne pas lire cela comme une chute.
   **Mesure du 09/10** (03-06/10 contre 26-29/09, mêmes jours de semaine) : impressions 10 911 contre 9 059 (+20 %), clics 181
   contre 210 (-14 %), position 12,3 contre 11,8. Les impressions montent mais pas les clics : effet du lastmod non démontré
   (une semaine, bruit possible). Dates de dernier crawl toujours à relever à la main dans Search Console.
5. **Requêtes perdues** à surveiller après la refonte de la page tarifs :
   « assurance temporaire pas cher », « prix assurance auto temporaire » (position 48 à 67).
   **Relevé du 03/10** (17-30/09 contre 03-16/09) : « assurance temporaire pas cher » est revenue en
   **position 14,1 sur l'accueil** (81 impressions, 1 clic), loin des positions 48 à 67 : rien n'a été perdu.
   « assurance auto temporaire prix » : 43 impressions position 20,8, puis 22 impressions position 16,9
   (accueil 53 impressions, position 18,6 ; `assurance-temporaire-auto.html` seulement position 43,4).
   « assurance provisoire 1 mois prix » : 63 impressions position 11,1 sur la page 1 mois, qui affiche déjà
   189,15 € dans le titre, la description et le résumé : rien à corriger, c'est encore un problème de position.
   Clics sur toutes les requêtes « prix » : 1 sur 14 jours. Rien à faire côté code, surveiller seulement.
6. **Autorité** : c'est LE levier pour passer de la position 12 à la position 5 sur les têtes de
   gondole. Avis Google, liens entrants. Ce chantier ne se règle pas dans le code : il se prépare
   (modèle d'e-mail de demande d'avis, liste de sites à contacter) et se propose au propriétaire.
   **Préparé le 07/10/2026** : `docs/autorite-plan-action.md` (ordre d'exécution, e-mail d'avis J+3, blocage
   du tunnel chez jlassure.com, trois décisions demandées). Pas de liste de sites : la recherche n'en a établi aucun de fiable.
7. ~~**Mesure** : GA4 renvoie `keyEvents = 0`~~ **Clos le 06/10/2026** : `ouverture_tarificateur` est marqué
   événement clé et remonte (629 événements clés du 29/09 au 05/10, 58 le 05/10 contre 69 le 28/09).
   Attention : c'est l'**ouverture** du tarificateur, pas un contrat. Aucun événement de souscription n'est
   visible côté site (le tunnel est chez jlassure.com) : on mesure l'intention, pas la vente. Autres événements
   relevés sur 7 jours : `affichage_tarificateur` 425, `clic_sans_effet` 183, `clic_telephone` 4, `clic_certimat` 4.

**Écarté, avec sa raison** : résilié / malus = 3 impressions en 3 mois. Aucune demande, ne pas
investir pour le SEO.

## 10. Journal des décisions

- **07/12/2026 (rupture de mesure GA4 du 05/12, bandeau cookies)** : depuis la pose du bandeau Consent Mode v2 le
  04/12 au soir, **GA4 ne compte plus les visiteurs qui refusent ou ignorent le bandeau**. Les sessions GA4 tombent à
  148 le samedi 05/12 (223 le samedi 28/11) et 90 le dimanche 06/12 (192 le 29/11), soit **−43 % sur le week-end**,
  alors que les **clics Search Console du 05/12 sont stables** (92 contre 97 le 28/11) et que Clarity, qui compte
  aussi les visiteurs sans cookie, ne baisse que d'environ 26 % (sessions humaines sur 24 h). Le ratio sessions
  « Organic Search » GA4 / clics Search Console passe d'environ 1,2 (27/11 → 04/12) à 0,85 le 05/12. Le 06/12, 23
  sessions « Unassigned » sans page d'entrée apparaissent (1 d'habitude) : des signaux sans identifiant, à ne pas
  lire comme un nouveau canal. **Conséquences** : (1) toute comparaison GA4 qui enjambe le 05/12 est faussée, comme
  celle du 03/10 (§2 ter) ; comparer à partir du 12/12 sur la même base, ou rapporter les chiffres à Search Console ;
  (2) la référence de trafic devient **Search Console** (clics) et Clarity, pas GA4 ; (3) `ouverture_tarificateur`
  et la conversion Google Ads ne voient plus que les visiteurs qui ont accepté. Ce n'est pas une perte de trafic.
  Hypothèse à vérifier en fin de semaine, quand Search Console aura le 06/12 : une partie de la baisse est réelle
  (fin du pic du 04/12, ChatGPT en repli depuis le 02/12 : 10 à 22 sessions par jour contre 25 à 64 la semaine d'avant).

- **26/12/2026 (réponses IA de Google : point de départ et 3 pages réécrites)** : demande du propriétaire (« être dans
  la réponse »). Relevé du 26/12 fait par lui, session privée, 10 recherches : 10 Aperçus IA sur 10, **Tempo cité dans
  6** (assurance auto temporaire, immédiate en ligne, comment souscrire, laquelle choisir, combien coûte, plaque WW),
  absent de 4 (assurance auto 1 jour, carte grise barrée, jour de l'achat, prêt à un jeune conducteur). Search Console,
  rapport IA générative 27/11-24/12 : 24,2 k impressions, 852 clics, soit environ 23 % et 35 % du site. Ce rapport
  n'est pas dans l'API : à relever à la main. Réglage « IA générative dans la Recherche » : **Inclure** (obligatoire
  depuis le 02/12/2026, ne jamais le passer sur Exclure).
  Règles Google (guide « AI optimization », lu le 26/12) : pas d'optimisation spéciale, `llms.txt` et `.md` ignorés par
  Google, une page par variante de question = abus de contenu en masse. Ce qui compte : contenu exact, à jour, que les
  autres n'ont pas. Donc enrichir les pages existantes, pas en créer.
  Pages réécrites, titres et H1 inchangés : **1 jour** (prix par véhicule, choix entre 1, 2 et 3 jours, FVA et 72 h,
  étapes, étranger), **carte grise barrée** (réponse en tête, assurance du vendeur, tableau par situation),
  **voiture d'occasion** (étapes du jour de l'achat). Erreur corrigée : le contrat du vendeur ne s'arrête pas à la vente,
  il est suspendu **le lendemain à 0 h** (art. L.121-11 du Code des assurances).
  Tableaux sur mobile : `.tableau` a une largeur minimale de 560 px qui cache les colonnes de prix ; utiliser
  `tableau mentions` et autoriser le retour à la ligne.
  **À remesurer vers le 26/01/2027** : mêmes 10 recherches, et rapport IA de Search Console.
  **Étranger, tranché le 26/12** : aucune durée minimale. CG Accelerant en vigueur (réf. CG_AUTOTEMPO_AERIAL_102026, §1.2) :
  France et pays non rayés sur la carte internationale ou le Mémo Véhicule Assuré ; article L.211-4 : toute l'Union
  européenne, quelle que soit la durée. La FAQ (« plus de 3 jours ») était fausse, corrigée.
  Document : https://www.jlassure.com/jladownload/VPASS/Conditions_G%C3%A9nrales_ACL.pdf (AERIAL Assurances pour le
  compte d'Accelerant). Autres points lus, **à faire confirmer par JL Assure avant d'être publiés en chiffres** :
  contrat non renouvelable (la page devis de JL dit le contraire) ; conducteur : 2 sinistres matériels et 1 corporel
  responsables maximum, aucune condamnation alcool ou stupéfiants, pas de suspension ni d'annulation de permis depuis
  5 ans, pas de résiliation pour sinistre, infraction, alcool ou stupéfiants, pas de conducteur malussé (la résiliation
  pour non-paiement n'est pas dans la liste) ; exclus : véhicules de société et de fonction, livraison, transport
  pour compte d'autrui ou à titre onéreux, auto-école, loueurs avec plaque étrangère, deux-roues.
  Page Documentation : 2 liens PDF morts (404) remplacés par les adresses actuelles.

- **23/12/2026 (audit SEO et IA : 5 corrections)** : à la demande du propriétaire.
  1. `tarifs.md` répondait 404 en ligne depuis sa création (29/06) : la règle du `.htaccess` qui bloque les `.md`
     internes le bloquait aussi, alors que `llms.txt` y envoie les assistants IA. Exception ajoutée pour `/tarifs.md`
     seul ; les autres `.md` restent en 404. Règles testées dans un Apache local.
  2. Durées : « 1 à 90 jours » était écrit pour tous les véhicules (`llms.txt`, `tarifs.md`, page « tous véhicules »,
     accueil, pied de page) et la FAQ annonçait 1 à 90 jours pour un camion (15 maximum). Écrire « selon le véhicule »
     dès qu'une phrase cite un camion, un bus, une remorque, une caravane ou une voiturette. `llms.txt` complété
     (15 pages absentes) et daté.
  3. `dateModified` aligné sur le `lastmod` du sitemap quand il était plus ancien (hors archives de la veille, qui
     gardent la date de leur édition). Quand une page change, mettre les deux à jour ensemble.
  4. 12 archives de la veille avaient le titre et l'adresse canonique de l'édition courante tout en étant dans le
     sitemap : titre et adresse propres, comme les éditions 1 à 3. Contrôle bloquant ajouté.
  5. Image de partage `images/partage-tempo-assurance.jpg` (1200 × 630) sur les 55 pages qui n'en avaient pas ; rue
     ajoutée à l'adresse des données structurées ; `/index.html` redirigé vers `/` ; lien vers À propos sur l'accueil.
  Tunnel JL Assure : décalages disparus au 23/12 (0,002 sur les questions 1 à 5, contre 0,42 le 18/12 ; une question
  par écran). Attendre que Search Console repasse au vert (données sur 28 jours) avant « Valider la correction ».
  À mesurer à partir du 20/01/2027 : part de ChatGPT dans les sessions GA4 (20 % du 28/09 au 01/11, 11,5 % du 30/11 au
  20/12). Lire la part, pas le volume : le bandeau cookies du 05/12 fait baisser toutes les sources.

- **18/12/2026 (CLS mobile : la cause est dans le tunnel JL Assure)** : Search Console, Core Web Vitals mobile :
  53 URL « lentes » (un seul groupe, exemple l'accueil), **CLS du groupe 0,46**, passage au rouge vers le 18-21/11,
  validation en échec le 11/12. Notre mesure terrain (`web_vitals`, page principale) reste bonne : CLS moyen 0,027 sur
  1 312 pages Chrome mobile depuis le 23/11, 0 en laboratoire. Écart expliqué : **Chrome (donc CrUX et Search Console)
  compte aussi les décalages à l'intérieur des iframes**, que le script de la page ne voit pas. Mesuré le 18/12 dans
  l'iframe du tunnel (Pixel 7, page devis) : à chaque réponse, les questions déjà répondues (`div.form-group
  collapsed`) se replient et bougent : 0,07 (catégorie), 0,13 (pays), 0,12 (âge), 0,13 (puissance), **0,42**
  (« demande de carte grise », 5 blocs déplacés d'un coup), plus le widget « Besoin d'aide ? » qui glisse ~0,8 s après.
  Sur Android, choisir dans une liste déroulante native n'envoie aucun événement d'entrée à la page : ces décalages
  ne sont pas excusés (`hadRecentInput` faux). Rien à corriger côté Tempo : la correction est chez JL Assure
  (replier les questions sans déplacer celles du dessus, ou animer en `transform`, ou réserver la hauteur ; widget
  d'aide en `position: fixed` ou animé en `transform`). Message envoyé au propriétaire pour JL. Alternative écartée
  pour l'instant : ouvrir le tunnel sur jlassure.com hors iframe (perte du parcours sur le site). Après correction
  par JL, attendre 28 jours de données puis relancer « Valider la correction ». Accès refusés depuis la session :
  API CrUX et PageSpeed (403), API Admin GA4 (401, dimensions `debug_target`/`metric_rating` toujours non déclarées).

- **16/12/2026 (raccourci sur l'accueil, menu sans numéro, plus de pause sur téléphone)** : à la demande du
  propriétaire. Encadré « Tempo, comme une appli » sur l'accueil, sous le simulateur (`#raccourci-accueil`, rempli par
  `site.js` sur téléphone seulement, sous la ligne de flottaison : CLS 0) ; `ecran_accueil_propose` envoyé quand il
  est vu (`emplacement: accueil`). Ligne « 7j/7 · 09 78 31 02 93 » retirée du pied du menu mobile (73 pages ; la
  tuile « Appeler » reste). `noel.js` (`2026-12-16a`) : plus de bouton pause sur téléphone (≤ 768 px), et un ancien
  choix « animations coupées » n'y compte plus ; le bouton reste sur ordinateur. `site.js?v=21`.
  Faire l'ajout à la place du client : impossible sur iPhone (Apple ne le permet à aucun site). Seule voie, un profil
  de configuration (.mobileconfig) avec un « Web Clip » : plus de gestes (télécharger, Réglages, Installer, code) et
  un avertissement « non signé ». Écarté. Sur Android, c'est déjà le cas (Chrome : site installable, aucune erreur).

- **16/12/2026 (raccourci sur l'écran d'accueil)** : à la demande du propriétaire, après analyse GA4 (71 % de visites
  sur téléphone, un tiers de retours, 20 % d'accès directs). Module en fin de `assets/site.js` (`site.js?v=20`) :
  Android (Chrome, Samsung) : le bouton ouvre la fenêtre d'installation (`beforeinstallprompt`) ; iPhone et iPad
  (Safari seulement, pas les navigateurs des applis) : un site ne peut pas s'ajouter lui-même, le bouton montre les
  3 gestes (Partager, « Sur l'écran d'accueil », Ajouter) et nomme l'icône « Tempo ». Deux emplacements : une ligne
  en bas du menu mobile (toutes les pages) et, une seule fois, une bande en bas d'écran quand on ferme la fenêtre du
  tarificateur après 3 min ou plus (souscription probable ; `closeModal` envoie `tempo-tarificateur-ferme` avec la
  durée). Rien sur ordinateur ni quand le site est ouvert depuis l'icône. Mémoire : `localStorage` « tempo-ecran-accueil »
  (`propose`, `ferme`, `ajoute`). Mesures GA4 : `ecran_accueil_propose`, `_clic`, `_choix`, `_installe`, `_ferme`,
  `_guide_compris` et `ouverture_ecran_accueil` (site lancé depuis l'icône, une fois par visite : la vraie preuve
  d'usage, l'iPhone ne dit pas si l'ajout est fait). Test : `?raccourci` affiche la bande sur téléphone.
  `site.webmanifest` complété (`id`, `start_url`, `scope`, `lang`, `description`). Le bouton pause de la neige se
  cache sous le menu, la fenêtre du tarificateur et la bande.

- **09/12/2026 (fin de l'offre, décoration seule)** : à la demande du propriétaire (« enlever la promotion, les
  voitures, juste garder la décoration de Noël, plus de baisses de prix »). Prix barrés retirés des 32 pages (236 prix
  remis à l'identique, blocs « Prix des fêtes 2026 » du `<head>` supprimés) ; `index.html` remis tel qu'avant l'offre
  (simulateur au prix plein, tableau sans prix barrés, plus de `promo-rideau`). `noel.js` : `CONFIG.offre = false`,
  donc plus de lutin, de véhicules, de rideau, d'étoile « 5 € », de badge, de bandeau rouge ni de ticket sur l'accueil.
  Il reste neige, guirlande, bonnet sur le logo, ciel étoilé, nœuds sur les cartes et boutons rouge et or jusqu'au
  25/12, puis neige, guirlande et bonnet jusqu'au 6 janvier, avec le bouton pause. `?lutin` affiche « Décoration de
  Noël seule » et la version `2026-12-09a`. Le code du lutin reste dans le fichier : `offre: true` le remettrait.
  À faire côté Google Ads : retirer de l'annonce les titres « Fêtes : 5 € offerts » et « 5 € déduits jusqu'au 25/12 »
  et la promotion (sinon l'annonce promet une remise que le site n'affiche plus). L'e-mail des fêtes (5 €) n'est plus
  à envoyer.

- **05/12/2026 (prix barrés des fêtes)** : à la demande du propriétaire, sur les 33 pages qui affichent des prix en dur
  (hors veille d'actualité et hors simulateur de l'accueil, qui calcule ses prix), chaque prix de contrat des grilles
  (voiture, utilitaire, assistance, plus de 30 CV, poids lourd, tracteur, camping-car, caravane, remorque, voiturette)
  est doublé : ancien prix barré + nouveau prix à 5 € de moins (248 prix). Les prix par jour sont recalculés sur le
  contrat, sans retirer 5 € au jour : (prix − 5) / jours (ex. 90 jours : 4,47 € → 4,42 €/jour). Les deux prix sont dans
  le HTML (`.px` > `s.px-a` + `.px-n`, avec « prix des fêtes : » pour les lecteurs d'écran) ; un script en ligne du
  `<head>` pose la classe `promo-fetes` sur `<html>` du 05/12 9 h au 25/12 23 h 59 (Paris) : avant et après, seul
  l'ancien prix s'affiche, non barré. Aucun décalage (CLS 0). Dans les tableaux, ancien prix au-dessus, nouveau dessous.
  Prolonger l'offre : changer `Date.UTC(2026,11,25,23,0,0)` dans les 33 pages et `CONFIG.finOffre` de `noel.js`.
  Nettoyage en janvier : retirer les blocs « Prix des fêtes 2026 » du `<head>` et remplacer chaque `.px` par son `.px-a`.
  Script de génération (hors dépôt) : liste fermée des prix de contrat, pour ne jamais toucher une taxe ou une amende.
  Puis le simulateur de l'accueil : pendant l'offre, ancien prix barré au-dessus, prix à 5 € de moins en rouge, prix
  par jour recalculé sur le contrat, et la mention « Les 5 € des fêtes sont déduits au paiement » sous le bouton
  (le devis JL Assure affiche le prix plein, la remise tombe au paiement). Même classe `promo-fetes`.
  Puis, sur l'accueil seulement : les prix des fêtes (simulateur, tableau) apparaissent au passage du rideau. Le
  `<head>` de `index.html` pose `promo-rideau` s'il prévoit le rideau (pas de « animations coupées » ni de « plus
  tard »), avec la place des nouveaux prix réservée (aucun décalage) ; `noel.js` passe en `promo-passage`, pose
  `promo-on` + un petit saut doré sur chaque prix quand la ligne dorée traverse son milieu, puis `promo-fetes` à la fin.
  Filet : sans rideau au bout de 5 s (noel.js non chargé), `promo-fetes` est posée quand même. Version `2026-12-05b`.

- **04/12/2026 (bandeau cookies, Consent Mode v2, conversion Google Ads)** : à la demande du propriétaire, avec le
  lancement de la campagne Google Ads des fêtes (compte « MCJ COURTAGE »). Sur les 71 pages mesurées, le bloc
  d'analytics du `<head>` lit le choix du visiteur (`localStorage` « tempo-cookies », gardé 6 mois) et pose
  `gtag('consent', 'default', …)` avant de charger Google : sans accord, aucun cookie Google, Clarity non chargé
  (Google ne reçoit que des signaux sans identifiant). Cookies GA4 limités à 13 mois (`cookie_expires`). Bandeau dans
  `assets/site.js` : « Tout refuser », « Personnaliser » (mesure d'audience / publicité), « Tout accepter », même poids
  visuel ; lien « Gérer les cookies » ajouté en pied de page ; retirer son accord efface les cookies `_ga*`, `_gcl*`,
  `_cl*` et recharge la page. Section « Cookies et mesure d'audience » (`#cookies`) dans les mentions légales.
  Conversion Google Ads `AW-16944006773/2-TiCL39t8UdEPWMxI8_` envoyée à l'ouverture de la fenêtre du tarificateur
  et à l'arrivée sur `devis-ou-souscription.html` (le bouton en mode « lien » n'envoie rien, pour ne pas compter
  deux fois). CSP élargie aux domaines Google Ads (googleadservices, doubleclick, google.com). `site.js?v=19`.
  Vérifié sous la CSP du serveur : aucun cookie avant accord, conversion envoyée après accord, aucune violation.
  Puis, à la demande du propriétaire : Microsoft Clarity est chargé pour tous, **sans cookie** tant que le visiteur
  n'a pas accepté la mesure d'audience (`clarity('consentv2', { analytics_Storage: 'denied' })`), avec cookie après
  accord. Le propriétaire a été prévenu : l'enregistrement de parcours sans consentement reste une zone grise pour la
  CNIL, même sans cookie. Pour revenir en arrière : ne charger Clarity que si `m === 'granted'` dans le `<head>`.

- **04/12/2026 (ouverture au public le 5/12 à 9 h)** : le propriétaire annonce l'offre disponible pour tout le monde le
  samedi 5 décembre à 9 h. Ouverture automatique, sans déploiement à faire à 9 h : avant, le `.htaccess` sert
  `noel-vide.js` aux visiteurs hors IP du propriétaire ; à partir de `Date.UTC(2026, 11, 5, 8)` (9 h à Paris, horloge
  du visiteur), `noel-vide.js` charge `/assets/noel.js?v=1&ouvert`, que la nouvelle condition `%{QUERY_STRING}` du
  `.htaccess` laisse passer. Un visiteur qui ouvre une page avant 9 h voit l'animation à son prochain chargement de
  page (aucun cache sur ces deux fichiers). Avec `?lutin`, le bandeau vert dit « Fêtes en ligne pour tout le monde »
  après l'ouverture. Nettoyage plus tard (pas urgent) : retirer le filtre d'IP du `.htaccess`. L'e-mail clients des
  fêtes (fichier remis au propriétaire, hors dépôt) part après 9 h. Version `2026-12-05a`.

- **04/12/2026 (étoile de sapin, gros bonnet)** : à la demande du propriétaire, le ballon de l'offre devient une
  étoile de sapin dorée à cinq branches (facettes claires et sombres pour le relief, halo doré qui pulse, deux petites
  étincelles), avec « 5 € » en rouge, « OFFERTS », et un ruban rouge « Tempo en fête ! » en bas ; une petite perle
  dorée sous le ruban tient la ficelle. Même comportement que le ballon (flotte au bout de la ficelle, traîne
  pendant le rideau, s'envole quand le cadeau est ouvert). Dans le code, l'objet garde le nom « ballon » (`ballon()`,
  `.tn-ballon`) ; la demi-largeur `DEMI` = 54 sert aux bords de l'écran et à l'écart de la bulle. L'événement de clic
  devient `noel_etoile_clic` (remplace `noel_ballon_clic`). Le bonnet de Noël sur le logo grossit : 64 px de large
  sur ordinateur (40 avant), 48 px sous 960 px (30 avant), sans cacher le « T » de TEMPO. CLS 0. Version `2026-12-04v`.

- **04/12/2026 (téléphone plus lent)** : après mise en ligne du 04t, le propriétaire trouve le téléphone encore trop
  rapide, l'ordinateur convient. Le téléphone (écrans de 768 px et moins, tablettes en portrait comprises) a son
  propre réglage, `CONFIG.lenteurTelephone`, réglé à 2,5 ; l'ordinateur reste à `CONFIG.lenteur` = 1,5. Raison : sur
  un petit écran, le lutin traversait une part de l'écran deux fois plus grande par seconde que sur ordinateur. Sur
  iPhone 13 : page dévoilée vers 7,7 s (4,6 s avant), hors accueil premier arrêt vers 8,2 s, balade à 38 px/s. Délai
  d'apparition inchangé. CLS 0. Version `2026-12-04u`.

- **04/12/2026 (encore plus lent)** : après mise en ligne du 04s, le propriétaire demande de ralentir encore. Un seul
  réglage, `CONFIG.lenteur` (1 = allure du 04r), multiplie toutes les durées de déplacement et divise toutes les
  vitesses : rideau, balade, vols, retour après le rideau, arrivée hors accueil, départ au changement de véhicule,
  descente après ouverture en vol ; les roues tournent au même rythme. Réglé à 1,5 : page dévoilée vers 10 s sur un
  écran de 1920 px (6,1 s avant), 4,6 s sur iPhone (3,2 s avant) ; hors accueil, premier arrêt vers 5,3 s. Le délai
  d'apparition ne change pas (lutin visible vers 0,5 s sur l'accueil, 1 s ailleurs). Pour accélérer ou ralentir
  plus tard, ne changer que ce chiffre. CLS 0. Version `2026-12-04t`.

- **04/12/2026 (ballon de l'offre)** : retour d'un proche du propriétaire (« un truc du genre Tempo Assurance en
  folie… un ballon accroché sur le truc qui tire, avec l'offre dedans »). Un ballon rouge gonflé à l'hélium est noué
  à l'arrière de chaque véhicule (point d'attache réglé pour les 11 véhicules, `ANCRES`), avec « Tempo en fête ! » en
  arc, « 5 € » en grand et « OFFERTS ». Petite simulation : il tire vers le haut, l'air le freine (il traîne derrière
  pendant le rideau, environ 45° sur ordinateur), une brise le pousse un peu vers l'arrière, la ficelle garde sa
  longueur ; il passe de l'autre côté au demi-tour. Plus gros pendant le rideau, plus petit pendant la balade. À
  l'arrêt, il reste dans l'écran et la bulle du lutin s'en écarte. Un clic sur le ballon ouvre le cadeau
  (événement `noel_ballon_clic`) ; une fois le cadeau ouvert, le lutin le lâche et il s'envole. Mode « animations
  coupées » : ballon immobile, ficelle plus longue au-dessus du véhicule. Les arrêts évitent aussi les boutons de
  devis sous le ballon (zone de gêne élargie). Slogan modifiable en une ligne (`SLOGAN`). CLS 0. Version `2026-12-04s`.

- **04/12/2026 (vitesse modérée)** : retour du propriétaire, le lutin allait trop vite ; on ralentit les
  déplacements mais on garde l'apparition rapide (rideau lancé après 0,15 s, lutin hors accueil après 0,9 s).
  Vitesses à mi-chemin entre l'ancien réglage et le réglage « plus rapide » : rideau traversé en 4,8 s sur
  ordinateur / 3 s sur mobile (page dévoilée vers 6,1 s sur un écran de 1920 px, 3,2 s sur iPhone) ; balade à
  150 px/s (95 sur mobile) ; vols de 2,1 s + distance / 800 ; retour après le rideau à 260 px/s (150 sur mobile) ;
  hors accueil, premier arrêt atteint en 2,9 s. CLS 0. Version `2026-12-04r`.

- **04/12/2026 (fêtes de fin d'année)** : à la demande du propriétaire, « Noël » remplacé partout où le visiteur le
  lit par « fêtes de fin d'année » (bus « EXPRESS DES FÊTES », bulles « Bonnes fêtes ! », ticket de l'accueil,
  conditions, libellés d'accessibilité). La fenêtre des 5 € porte le titre « Bonnes fêtes de fin d'année ! » et un
  petit mot de l'équipe : 5 € offerts sur tous les contrats, sans code, déduits au paiement ; c'est une première et
  nous sommes heureux de faire ce cadeau. Fenêtre compactée sur mobile, bouton de devis remonté au-dessus du compte à
  rebours sur les écrans de moins de 700 px de haut : visible sans défiler sur iPhone SE 2022, Android 360 × 740 et
  iPhone 13. Correctif : le fond de page s'appelle désormais `.tn-fond-page` (il partageait le nom `.tn-fond` avec le
  décor de la fenêtre, ce qui faisait sortir le ruban dans le coin de l'écran). L'offre se termine toujours le 25/12
  inclus. Version `2026-12-04q`.

- **04/12/2026 (plus rapide)** : à la demande du propriétaire, apparition et vitesse accélérées. Rideau lancé après
  0,15 s (au lieu de 0,7) et traversée en 3,6 s sur ordinateur / 2,4 s sur mobile (au lieu de 6 / 3,6) : page
  dévoilée vers 4,4 s sur ordinateur, 2,6 s sur mobile. Hors accueil, lutin visible vers 1 s (au lieu de 2,5 s) et
  garé vers 3,2 s. Balade : 200 px/s sur ordinateur, 120 sur mobile (au lieu de 120 / 75) ; vols plus courts
  (1,7 s + distance / 900) ; après le rideau, retour à 380 px/s vers une place libre de la moitié droite. Toujours
  aucun arrêt sur un bouton de devis, CLS 0. Version `2026-12-04p`.

- **04/12/2026 (rideau : simplement terni)** : retour du propriétaire, pas de noir et blanc ni d'étiquettes.
  L'ancienne page, à droite de la ligne, garde ses couleurs et est juste un peu ternie
  (`saturate(.55) brightness(.94)` ; voile gris léger si `backdrop-filter` n'existe pas) ; étiquettes « Noël » /
  « Avant » retirées. Version `2026-12-04o`.

- **04/12/2026 (rideau plus visible)** : crainte du propriétaire que l'effet passe inaperçu sur ordinateur. Le
  lutin tire désormais la page **au milieu de l'écran** (à mi-hauteur, sans ombre ni neige soulevée), puis redescend
  faire sa tournée en bas. Astuce pour distinguer les deux plans : pendant le passage, l'ancienne page (à droite de
  la ligne) passe **en noir et blanc, légèrement assombrie** (`backdrop-filter: grayscale(1) brightness(.9)` sur un
  voile fixe découpé par `clip-path` ; voile gris simple si le navigateur ne connaît pas `backdrop-filter`), la page
  de Noël reste en couleur ; étiquettes « Noël ✨ » / « Avant » de part et d'autre d'une ligne dorée plus épaisse.
  Passage un peu plus lent (6 s sur ordinateur). Si le cadeau est ouvert pendant le passage, le lutin redescend.
  CLS 0. Version `2026-12-04n`.

- **04/12/2026 (lutin plus grand sur ordinateur)** : à la demande du propriétaire, le lutin grandit sur ordinateur,
  proportionnellement à la hauteur de l'écran (variable `--tn-k`) : 1,2 sur un portable 1366 × 768, 1,35 en
  1536 × 864, 1,48 en 1920 × 950, plafond 1,5 (avant : 1,12). Mobile inchangé (0,74). La bulle grandit moins vite
  que le dessin. Garde-fou ajouté : le lutin et sa bulle **ne se garent jamais sur un bouton de devis visible**
  (il passe dessus en roulant mais s'arrête ailleurs ; s'il n'y a aucune place libre, il attend). Vérifié sur 45 s
  de balade à 1366, 1536 et 1920 px : aucun arrêt sur « Obtenir mon tarif exact ». Version `2026-12-04m`.

- **04/12/2026 (inscriptions à l'envers)** : quand le lutin roule vers la gauche, le dessin est retourné en miroir
  et les inscriptions l'étaient aussi (TEMPO, NOËL EXPRESS, PÔLE NORD, enseigne du camion). Chaque texte est remis à
  l'endroit sur place (`scaleX(-1)` autour de son propre centre), de même que les « Z » du sommeil. Au passage,
  chaque dessin de lutin reçoit ses propres identifiants de motifs et dégradés (`tn-boite-N`…) : deux lutins à
  l'écran (changement de véhicule) ou un lutin masqué ne se volent plus leurs couleurs. Version `2026-12-04l`.

- **04/12/2026 (animations forcées)** : décision du propriétaire, l'animation de Noël (neige, rideau, lutin qui se
  balade) est jouée **pour tous**, même si l'appareil demande de réduire les animations. Prévenu du compromis
  d'accessibilité (personnes sujettes aux vertiges ; WCAG 2.2.2 demande de pouvoir arrêter une animation qui dure),
  un **bouton pause** est ajouté en bas à droite (au-dessus du bandeau rouge sur mobile) : il coupe neige, rideau et
  déplacements, choix mémorisé dans le navigateur (`tempo-noel-calme`), et devient « relancer ». `?lutin` annule ce
  choix pour l'aperçu. Événements GA4 : `noel_animations_coupees`, `noel_animations_relancees`. Version
  `2026-12-04j`.

- **04/12/2026 (réglage « réduire les animations »)** : le propriétaire ne voyait jamais le rideau ni les
  déplacements (« le lutin est toujours en bas »). Tous les parcours fonctionnaient en test, cadeau ouvert compris ;
  le symptôme correspond exactement au réglage d'accessibilité « réduire les animations » de l'appareil (iPhone :
  Réglages › Accessibilité › Mouvement), que le site respecte volontairement : lutin immobile, ni neige qui tombe ni
  rideau. Reproduit en test avec `reducedMotion: 'reduce'`. Les visiteurs avec ce réglage gardent la version calme ;
  avec `?lutin`, l'animation est **forcée** pour l'aperçu du propriétaire (les règles du site qui coupent les
  animations sont contrées par des copies `html.tn-force … !important`), et le bandeau vert signale le réglage.
  Version `2026-12-04i`.

- **04/12/2026 (véhicule au hasard, retour arrière)** : le véhicule du lutin est **tiré au sort** à chaque arrivée
  (voiture, utilitaire, camping-car, camion, bus, tracteur, quad, remorque, caravane, voiturette), jamais deux fois
  de suite le même dans un onglet ; les pages dédiées à un véhicule gardent le leur, le scooter reste réservé aux
  pages moto (l'offre ne porte que sur l'assurance temporaire). **Bouton « Retour »** : le navigateur réaffichait
  l'accueil depuis son cache, déjà habillé, sans relancer le rideau (« la nouvelle version est déjà là ») ; sur
  `pageshow` avec `persisted`, Noël est recaché et un nouveau lutin repasse en tirant la page. Testé en simulant le
  retour depuis le cache : ligne, calques recachés, un seul lutin, dévoilement complet. Version `2026-12-04h`.

- **04/12/2026 (rideau sur l'accueil)** : à la demande du propriétaire, le rideau (le lutin qui tire la page de Noël)
  se rejoue **à chaque arrivée sur l'accueil** (`/` ou `/index.html`), là où arrivent les clients des annonces. Sur
  les autres pages, il ne passe qu'à la première page de la visite. La visite est notée « rideau vu » dès le début de
  l'effet (et non plus à la fin), pour qu'un client qui clique pendant le rideau ne le revoie pas sur la page suivante.
  Pas de rideau après « plus tard » ni si l'appareil demande moins d'animations. Version `2026-12-04g`.

- **04/12/2026 (troisième IP)** : la préversion de Noël est aussi servie à `80.11.252.216` (demande du propriétaire).
  IP autorisées : `86.228.68.234`, `86.227.16.179`, `80.11.252.216`.

- **04/12/2026 (deuxième IP)** : à la demande du propriétaire, la préversion de Noël est aussi servie à
  `86.227.16.179` (en plus de `86.228.68.234`). La PR d'ouverture au public (#211) est refermée sans être mergée,
  pour ne pas mêler les deux changements ; elle sera reproposée quand JL Assure aura confirmé les 5 €.

- **04/12/2026 (tas de neige)** : masquer les tas pendant le défilement (version d) donnait l'impression qu'ils
  « se réinitialisaient » à chaque scroll. Vraie correction : chaque tas est désormais un petit SVG **enfant de son
  élément**, posé sur son bord haut (`position:relative` ajouté si l'élément était statique, sans effet sur la mise
  en page). Il défile avec la page de façon native, sans retard ni artefact, et passe naturellement sous les menus
  et fenêtres (le test « élément recouvert » par `elementFromPoint` est supprimé). Le canvas ne dessine plus que les
  flocons, la poudreuse balayée et la traînée d'étoiles. Mesuré pendant un défilement continu : tas toujours visibles,
  collés au bord de leur élément, hauteur conservée ; CLS 0. Régression évitée : l'habit de Noël (boutons rouges)
  passe maintenant avant la neige. Version `2026-12-04e`.

- **04/12/2026 (allègement)** : retour du propriétaire, « trop chargé ». Retirés : les flocons fixes du fond de page
  et les sapins du bandeau ; étoiles du ciel réduites à quelques points. **Mobile** : bandeau rouge « 5 € offerts ·
  tous les contrats » avec compte à rebours, posé sur le bouton collant du bas (élément fixe ajouté, rien ne bouge),
  qui ouvre la carte cadeau et remplace le badge ; le lutin roule au-dessus (`--tn-bas`). **Tas de neige** : ils
  « traînaient » derrière la page pendant le défilement (le canvas fixe a une image de retard sur le scroll) ; ils
  sont maintenant masqués pendant le défilement et reviennent en fondu 0,3 s après (mesuré : pixels de tas au repos,
  zéro pendant, de retour après). Le lutin ne s'arrête plus au survol de la souris s'il est à moitié hors de l'écran.
  Version `2026-12-04d`.

- **04/12/2026 (suite)** : **le lutin tire la page de Noël** (idée du propriétaire : un curseur avant/après animé).
  À la première page de chaque visite, la page s'affiche normale ; le lutin entre à gauche et traverse tout l'écran
  en tirant une ligne dorée (corde accrochée à son pare-chocs arrière, étoiles qui tombent le long de la ligne) :
  à gauche de la ligne, la page habillée pour Noël, à droite l'ancienne. Puis il revient par la droite et commence
  sa tournée (ou s'en va si le cadeau est déjà ouvert). Une seule fois par visite (`sessionStorage`), rejoué par
  `?lutin`, absent si « réduire les animations ». **Habit de Noël** ajouté pour que l'avant/après se voie : ciel de
  nuit étoilé avec aurore et sapins enneigés dans le bandeau de l'accueil, fond de page teinté avec des flocons,
  nœuds rouges sur les cartes de véhicules, boutons foncés en rouge et or (couche `::before` sous le texte,
  `isolation:isolate`). Révélation par `clip-path` sur chaque calque et une variable CSS sur les boutons : rien ne
  bouge dans la mise en page, CLS 0 mesuré (ordinateur et iPhone). Version `2026-12-04c`.

- **04/12/2026** : le lutin **se balade sur tout l'écran** (demande du propriétaire, qui l'imaginait se promener plutôt
  que se garer). Il roule vers un point au hasard, s'arrête 4 à 8 s avec une bulle qui change (« Psst ! 5 € déduits
  jusqu'au 25/12 », « Je fais ma tournée ! »…), fait demi-tour (dessin retourné), et environ une fois sur trois
  (une sur cinq sur mobile) **s'envole en arc** au-dessus de la page avec une traînée d'étoiles, puis atterrit dans
  une poudreuse. Il s'arrête quand la souris approche (pour qu'on puisse cliquer le cadeau), quand il montre un bouton
  de devis (en se tournant vers lui) et quand il dort. Position pilotée en JavaScript par `transform` uniquement ; la
  bulle se recale à chaque arrêt (dans l'écran, au-dessus du cadeau) par variables CSS dans un `transform` : CLS 0
  mesuré. Vérifié : 11 véhicules × 2 sens × 2 bords d'écran, bulle jamais hors écran ni sur le cadeau. Corrigé au
  passage : l'arrivée automatique ne crée plus un second lutin si un autre est déjà là. Diagnostic pour le
  propriétaire : `?lutin` (bandeau vert « connexion reconnue · version », ou rouge si l'IP n'est pas reconnue) ;
  `noel-vide.js` porte la version pour vérifier le déploiement de l'extérieur (`2026-12-04b`). Rappel : merger ne
  déploie pas, il faut lancer la commande `git pull` en tempoass.

- **03/12/2026 (fin)** : réponses du propriétaire. Les 5 € sont **déduits au paiement** (texte de la carte, du ticket
  et des conditions mis à jour ; la carte dit « assurance temporaire » pour ne pas laisser croire à une remise sur la
  moto annuelle APRIL). Ouverture au public **avec** le nouveau lutin, pas avant. Nouveau lutin (`assets/noel.js`
  réécrit) :
  - **au volant du véhicule de la page** : voiture (cabriolet, par défaut), utilitaire « TEMPO », camping-car, camion,
    bus « Noël Express / Pôle Nord », tracteur, quad, scooter (pages moto), voiture + remorque, voiture + caravane,
    voiturette ; sur l'accueil, changer de véhicule dans le simulateur fait revenir le lutin avec le bon véhicule ;
  - **vivant** : yeux qui suivent la souris (regard au hasard sur mobile), bras tendu vers le bouton de devis survolé
    (`.btn`, `.cta-btn`, `.cta-btn-modal`, CTA collant), s'endort après 20 s sans activité (Zzz), rit quand on clique
    sur lui, salto du véhicule au triple clic ;
  - **neige qui tient** sur le bord haut des boutons et des cartes (profil de hauteurs dessiné dans le canvas de la
    neige, rien dans la page), balayée par la souris ou le doigt, masquée quand un menu ou une fenêtre recouvre
    l'élément.
  Vérifié : CLS 0 (un premier essai donnait 0,003 : la bulle changeait de hauteur avec son texte ; hauteur fixée à
  56 px, croix ancrée à gauche), aucune erreur JS, les zones vides de la scène laissent passer les clics, la bulle ne
  recouvre le cadeau sur aucun des 11 véhicules. Événements GA4 ajoutés : `noel_lutin_chatouille`, `noel_lutin_salto`,
  `noel_lutin_dort`, `noel_lutin_change` ; `vehicule` en paramètre de `noel_lutin_vu` et `noel_cadeau_ouvert`.
  Console : `tempoNoel.vehicule("bus")` pour voir chaque véhicule.

- **03/12/2026 (suite)** : conditions de l'offre fixées par le propriétaire : **pas de code, 5 € offerts sur tous les
  contrats jusqu'au jour de Noël** (lu comme le 25/12/2026 inclus, heure de Paris). Code `NOEL5` retiré partout ;
  compte à rebours (jusqu'au 26/12 à 0 h) dans la carte cadeau et dans le badge ; sur l'accueil, ticket rouge avec
  compte à rebours au-dessus du simulateur (ordinateur, posé dans l'espace libre, retiré s'il n'y a pas la place) ou
  en haut du simulateur (mobile, inséré seulement s'il est encore sous la ligne de flottaison) + sceau « 5 € offerts »
  sur le coin du simulateur. CLS 0 mesuré à 1366, 1024 et 900 px, iPhone 13 et SE. Après le 25/12, plus d'offre ni de
  lutin, la neige reste jusqu'au 06/01. Bandeau « Préversion » retiré (`conditionsValidees: true`) ; le tout reste
  réservé à l'IP du propriétaire tant que les lignes « Noel » du `.htaccess` sont là. Nouvel événement GA4 :
  `noel_promo_vue`.

- **03/12/2026** : animation de Noël **en préversion, réservée à l'IP du propriétaire**. `assets/noel.js` : neige
  (canvas fixe, ne capte aucun clic, s'arrête quand l'onglet est caché, coupée si « réduire les animations »), neige et
  guirlande lumineuse sous l'en-tête, bonnet sur le logo, lutin qui arrive en tirant un cadeau sur une luge ; au clic,
  confettis puis carte « 5 € offerts » (code `NOEL5`) et badge qui reste sur tout le site (localStorage
  `tempo-noel-2026`). Chargé par `site.js` (v=18) du 01/12 au 06/01 seulement. Le `.htaccess` sert
  `assets/noel-vide.js` (vide) à toute autre IP, sans cache (`no-store`) pour que l'ouverture au public soit
  immédiate. Tout est en position fixe ou absolue : CLS 0 mesuré en local, bureau et mobile. Événements GA4 :
  `noel_lutin_vu`, `noel_cadeau_ouvert` (`origine` lutin ou badge), `noel_code_copie`, `noel_cta_devis`,
  `noel_lutin_ferme`. **Avant toute ouverture au public** : le propriétaire valide le mécanisme des 5 € (texte actuel :
  remboursement par virement sur envoi du numéro de contrat et du code, une fois par contrat, jusqu'au 31/12/2026) et
  s'engage à l'honorer ; puis `conditionsValidees: true` dans `noel.js` (retire le bandeau « Préversion ») et
  suppression des deux lignes `RewriteCond`/`RewriteRule` « Noel » du `.htaccess`. Le tunnel JL Assure ne connaît pas
  de code promo : le code sert uniquement à la demande de remboursement. Pour revoir le lutin :
  `tempoNoel.reset()` dans la console. Retrait après les fêtes : le chargeur de `site.js` s'arrête seul le 07/01.

- **26/11/2026** : page 1 mois remise à son titre d'avant le 16/10 (« Assurance auto temporaire 1 mois (30 jours) :
  189,15 € »). Le titre du 16/10 n'a pas atteint sa cible : « assurance temporaire 1 mois » est passée de la position
  15,7 à 30,5, et les trois autres requêtes de tête (« auto », « voiture », « auto pour 1 mois ») ont reculé aussi.
  Leçon : **un changement de titre se relève à 4 semaines, requête visée comprise** ; les dizaines de retouches de
  titre d'octobre et novembre (§9, chantier 1) n'ont presque jamais été mesurées après coup. Avant d'en faire une
  nouvelle, relever celles dont la date « à mesurer à partir du » est passée. Piège de lecture : la position moyenne
  d'une page chute mécaniquement quand elle perd des impressions de sitelink de marque (1 mois : « tempo
  assurance » 530 → 100 impressions en position 1) ; toujours lire la position hors marque.

- **23/11/2026** : Search Console signale un **CLS mobile de 0,38 sur 52 pages** (groupe de l'accueil), première
  détection le 23/11. Non reproductible en laboratoire (Playwright, Pixel 5 et écran de 360 px, réseau et
  processeur ralentis, défilement complet, FAQ, menu, ouverture du tunnel JL en fenêtre et intégré : CLS 0 partout ;
  pas de police externe, toutes les images ont leurs dimensions ; site.js et l'accueil sans changement de mise en
  page depuis octobre). Mesure terrain ajoutée : `assets/web-vitals.js` (web-vitals 5.3.0, attribution, copie
  locale car la CSP refuse les scripts tiers) chargé par `site.js` (v=17), qui envoie à GA4 l'événement
  `web_vitals` (`value` = CLS × 1000, `metric_rating`, `debug_target` = sélecteur de l'élément qui a le plus bougé,
  `debug_time`, `debug_load_state`, `page_path`). Dimensions à déclarer dans GA4 : `debug_target`, `metric_rating`,
  `debug_load_state`. Lire les résultats après quelques jours, corriger l'élément, puis seulement « Valider la
  correction » dans Search Console.

- **14/11/2026** : page `assurance-moto-temporaire.html` pour capter les recherches « assurance moto temporaire »
  et les orienter vers le contrat moto annuel (boutons vers `assurance-moto-annuelle.html#devis`). Enquête du
  13/11 : aucune offre moto temporaire souscriptible en ligne trouvée (pages qui renvoient vers de l'annuel ou un
  formulaire de rappel, une offre « plus proposée ») ; CG temporaires Accelerant 10/2026 excluent les deux-roues ;
  APRIL Moto écrit ne pas en proposer. Formulations à garder : « nous n'avons trouvé aucune offre… en novembre
  2026 », « les assureurs que nous avons consultés » ; jamais « ça n'existe plus », « la plupart des assureurs »,
  « les meilleurs » (non prouvable ; APRIL Moto a aussi des avis mitigés). Argument vérifiable retenu : Label
  d'Excellence 2026 des Dossiers de l'Épargne. Concurrents non nommés. À revérifier tous les 3 mois.

- **13/11/2026** : page `assurance-moto-annuelle.html` (contrat moto annuel APRIL Moto, demande du propriétaire).
  Devis en marque blanche APRIL Moto intégré en iframe (bloc `DEVIS-APRIL`, lien fourni par APRIL à garder tel
  quel, domaine devis-pro.amgestionassurance.com autorisé dans le `frame-src` du .htaccess). Le formulaire ne
  transmet pas sa hauteur : iframe à hauteur fixe (2 400 px, 3 000 px sur mobile). Page indexable, dans le
  sitemap, pas encore dans le menu. Frais de dossier APRIL de 5 € affichés dans les mentions (obligation
  d'information) ; ne jamais écrire le taux de commission dans le dépôt, qui est public. Sources vérifiées : IPID 10/2026 et DG V1026 d'april-moto.com, annexe assistance V0926,
  page april.fr (formules). Assureurs : Allianz IARD, Mondial Assistance (Fragonard Assurances), Allianz
  Protection Juridique (Protexia France), Albingia via Caarea pour la casse mécanique (Wakam jusqu'aux documents
  d'avril 2025, encore liés depuis april.fr : ne pas reprendre ces liens). Aucun prix publié : le tarif dépend
  de la commission et des frais choisis par MCJ Courtage, les « dès 6,87 €/mois » d'april.fr ne s'appliquent pas.

- **06/11/2026** : page moto retirée à la demande du propriétaire (`assurance-moto.html`, `assets/moto.js`,
  `moto-form.php`, et geo.api.gouv.fr retiré de la CSP). Le cahier des charges reste dans Claude Docs si le
  projet reprend ; le code est dans l'historique Git (PR #161 à #167). Les entrées du 04/11 sur la page moto
  sont caduques. Conservés : la page `500.html` et le contrôle PHP du formulaire de contact dans la surveillance.

- **05/11/2026** : panne de tout le PHP (formulaire de contact, envoi moto) du 04/11 vers 12 h 19 au 05/11.
  Cause : le « git pull » de mise en ligne était lancé en **root** ; les fichiers créés ou modifiés appartenaient
  à root et suPHP refusait de les exécuter (« UID of script is smaller than min_uid » dans le journal d'erreurs
  cPanel). Réparé par le propriétaire (`find /home/tempoass/public_html -mindepth 1 -user root -exec chown
  tempoass:tempoass {} +`). Règle : la mise en ligne se fait **toujours** avec
  `su -s /bin/bash tempoass -c 'cd /home/tempoass/public_html && git pull origin main'`, jamais en root.
  Ne jamais faire `chown -R` sur public_html lui-même (son groupe doit rester celui d'Apache).
  `surveillance.mjs` vérifie désormais que contact-form.php et moto-form.php répondent 302.

- **04/11/2026** : page `assurance-moto.html` (questionnaire moto à l'année pour APRIL Moto, cahier des charges
  du propriétaire). Volontairement en `noindex`, hors menu et hors sitemap tant que l'assureur qui porte le risque
  chez APRIL Moto n'est pas nommé et vérifié (règle Wakam). `moto-form.php` envoie la fiche à contact@matemporaire.com
  (copie cachée contact@mcj-courtage.com) et un accusé fixe au client ; rien n'est stocké sur le serveur. Ne pas
  publier de prix moto : aucune grille vérifiée.
  Mot de passe d'accès retiré le 04/11 à la demande du propriétaire ; .htaccess remis à l'identique.
  **Toute modification de `assets/moto.js` doit incrémenter `?v=` dans `assurance-moto.html`** : le serveur
  le met en cache 30 jours (le 05/11, les testeurs utilisaient encore la v1 après trois corrections).

- **27/10/2026** : diagnostic (`diagnostic.html`) cassé depuis le 26/09 par le remplacement « carte verte »
  → « attestation d'assurance » : l'apostrophe a fermé une chaîne JS, plus aucune question ne s'affichait.
  Signalé par le propriétaire, corrigé, et contrôle ajouté à `verif-qualite.mjs` (donc à la CI) : un
  script de page qui ne compile plus bloque désormais le commit.

- **15/10/2026** : tarifs alignés sur la grille du propriétaire « V7 Ventilation de prime au 15/10/2026 »
  (colonne « Prix de vente IFRAMEUR avec frais de courtage », 23 ans et plus, arrondi au centime).
  Changements réels : voiture 45 j 233,27 € (242,03), 60 j 278,23 € (290,19), 90 j 402,66 € (420,21),
  soit 4,47 €/jour au lieu de 4,67 ; les autres prix bougent d'un ou deux centimes. Poids lourd, bus et
  remorque : la grille ne donne que 1, 3, 5, 8 et 15 jours, les estimateurs ont été réduits à ces durées
  (les prix 2, 4, 6, 7, 9 et 10 jours ne sont plus vérifiables). La grille donne aussi la voiturette à
  60 et 90 jours : non publié, le site annonce 10 à 30 jours, décision au propriétaire. DOM et frontière
  non touchés (prix « au devis »). La feuille Excel n'est pas versionnée dans le dépôt.
- **25/09/2026** : simulateur du hero étendu à 10 véhicules avec les grilles réelles de `tarifs.md`.
  Les durées s'adaptent au véhicule (voiturette 10-30 j, poids lourds 1-15 j) : afficher six durées
  figées aurait produit des prix inexistants.
- **25/09/2026** : page `auto` différenciée au lieu d'être redirigée en 301. Elle convertit à 74 %,
  la rediriger aurait détruit la meilleure page commerciale à volume du site.
- **25/09/2026** : article « prêter sa voiture » renforcé plutôt que création d'un article
  « jeune conducteur », qui aurait cannibalisé une page déjà positionnée (12,9).
- **25/09/2026** : `tarifs.md` et `llms.txt` alignés sur « Crédit Mutuel » (ils annonçaient encore CIC,
  ce qui faisait raconter aux IA autre chose que le site).
- **26/09/2026** : suppression de la **carte verte** sur 40 fichiers. Le site la promettait
  195 fois alors qu'elle n'existe plus depuis le 01/04/2024, et sa propre veille du 19/07 l'écrivait
  noir sur blanc : le site se contredisait et promettait un document inexistant, jusque dans le
  hero de l'accueil et dans 3 balises `<title>`. Conservée, sous son vrai nom, sur les 4 pages
  hors reconnaissance automatique. Garde-fou ajouté dans `verif-qualite.mjs` pour que la mention
  ne puisse pas revenir.
- **26/09/2026** : la réponse FAQ « mon attestation téléchargée est-elle valable ? » citait
  l'**article R211-17** sur la carte verte comme droit en vigueur. Réécrite sur le FVA, le mémo
  véhicule assuré et la fenêtre de 72 heures. Une citation légale obsolète sur un site
  d'assurance est pire qu'une absence de citation.
- **26/09/2026** : **CIC → Crédit Mutuel** terminé sur les 10 pages qui le mentionnaient encore
  (dont le hero de l'accueil). Reste `CM-CIC p@iement` dans la FAQ paiement : c'est le nom
  historique de la passerelle, rebaptisée Monetico. À trancher avec le propriétaire, pas à
  deviner.
- **26/09/2026** : Trustpilot est passé à **4,2/5 sur 13 avis** (relevé du 26/09, contre 4,0
  au 25/09). Le badge reste à poser.
- **26/09/2026** : badge Trustpilot posé (chantier n°1 clos). A (rangée de gages `quote-trust`
  de la page devis) et B (pastille `.hero-pill`, déjà présente dans le CSS mais jamais utilisée,
  du hero de l'accueil) affichent **4,2/5 sur Trustpilot (13 avis)**, lien vers la fiche. Pas de
  balise `aggregateRating` ajoutée, conformément à la décision du 25/09. La valeur n'existe qu'à
  un seul endroit par page pour rester facile à mettre à jour au prochain relevé.
- **26/09/2026** : cinq commits poussés derrière une PR déjà mergée, sans PR pour les
  porter, et annoncés au propriétaire comme faisant partie de cette PR. Le push réussissait
  à chaque fois, donc rien ne signalait le problème. Contrôle ajouté au §8 : vérifier
  `origin/main..origin/<branche>` et l'état de la PR avant tout commit et avant toute
  annonce.
- **26/09/2026** : Clarity branché (§5 ter). Le relevé quotidien est enregistré dans
  `donnees/clarity/`, parce que l'API ne garde que trois jours : une journée non relevée
  est perdue pour toujours. Ce qui a motivé le §5 ter plutôt qu'un ajout au prompt de la
  routine : **le playbook est lu à chaque session, le prompt doit être recopié à la main
  dans l'interface.** Tout ce qui peut vivre dans le playbook doit y vivre, le prompt reste
  l'ordre de mission et rien de plus.
- **26/09/2026, soir** : le contrôle de déploiement ne regardait que 3 pages fixes, dont
  aucune n'avait changé de la journée : il annonçait « production conforme » alors qu'il
  n'avait rien vu du travail du jour. Il couvre désormais le socle de conversion **plus les
  pages réellement modifiées sur 14 jours**, soit 25 pages au lieu de 3.
- **26/09/2026, soir** : vérification faite, le résultat enrichi FAQ de Google a été retiré
  le 7 mai 2026 (§5 bis 2). Les 21 pages qui portent un `FAQPage` n'en tirent plus rien côté
  Google. On les garde pour les autres moteurs et les IA, mais plus jamais comme argument SEO.
- **27/09/2026** : veille par flux RSS institutionnels plutôt que par l'API X (§7). X est
  passé en pay-per-use, environ 23 $/mois pour l'usage envisagé, et n'apporterait qu'un
  écho retardé de sources gratuites. Il reste le seul moyen de surveiller la réputation de
  la marque, ce qui est un besoin distinct et non tranché.
- **27/09/2026** : écouteur `clic_sans_effet` posé sur les trois pages qui remontent des
  dead clicks. La cause des 29 clics morts de la page devis n'était pas déterminable
  autrement : Clarity donne le compte, pas la cible. Rappel utile, tiré de la même
  journée : un rapport d'agent, aussi assuré soit-il, se vérifie avant d'être relayé.
- **03/10/2026** : anomalie GA4 du 02/10 à ne pas lire comme une baisse de trafic. Sessions Organic Search
  39 (105 le 25/09, 62 le 01/10) mais 90 sessions « Unassigned » (source `(not set)`, 1 engagée) et 65
  « Cross-network » (source `(data not available)`) apparues le même jour, soit 175 sessions au total
  (143 le 25/09). Search Console n'a pas de donnée au-delà du 29/09 (latence), et ses clics du 26 au 29/09 sont
  dans la norme (42 à 61 par jour). Hypothèses non tranchées : trafic automatisé, ou campagne payante sans
  étiquetage, ou défaut d'attribution GA4. À recontrôler quand Search Console aura rattrapé le 02/10.
  **Recontrôle du 04/10 : anomalie résolue, c'était un artefact de traitement GA4.** Le 02/10 relu deux jours
  plus tard : 99 sessions Organic Search (engagées 65), 31 AI Assistant, 28 Referral, 26 Direct, plus aucune
  « Unassigned » ni « Cross-network ». Le même motif réapparaît sur le 03/10 relu le matin du 04/10 (52 Unassigned
  dont 1 engagée, 39 Cross-network, seulement 19 Organic Search) : **GA4 attribue mal les sessions d'une journée
  tant qu'elle n'est pas entièrement traitée.** Règle : ne jamais lire la répartition par canal d'un jour de
  moins de 48 h, et ne pas la prendre pour une baisse du SEO. Search Console s'arrête au 29/09 côté API ce matin
  (72, 59, 42, 48, 61 clics du 25 au 29/09) : rien d'anormal.
- **03/10/2026** : Wakam interdit de souscription et de renouvellement par l'ACPR depuis
  le 25/09. Il avait été recommandé en premier partenaire dans `partenaires-porteurs.md`
  le 29/09, quatre jours après la décision, sans vérification de l'actualité de
  l'entreprise. Corrigé. Leçon : **avant de recommander un partenaire, chercher son nom
  avec « ACPR » et l'année en cours.** Un assureur se renseigne, un porteur de risque se
  vérifie.
- **03/10/2026** : 28 pages envoyaient vers le devis sans que le clic soit compté, la mesure
  s'arrêtant faute de fenêtre de devis sur la page. Corrigé dans `site.js` (v=15) avec un
  paramètre `mode` qui sépare l'ancien et le nouveau périmètre (§2 ter). Trouvé en voulant
  tracer les clics d'un seul article : l'angle mort couvrait tout le blog.
- **03/10/2026** : aucun clic sur un numéro de téléphone n'était mesuré. Nouvel événement GA4
  `clic_telephone` (paramètre `zone` : `corps`, `menu`, `pied`, `autre`) dans `site.js` (v=16).
  À déclarer comme événement clé dans GA4 si les appels convertissent. Même jour : l'article
  Wakam, vérifié par un agent, affirmait trop sur deux points (contrat « valable jusqu'à
  l'échéance » malgré la procédure de retrait d'agrément ; temporaire ouverte quel que soit
  le passé, alors que les CG HDI fixent des critères d'antécédents). Corrigé, voir chantier 0.
- **05/10/2026** : analyse hebdo du 28/09 au 04/10 (`docs/analyse-hebdo-2026-09-28.md`). Trois
  enseignements durables. (1) **ChatGPT est devenu le troisième canal** : 186 sessions (120 la
  semaine d'avant), marche le 26/09 non expliquée, et toute la hausse de l'accueil en vient ;
  la recherche organique est plate (360 clics Search Console, 358 à 368 avant). (2) **La hausse
  d'`ouverture_tarificateur` est du volume, pas du taux** : 35,4 % des sessions contre 34,2 %,
  hors page devis. Le mode `lien` n'a rien ajouté sur la semaine (0 événement), et `mode`
  n'étant pas déclaré dans GA4, le filtre `fenetre` doit être reconstitué par page. (3) **« assurance
  temporaire » a glissé de 9,7 à 10,7 (4 clics contre 19) en commençant le 27/09, avant le
  nouveau titre** : ne pas l'attribuer au titre. CTR de « tempo assurance » depuis le changement :
  42,5 % (48/113), au-dessus du seuil de 40 % mais à surveiller chaque lundi.
- **07/10/2026** : chantier autorité préparé sans liste de liens à contacter. La recherche web n'a trouvé aucun annuaire
  de courtiers à valeur SEO démontrée ; mieux vaut une absence qu'une liste inventée. Le vrai blocage des avis est que
  le tunnel de souscription est chez jlassure.com : le site ne peut pas envoyer l'invitation lui-même.
- **08/10/2026** : dimensions GA4 `mode`, `bouton` et `zone` vérifiées, elles remontent (0 % de `(not set)` depuis
  le 07/10). Du 07/10 au 08/10 matin : `ouverture_tarificateur` 118 événements, dont 115 `fenetre` et 3 `lien`
  (2 depuis l'article occasion, 1 depuis l'article Wakam). Le mode `lien` pèse donc peu pour l'instant : la
  rupture du 03/10 ne fausse presque pas les comparaisons. Boutons : « Obtenir mon tarif exact » (51) et
  « Obtenir mon tarif en 2 min » (22, bouton fixe mobile) en tête ; au moins 12 libellés sur 114 (environ 10 %) arrivent
  traduits par le navigateur (russe, arabe, portugais), signe d'une audience non francophone. `clic_telephone` : 6 clics
  du 06 au 07/10, 4 depuis le pied de page, 1 depuis le menu mobile, 1 depuis le corps d'une page.
- **10/10/2026** : la routine a passé trois jours (08, 09 et 10/10) à n'ajouter que des relevés, parce que le premier chantier
  attend la fin du test du 12/10. Règle ajoutée en tête du §9 : un chantier en attente ne bloque pas les suivants. Le
  même jour, une fausse piste a été corrigée : `affichage_tarificateur` n'est pas faussé par le test lazy-load, il suit
  exactement les vues de la page devis.
- **15/10/2026** : JL Assure change d'assureur, **HDI Global Specialty SE → Accelerant Insurance Europe SA/NV**. Site mis
  à jour (À propos, Documentation, pages auto et camping-car, `llms.txt`, `tarifs.md`) ; les critères d'antécédents
  chiffrés de l'article Wakam, tirés des CG HDI, sont rendus généraux. **Vérification préalable faite (règle Wakam)** :
  en février 2025, l'ACPR écrivait qu'Accelerant « n'est pas autorisé à garantir de tels produits d'assurance en France »
  (assurance automobile, litige avec le courtier Pilliot, attestations émises sans mandat jugées non valables). Sa fiche
  actuelle au registre de l'ACPR liste la branche 10 (responsabilité civile automobile), sans date. Questions posées au
  propriétaire pour JL Assure : date du changement, conditions générales et document d'information Accelerant,
  confirmation écrite de l'autorisation pour la branche 10 en France et de son représentant pour les sinistres en France.
- **29/12/2026** : la surveillance SSL lisait le certificat de la passerelle réseau de la routine (émetteur « Anthropic »),
  pas celui du site. Elle annonçait « valide 23 jours » alors que le vrai certificat (GlobalSign AlphaSSL, annuel) expirait
  5 jours plus tard, le 03/01/2027. Corrigé : passage par le proxy, émetteur affiché, alerte à 30 jours. **Leçon** : une date
  d'expiration qui avance chaque jour n'était pas un renouvellement, c'était le signe qu'on ne mesurait pas le bon objet.
- **30/12/2026 (CLS mobile : une part venait aussi de chez nous)** : Search Console affiche un groupe de 53 URL à 0,13
  (0,46 le 18/12), `/assurance-temporaire-auto.html` à 0,54, accueil à 0,10. Chargement et défilement : 0 sur les 5 pages
  testées. Mais à l'**ouverture de la fenêtre du tarificateur**, `.modal-content` partait de 420 px puis s'étirait et se
  recentrait en 250 ms à la réception de la hauteur jlassure : **0,115 par ouverture**, non excusé car plus de 500 ms après
  l'appui. La conclusion du 18/12 (« rien à corriger côté Tempo ») était donc incomplète. Corrigé dans `site.js` (v22),
  sous 760 px : fenêtre à hauteur fixe (`92svh`), seule l'iframe grandit à l'intérieur. Mesuré : 0,114 → 0 (questions 1
  à 5), 0 aussi à 320 px, en paysage, avec un contenu de 1 500 px et à la réouverture. Iframe JL : 0,002 au plus.
  Non testé : questions 7 à 9 et suite du tunnel (panne JL du 26/12 liée à l'adresse IP). Ordinateur inchangé.
  Après mise en ligne : « Valider la correction », puis 28 jours de données.
- **30/12/2026 (PageSpeed accueil)** : mobile 95, ordinateur 100 ; accessibilité, bonnes pratiques, SEO 100. Le test (18 h 51)
  précède la mise en ligne de `site.js` v22. Parcours complet refait en ligne ensuite, 390 px, processeur ralenti ×4
  (chargement, défilement, cookies, menu, tarificateur ouvert puis fermé) : **CLS 0** sur l'accueil et la page auto.
  `noel.js` : aucun effet sur le CLS, mais 1,9 à 2,3 s de travail processeur contre 0,4 à 0,5 s sans lui. Fin automatique
  le 07/01 ; retirer ensuite le fichier et ses appels. Logo AVIF : type inconnu du serveur, donc ni type ni cache ;
  corrigé dans `.htaccess` (cache 1 an, comme le PNG : **renommer le fichier si le logo change**).
- **01/01/2027 (Muse, l'assistant de Meta)** : ouvert dans l'UE depuis décembre 2026, il accepte des connecteurs MCP et un
  annuaire (platform.muse.ai). Ajout de `/muse` sur le serveur Render : 2 outils en lecture seule (prix pour 1 à 5 durées,
  conditions), sans date de naissance ni pièce ; `/mcp` (ChatGPT, Claude) inchangé. Nouvelle page
  `conditions-utilisation-ia.html`, point 10 ajouté à `confidentialite-ia.html`, dossier dans `docs/dossier-muse.md`.
  Constat : pour voiture et utilitaire, l'API tarif JL renvoie un prix **avec assistance** (7 jours, moins de 10 ans :
  88,99 €, contre 83,58 € sans), alors que l'application ChatGPT annonce « RC + Défense et Recours ». À confirmer par JL
  Assure, puis corriger le texte de `/mcp`. Camping-car : l'API ne répondait pas ce jour-là.
- **01/01/2027 (audit de citation fait par Muse, vérifié point par point)** : **faux** sur `llms.txt` (il annonçait un e-mail
  contact@tempo-assurance.com, un 06, Saint-Martin-d'Hères et du tous risques : rien de tout ça dans le fichier en ligne ; le
  remplacer aurait supprimé barème, recette du lien et pages). **Juste** sur la FAQ : 11 réponses réécrites (paiement par
  téléphone, horaires 9 h-23 h, défense et recours « sur appel », fautes), JSON-LD aligné, questions et ancres inchangées.
  ORIAS visible sur l'accueil, robots Meta nommés, `llms.txt` complété. `/mcp` annonce l'assistance quand le prix l'inclut
  (voiture et utilitaire de moins de 10 ans). **Assureur non ajouté sur l'accueil** : la confirmation écrite demandée à JL
  Assure le 15/10 n'est pas consignée. Décidé par le propriétaire le 01/01 :
  e-mail unique **contact@mcj-courtage.com** dans le pied de page des 75 pages (l'ancienne adresse matemporaire.com reste le
  destinataire de `contact-form.php`, avec copie à mcj-courtage). Note Trustpilot : 4,2/5, 27 avis (capture du 01/01 ; à
  vérifier chaque mois).
  **Leçon** : vérifier chaque affirmation d'un audit d'IA contre les fichiers avant de l'appliquer.
- **01/01/2027 (coupures du serveur MCP signalées par Muse à 18 h 28)** : non reproduites à 18 h 48 (55 appels sur 55). Trois
  fragilités trouvées et corrigées dans `chatgpt-app/server-http.js` : Node fermait les connexions après 5 s alors que le
  proxy de Render les réutilise (porté à 120 s) ; `GET /muse` ouvrait un canal muet, coupé par le proxy (405, prévu par la
  norme) ; `/.well-known/oauth-*/muse` et `openid-configuration` renvoyaient le jeton OpenAI au lieu de 404. Réponses en
  `no-transform`, pour garder leur longueur. Le deuxième audit de Muse disait encore `robots.txt`, `llms.txt`, FAQ et e-mail non
  corrigés et citait « 20 avenue de Béziers » : vérifié, tout est en ligne et cette adresse n'existe nulle part chez nous.
- **01/01/2027 (audit complet du dépôt)** : chaque fichier ouvert et contrôlé, trace fichier par fichier dans
  `docs/audit-2027-01-01.md`. Contrôles permanents ajoutés à `verif-qualite.mjs` et `chatgpt-app/test-regles.js`. `site.js` v23.
  **Leçon** : un fait produit ne doit être écrit qu'après lecture de `tarifs.md` et des conditions générales, et une page datée se met à
  jour quand l'actualité change (Wakam, loi Montagne).
