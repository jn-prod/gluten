# Réglementation et cadre institutionnel

Notes documentaires historiques. Vérifier les textes consolidés et décisions les plus récentes avant toute utilisation publique.

Les règles d'étiquetage vérifiées (seuils « sans gluten », avoine, allergènes, information hors préemballé, « épi barré ») sont des assertions sourcées dans [data/world-model/assertions.json](../data/world-model/assertions.json) ; elles priment sur ces notes.

## Traces de gluten en rayon (marché)

Relevé le 2026-11-16 dans Open Food Facts, produits vendus en France dont les ingrédients
sont complets. « Sans gluten dans la recette » : aucun gluten dans la liste des allergènes ;
parmi eux, ceux qui affichent une trace de gluten (« peut contenir »).

| Catégorie | Produits sans gluten dans la recette | Dont « peut contenir du gluten » |
| --- | --- | --- |
| Tous les produits | 233 194 | 20 039 (9 %) |
| Chocolats | 6 597 | 2 774 (42 %) |
| Glaces | 2 064 | 630 (31 %) |
| Soupes | 2 412 | 671 (28 %) |
| Chips et snacks salés | 2 430 | 567 (23 %) |
| Céréales du petit-déjeuner | 1 279 | 227 (18 %) |
| Gâteaux | 764 | 107 (14 %) |
| Riz | 1 733 | 208 (12 %) |
| Biscuits | 1 227 | 121 (10 %) |
| Sauces | 9 840 | 575 (6 %) |
| Pâtes | 1 351 | 59 (4 %) |
| Pains | 727 | 29 (4 %) |
| Yaourts | 5 698 | 186 (3 %) |
| Boissons végétales | 1 383 | 35 (3 %) |
| Compotes | 2 883 | 23 (1 %) |

Produits portant la mention sans gluten : 19 451 ; 572 d'entre eux affichent aussi une trace
de gluten (2,9 %), 974 un gluten dans les allergènes : erreurs de saisie ou amidon
de blé sans gluten, à ne pas lire comme des fraudes.

Les 14 allergènes réglementaires, même base (323 823 produits ; état mensuel dans
`_data/allergenes.json`, workflow « Observatoire du surcoût ») :

| Allergène | Dans la recette | En traces seulement | Total |
| --- | --- | --- | --- |
| Lait | 32,8 % | 8,0 % | 40,8 % |
| Gluten | 28,0 % | 6,2 % | 34,2 % |
| Soja | 11,5 % | 10,1 % | 21,6 % |
| Fruits à coque | 8,3 % | 12,3 % | 20,6 % |
| Œufs | 12,9 % | 7,3 % | 20,3 % |
| Moutarde | 3,7 % | 4,8 % | 8,5 % |
| Sésame | 2,2 % | 6,0 % | 8,3 % |
| Poisson | 4,8 % | 2,9 % | 7,7 % |
| Céleri | 2,7 % | 4,5 % | 7,3 % |
| Arachide | 1,7 % | 4,0 % | 5,7 % |
| Sulfites | 3,5 % | 1,4 % | 4,9 % |
| Crustacés | 1,3 % | 2,8 % | 4,0 % |
| Mollusques | 1,0 % | 2,2 % | 3,2 % |
| Lupin | 0,3 % | 0,8 % | 1,1 % |

Le gluten est le deuxième allergène des rayons, derrière le lait : un produit industriel sur
trois le contient ou peut en contenir. Les fruits à coque, le sésame et l'arachide sont
plus souvent en traces que dans la recette ; le gluten, comme le lait, est d'abord un
ingrédient.

Lecture (hypothèse à valider par Nicolas) : près d'un produit sans gluten par sa recette sur dix porte une
mention de traces, et jusqu'à quatre chocolats sur dix ; c'est la part des produits que la
mention de précaution retire au cœliaque sans dire si le risque est réel, ce que le
règlement européen en préparation doit encadrer. Un plancher, pas une mesure : les traces ne
sont saisies que si le contributeur les recopie.

Rappels (RappelConso, open data, relevé le 2026-11-16) : de 2021 à 2026, 663 rappels
alimentaires pour allergène non déclaré sur 14 085 (4,7 %), dont environ 74 pour le gluten,
troisième derrière les sulfites (107) et le lait (101) ; 8 à 18 par an ; un seul produit vendu
sans gluten rappelé pour du gluten (une bière, 2024-07-17) ; 6 rappels gluten imposés par
arrêté préfectoral, les autres volontaires. Classement par mots-clés sur le motif, relu sur un
échantillon, au moins un faux positif (farine de blé rappelée pour du lupin). Ce sont les
erreurs détectées et signalées, pas la contamination réelle : le label sans gluten tient, le
risque est dans les traces, au restaurant et à la cantine.

Par marque (Open Food Facts, relevé le 2026-11-16, produits vendus en France à ingrédients
saisis). Recette : part des produits avec gluten, qui dépend de la gamme. Précaution : part
des produits sans gluten dans la recette qui portent une mention de traces de gluten.

- 60 marques les plus présentes : précaution la plus haute chez Milka (53 % de 291), Knorr
  (49 % de 593), Maître Coq (33 %), Hema (26 %), Picard (21 % de 1 197) ; la plus basse chez
  Barilla (0 sur 141), Materne, Lipton, Andros, Yoplait (1 % ou moins), Fleury Michon (1,9 %),
  Herta (2,4 %), Ferrero (3,6 %). Marques de distributeur, entre 7,9 % et 15,6 % : Marque
  Repère 15,6, Monoprix 14,7, U 14,4, Casino 14,4, Auchan 12,5, Carrefour 12,2, Lidl 10,9,
  Aldi 8,6, Intermarché 7,9 (enseigne qui vend aussi sous d'autres marques).
- Même rayon, marques d'au moins 30 produits sans gluten dans la recette :

| Rayon | Précaution du rayon | Plus haute | Plus basse |
| --- | --- | --- | --- |
| Chocolats | 42 % de 6 597 | U 88 %, Auchan 81 %, Milka 71 %, Carrefour 69 % | Ferrero 5 %, Kinder 8 %, Côte d'Or 20 %, Lindt 23 % |
| Soupes | 28 % de 2 412 | Knorr 72 %, Liebig 71 % | Karine & Jeff 4 %, La Potagère 7 % |
| Plats préparés | 26 % de 11 534 | Liebig 71 %, Knorr 69 %, Marque Repère 45 % | Fleury Michon 9 %, Leader Price 25 % |
| Glaces | 31 % de 2 064 | Thiriet 76 %, Carrefour 71 %, Nestlé 56 % | Miko 5 %, Häagen-Dazs 6 %, Magnum 12 % |
| Céréales du petit-déjeuner | 18 % de 1 279 | Celnat 34 %, Quaker 29 % | Kellogg's 8 % |
| Biscuits et gâteaux | 15 % de 2 752 | Picard 63 %, U 26 % | Schär 0 %, Gerblé 2 % |
| Charcuterie | 9 % de 12 784 | Marque Repère 27 %, Madrange 19 % | Fleury Michon 0,2 %, Herta 1,6 % |
| Sauces | 6 % de 9 840 | Marque Repère 19 %, Auchan 17 % | Heinz et Bénédicta 0, Amora 0,5 % |

Lecture (hypothèse à valider par Nicolas) : dans un même rayon, la mention varie du simple au décuple, ce
que la recette n'explique pas : c'est un choix d'étiquetage ou d'organisation des lignes de
chaque fabricant, ce que le règlement européen sur « peut contenir » veut soumettre à une
évaluation du risque. Les marques de distributeur sont souvent plus prudentes que les marques
nationales du même rayon (chocolats, sauces, charcuterie) ; hypothèse non vérifiée : plusieurs
fabricants sous-traitants par gamme. Réserves : traces saisies seulement si recopiées par un
contributeur, saisie qui peut varier d'une marque à l'autre ; aucune étiquette vérifiée à la
main ; une marque d'un groupe peut être comptée deux fois (Knorr et Unilever).


## Textes en cours (marché)

Relevé le 2026-11-16, depuis les textes et les pages publiques des acteurs ; une source
secondaire est dite.

### France : proposition de loi n° 3231

| Point | Fait |
| --- | --- |
| Titre | « favorisant l'inclusion des personnes soumises à des restrictions alimentaires pour raisons médicales » |
| Auteure | Pascale Got (Socialistes et apparentés, opposition, 5ᵉ circonscription de la Gironde, députée de 2007 à 2017 et depuis 2024), seule, sans cosignataire |
| État | déposée le 2026-10-06, renvoyée à la commission des affaires économiques ; ni rapporteur, ni examen, ni inscription à l'ordre du jour |
| Art. 1, magasins | rayon ou signalétique « sans gluten » dans les magasins de plus de 400 m² ; recherche ou filtre par allergène dans la vente en ligne |
| Art. 2, cantine | menus pensés pour le plus grand nombre, allergènes affichés par composante, repas de l'élève à PAI adapté par retrait ou substitution, panier-repas seulement sur impossibilité motivée, formation des personnels (code rural, L. 230-5) |
| Art. 3, restaurants et loisirs | allergènes affichés plat par plat selon une nomenclature nationale, formation ; dans les lieux de loisirs, une alternative ou le droit d'apporter son repas sans frais |
| Art. 4, gage | taxe additionnelle à l'accise sur les tabacs, majoration de la dotation globale de fonctionnement (gage de forme, habituel aux propositions de loi) |
| Exposé des motifs | Assurance maladie (6 % des enfants allergiques), HAS (1 % de cœliaques, 700 000 personnes), loi italienne de 2005 ; une enfant cœliaque de 10 ans en « illustration concrète » ; ni association, ni pétition, ni rapport, ni consultation cités |
| Hors du texte | le remboursement ; aucun chiffre de prix |

Origine : non connue ; une famille de la circonscription est une hypothèse non vérifiée, rien
trouvé dans la presse locale. Le même jour, la députée dépose une proposition sur le recul du
trait de côte.

Droit existant à la cantine, que l'article 2 rendrait obligatoire : la décision-cadre du
Défenseur des droits n° 2023-227 du 2023-11-27, saisi de plusieurs réclamations, juge
qu'exclure de la cantine un enfant allergique ou intolérant, sans évaluer sa situation, est
une discrimination fondée sur l'état de santé. Elle recommande au ministre de l'Éducation
nationale d'appliquer la circulaire du 2021-02-10 sur le PAI, aux services départementaux de
former les équipes, aux collectivités d'accueillir avec un PAI et de retirer des règlements
le panier-repas imposé, à l'Association des maires de France un groupe de travail sur les
bonnes pratiques avec le Syndicat français des allergologues ; suites demandées sous trois
mois, non trouvées.

### Europe : la mention « peut contenir »

| Date | Étape | Source |
| --- | --- | --- |
| 2011 | l'art. 36 du règlement 1169/2011 habilite la Commission à encadrer la mention de traces ; elle n'en use pas, faute de seuils | règlement |
| 2020 | questions écrites de Sylwia Spurek (S&D, Pologne), puis avec d'autres eurodéputés dont Biljana Borzan : des règles harmonisées, une mention fondée sur une évaluation du risque ; la Commission répond qu'en attendant, l'exploitant décide et ne doit pas tromper, et qu'elle suit les travaux du Codex | question (PDF du Parlement) ; réponse d'après Food Compliance International, page du Parlement non lue |
| 2020-2025 | sept consultations d'experts FAO/OMS sur les doses de référence | FAO |
| 2024-05 | AOECS, observatrice au Codex, et l'ICC réagissent au document de travail à Budapest (comité des méthodes d'analyse) | AOECS |
| 2024-09 | avant la 48ᵉ session du comité de l'étiquetage (Québec) : le gluten est « ignoré » des premières propositions ; AOECS demande d'y inclure toutes les céréales à gluten et de tenir compte du seuil de 20 mg/kg | AOECS |
| 2025 | groupe de travail électronique présidé par les États-Unis, coprésidé par l'Australie et le Royaume-Uni ; consultations en avril et octobre 2025 | invitation du Codex |
| 2026-02-04 | la Commission annonce un règlement d'exécution (initiative 16653, PLAN/2025/2837) ; projet de règlement et avis du public à venir, adoption prévue au 4ᵉ trimestre 2027 | API Have your say |
| 2026-05 | 49ᵉ session du comité de l'étiquetage (Ottawa) : lignes directrices arrêtées, céréales à gluten incluses ; AOECS (Floris van Overveld), EFA pour les allergiques, Celiac Disease Foundation et Celiac Canada présentes | AOECS, EFA, CDF |
| 2026-07-07 | adoption par la Commission du Codex (49ᵉ session, Genève), en annexe de la norme d'étiquetage CXS 1-1985 | FAO |
| 2026 | la Commission saisit l'EFSA de la validité des doses de référence pour la population européenne et des quantités de référence ; avis attendu au 2028-07-31 | FoodTimes, d'après Allergen Bureau ; date de saisine non trouvée |

Ce que disent les lignes directrices du Codex (d'après la FAO, AOECS et la CDF ; le texte
lui-même n'a pas été lu) : la mention n'est permise qu'après des mesures de maîtrise et une
évaluation du risque qui montre un risque résiduel au-dessus d'un niveau d'action ; elle ne
remplace pas les bonnes pratiques ; « peut contenir » reste la formule. Pour le gluten : dose
de référence de 4 mg de gluten par prise, toutes céréales à gluten cumulées ; un produit qui
porte la mention ne peut pas se dire sans gluten ; l'avoine n'en demande pas. AOECS précise
que les 4 mg par prise et les 20 mg/kg du « sans gluten » ne se comparent pas. Le texte du
Codex est volontaire : il ne s'applique qu'une fois repris par les États ou l'UE.

Lecture (hypothèse à valider par Nicolas) : la mobilisation existe, mais à l'international et chez les
fédérations : AOECS a fait entrer le gluten dans un texte qui l'ignorait, et EFA porte les
allergiques. Aucun élu français, député ou eurodéputé, n'apparaît, et l'AFDIAG n'est pas
nommée. La date de 2027 tient mal : l'avis de l'EFSA est attendu en juillet 2028, et la
Commission en a besoin pour fixer les seuils européens. La prochaine prise est l'avis du
public sur le projet, à sa publication, quatre semaines en général.
