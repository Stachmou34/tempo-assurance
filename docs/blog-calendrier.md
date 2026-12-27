# Calendrier éditorial — Blog Tempo-Assurance

> 1 article/semaine. Angle : assurance auto **avec un pont vers l'assurance temporaire**. Chaque article = recherche web + sources citées + 1-2 photos libres de droit (Pexels/Unsplash) + page on-brand (schémas BlogPosting + FAQPage + BreadcrumbList + WebPage) + CTA devis + maillage interne. Fichiers : `blog-<slug>.html`, listés dans `blog.html` + sitemap + llms.txt + menu Guides & FAQ.

## Process (à répéter chaque semaine)
1. Prendre le **prochain sujet non publié** ci-dessous.
2. Rechercher (sources FR fiables : service-public, assureurs, code des assurances) → faits + chiffres datés.
3. Sélectionner 1-2 **photos libres de droit** (Pexels/Unsplash), télécharger dans `images/blog/`, vérifier visuellement, créditer la source.
4. Générer la page (gabarit = `blog-preter-sa-voiture.html`) : bloc « En bref » 40-60 mots, H2 extractibles, FAQ, sources, CTA devis, liens internes.
5. Ajouter au `blog.html`, `sitemap.xml`, `llms.txt`. Vérifier JSON-LD + rendu (0 erreur JS).
6. Commit + PR.

## Sujets (file d'attente)
| # | Statut | Titre | Mot-clé cible | Pont temporaire |
|---|---|---|---|---|
| 1 | ✅ publié | Prêter sa voiture : qui est assuré ? | prêter sa voiture assurance | temp au nom de l'emprunteur |
| 2 | ✅ publié | Acheter une voiture d'occasion : être assuré le jour de l'achat | assurance achat voiture occasion | temp immédiate achat-vente |
| 3 | à faire | Jeune conducteur : rouler assuré sans ruiner son budget | assurance jeune conducteur | temp ponctuelle / 2e véhicule |
| 4 | à faire | Carte grise barrée : assurer et ré-immatriculer | carte grise barrée assurance | temp + carte grise |
| 5 | à faire | Conduire un véhicule importé : assurance frontière et démarches | assurance véhicule importé | frontière + temp |
| 6 | à faire | Résilié par son assureur : quelles solutions pour continuer à rouler | assurance après résiliation | temp en transition |
| 7 | à faire | Convoyer une voiture achetée loin : comment l'assurer | assurance convoyage voiture | temp 1-2 jours |
| 8 | à faire | Emprunter une voiture le temps d'un week-end | assurance voiture week-end | temp week-end |
| 9 | à faire | Sortie de fourrière : rouler légalement tout de suite | assurance sortie de fourrière | temp attestation immédiate |
| 10 | à faire | Bonus-malus : tout comprendre (et comment le protéger) | bonus malus explication | temp protège le CRM du prêteur |
| 11 | à faire | Camping-car & van : bien s'assurer pour les vacances | assurance temporaire camping-car | temp vacances |
| 12 | à faire | Permis étranger en France : assurer sa voiture | assurance permis étranger | frontière + temp |

## Planning des sorties (1 article / semaine — lundi)
Cadence : **chaque lundi ~9 h** (cron `74d29a1a`, voir réserves sur l'expiration 7 j). Démarrage le 29/06/2026.

| Semaine | Date | # | Article | Statut |
|---|---|---|---|---|
| S1 | **lun. 29/06/2026** | 1 | Prêter sa voiture : qui est assuré ? | ✅ publié |
| S2 | **lun. 06/07/2026** | 2 | Acheter une voiture d'occasion : être assuré le jour de l'achat | ✅ publié |
| S3 | lun. 13/07/2026 | 3 | Jeune conducteur : rouler assuré sans ruiner son budget | à venir |
| S4 | lun. 20/07/2026 | 4 | Carte grise barrée : assurer et ré-immatriculer | à venir |
| S5 | lun. 27/07/2026 | 5 | Conduire un véhicule importé : assurance frontière et démarches | à venir |
| S6 | lun. 03/08/2026 | 6 | Résilié par son assureur : quelles solutions pour rouler | à venir |
| S7 | lun. 10/08/2026 | 7 | Convoyer une voiture achetée loin : comment l'assurer | à venir |
| S8 | lun. 17/08/2026 | 8 | Emprunter une voiture le temps d'un week-end | à venir |
| S9 | lun. 24/08/2026 | 9 | Sortie de fourrière : rouler légalement tout de suite | à venir |
| S10 | lun. 31/08/2026 | 10 | Bonus-malus : tout comprendre (et comment le protéger) | à venir |
| S11 | lun. 07/09/2026 | 11 | Camping-car & van : bien s'assurer pour les vacances | à venir |
| S12 | lun. 14/09/2026 | 12 | Permis étranger en France : assurer sa voiture | à venir |

> Après S12 (14/09), la boucle propose **6 nouveaux sujets** avant de continuer. Idée : faire coïncider certains sujets avec la saisonnalité (ex. camping-car avant l'été, achat-vente en septembre/octobre — rentrée auto d'occasion).

## Veille auto (revue du dimanche)
Édition hebdomadaire publiée le dimanche sur `veille-auto.html` (URL canonique). À chaque nouvelle édition, la précédente est archivée sous `veille-auto-AAAA-MM-JJ.html` (bandeau « édition archivée » + lien vers la dernière), et référencée dans `blog.html`, `sitemap.xml` et le pied de la veille.

| # | Dimanche | Thèmes | Statut |
|---|---|---|---|
| 1 | 05/07/2026 | grands départs, tarifs en hausse, ZFE, électrique | ✅ archivée (`veille-auto-2026-07-05.html`) |
| 2 | 12/07/2026 | équipements GSR2, pont du 14 juillet, canicule, coût des réparations | ✅ archivée (`veille-auto-2026-07-12.html`) |
| 3 | 19/07/2026 | week-end rouge (Bison Futé), radars IA, fin de la carte verte (FVA), TSCA électrique | ✅ archivée (`veille-auto-2026-07-19.html`) |
| 4 | 26/07/2026 | chassé-croisé (samedi 25 rouge), vols de voitures, carburant + péages, rouler à l'étranger (carte internationale) | ✅ archivée (`veille-auto-2026-07-26.html`) |
| 5 | 27/09/2026 | carburant en hausse (rentrée), assurance auto +5-6 % annoncés pour 2027, vol de voiture sans effraction (mouse jacking), délais de carte grise à la rentrée | ✅ archivée (`veille-auto-2026-09-27.html`) |
| 6 | 04/10/2026 | Wakam interdit de souscription (annonce du 29/09), téléphone au volant : suspension d'un mois expérimentée dans la Vienne (01/10), carburant : prix de la semaine et pénurie (17,9 % des stations au 04/10), fourrière : enlèvement à 135 € (en vigueur le 01/10) | ✅ archivée (`veille-auto-2026-10-04.html`) |
| 7 | 11/10/2026 | téléphone au volant : suspension du permis étendue à toute la France (instruction du 29/09, annonce du 02/10), PLF 2027 : TSCA 18 → 18,9 % sur les garanties facultatives, carburant (gazole 2,352 €/L, 16,0 % de ruptures), étude Leocare : 78 % réduisent d'autres dépenses | ✅ archivée (`veille-auto-2026-10-11.html`) |
| 8 | 18/10/2026 | vacances de la Toussaint (Bison Futé via Mappy), carburant (gazole 2,369 €/L, 17,6 % de ruptures), radar + FVA (règle du 16/02/2026 remise en avant), offres MAIF/Allianz pour électriques après le plan d'électrification du 15/10 | ✅ en ligne (`veille-auto.html`) |
| 9 | 01/11/2026 | baisse annoncée du gazole (12-18 c, 1er nov.), pneus hiver / loi Montagne (dossier « tarifs 2027 » retiré à la relecture : sources du 12/08 et du 03/10, prévision Facts & Figures déjà écartée en n°6), retours de la Toussaint | ✅ archivée (`veille-auto-2026-11-01.html`) |
| 10 | 08/11/2026 | gazole : baisse du 1er novembre visible dans les relevés (2,200 €/L le 07/11, -11,7 c sur 7 jours), budget 2027 : amendement du 30/10 supprimant la hausse de TSCA 18 → 18,9 %, puis rejet de la 1re partie le 04/11 (2 dossiers seulement : aucun autre fait daté de la semaine n'a pu être vérifié, Bison Futé n'avait rien publié pour le 11/11) | ✅ archivée (`veille-auto-2026-11-08.html`) |
| 11 | 15/11/2026 | gazole à 2,165 €/L le 14/11 et ruptures (401 stations, 19 % des stations du Grand Est le 12/11), budget 2027 : commission des finances du Sénat le 12/11, séance à partir du 20/11, vote le 09/12 (2 dossiers : rappel VW du 27/10 et faux PV par QR code écartés, faits antérieurs à la semaine ; aucune entrée nouvelle dans les flux institutionnels) | ✅ archivée (`veille-auto-2026-11-15.html`) |
| 12 | 22/11/2026 | budget 2027 : rapport général du Sénat du 19/11, la commission garde la hausse de TSCA 18 → 18,9 % (200 M€) et l'affecte aux départements pour les SDIS (amendement I-28), séance depuis le 20/11 ; LOA encadrée comme un crédit depuis le 20/11 (ordonnance 2025-880, TAEG et taux d'usure, contrats neufs seulement) ; carburants au 22/11 (gazole 2,134 €/L, -3,0 c sur 7 jours, SP95-E10 1,965 €/L) (Euro 7 du 29/11 écartée : fait de la semaine prochaine, sans lien avec l'assurance ; flux institutionnels vides) | ✅ archivée (`veille-auto-2026-11-22.html`) |
| 13 | 29/11/2026 | budget 2027 : le Sénat adopte en séance l'article 14 le 26/11 (TSCA 18 → 18,9 % sur les garanties facultatives, amendement I-28 : recette aux départements pour les SDIS), vote d'ensemble le 09/12 ; rapport recettes radars (23/11) : 947 M€ en 2025 dont 689 M€ forfaitaires et 258 M€ majorées, 220 M€ au désendettement ; Euro 7 applicable aux nouveaux types M1/N1 depuis le 29/11 ; carburants au 29/11 (gazole 2,062 €/L, -7,2 c sur 7 jours, même source) (garantie émeutes écartée : décret toujours pas publié, rien de daté cette semaine) | ✅ archivée (`veille-auto-2026-11-29.html`) |
| 14 | 06/12/2026 | contrôle technique : accord provisoire UE du 02/12 (visite tous les 2 ans maintenue, pas de contrôle annuel des plus de 10 ans, kilométrage enregistré, aides à la conduite et composants électriques contrôlés, transposition en 3 ans) ; Crit'Air : arrêté du 01/12 (JO du 03/12, en vigueur le 04/12), essence Euro 7 = Crit'Air 1, diesel Euro 7 = Crit'Air 2, délivrance retardée selon certificat-air.gouv.fr ; carburants au 06/12 (gazole 2,047 €/L, -1,6 c sur 7 jours, même source) (3 dossiers : malus des occasions au 01/01/2027 écarté, promulgation non vérifiée sur source officielle ; budget 2027 sans fait nouveau avant le vote du Sénat le 09/12 ; flux institutionnels : rien de lié à l'assurance auto) | ✅ archivée (`veille-auto-2026-12-06.html`) |
| 15 | 13/12/2026 | départs de Noël (prévisions Bison Futé du 10/12 pour le 18-24/12 : 23 et 24/12 chargés au départ d'Île-de-France et d'Auvergne-Rhône-Alpes, A13 Paris-Rouen fermée) ; #BienRentrer de la Prévention routière (11-13/12) et règles d'alcoolémie (service-public, vérifié le 27/08/2026) ; budget 2027 : adopté au Sénat le 09/12 (188-123), 49.3 sur la partie recettes le 11/12, maintien de la hausse de TSCA non confirmé à date ; carburants au 13/12 (gazole 1,998 €/L, -4,9 c sur 7 jours, même source) (fin d'exonération TSCA des électriques au 31/12/2026 écartée : aucune source officielle trouvée ; flux institutionnels vides) | ✅ archivée (`veille-auto-2026-12-13.html`) |
| 16 | 20/12/2026 | retours de Noël (prévisions Bison Futé du 18/12 pour le 23-27/12 : dimanche 27 difficile vers l'Île-de-France, A10 Orléans-Paris 11 h-22 h) ; budget 2027 définitivement adopté le 18/12 (rejet des dernières motions de censure, saisine du Conseil constitutionnel annoncée ; maintien de la hausse de TSCA 18 → 18,9 % toujours non confirmé sur source publique) ; conduite assistée Tesla : vote favorable des États membres au TCMV le 15/12 (niveau 2, conducteur responsable, décision de la Commission attendue) ; carburants au 20/12 (gazole 1,939 €/L, -5,9 c sur 7 jours, même source) (flux institutionnels vides ; malus 2027 écarté, aucun fait daté de la semaine) | ✅ archivée (`veille-auto-2026-12-20.html`) |
| 17 | 27/12/2026 | budget 2027 : hausse de TSCA 18 → 18,9 % **confirmée dans le texte définitif** (T.A. n° 413, article 54, ancien article 14 ; conventions dont l'échéance intervient à compter du 01/01/2027), six saisines du Conseil constitutionnel le 21/12 (n° 2026-919 DC), aucune ne vise l'article 54, décision et promulgation attendues ; contribution FGTI 6,50 → 8,50 € au 01/01/2027 ; retours du Nouvel An (calendrier Bison Futé 2027 : samedi 02/01 orange, rouge en Bourgogne-Est et Auvergne-Rhône-Alpes) ; contrôles renforcés des fêtes (22-31/12) et FVA ; carburants au 27/12 (gazole 1,951 €/L, +1,1 c sur 7 jours, même source) (malus CO2 2027 écarté : pas de fait daté de la semaine ; flux institutionnels : seul le quitus fiscal de Bercy, page inaccessible aux robots) | ✅ en ligne (`veille-auto.html`) |
| — | 25/10/2026 | pas d'édition publiée cette semaine-là | — |

> Règle tirée de l'édition n°6 : chaque dossier s'accroche à un fait daté de la semaine (lundi-dimanche). Vérifier la date de **première** publication d'une étude, pas celle de sa reprise : la prévision Facts & Figures, reprise le 02/10, datait du 21/09 et a été retirée après vérification.

> Aucune édition n'a été publiée entre le 26/07 et le 27/09/2026 (9 dimanches sans veille) : la routine autonome n'a apparemment pas traité ce chantier pendant cette période. À surveiller les prochains dimanches.

## Règles de conformité (rappel)
- Jamais : moto, « camion < 3,5 t », âge ≥ 23 comme minimum, prix 90 j à 290,16 €.
- Durées : voiture/camping-car 1-90 ; camion/PL/bus/remorque 1-15 ; voiturette 10-30.
- Prix uniquement publics (barème `tarifs.md`/`llms.txt`), jamais coûts/marges.
- Photos : licence commerciale libre uniquement, source créditée.
- Ton : informatif, sourcé, « écrit pour des humains » (pas de bourrage de mots-clés).
- **Éviter les tirets cadratins (—) en prose** (tell n°1 d'écriture IA) : préférer virgules/parenthèses. Éviter aussi les tics (« il est important de », « n'hésitez pas », « en somme »…).
