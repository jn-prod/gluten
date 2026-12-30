---
name: gluten-trace-investigation
description: Investiguer une mention de précaution concernant le gluten (« peut contenir », « traces de », « fabriqué dans un atelier qui utilise… »), comprendre le risque de contamination croisée, interroger le fabricant et produire un dossier factuel réutilisable. À utiliser lorsqu'un produit est évité à cause d'une telle mention ou que l'utilisateur veut en vérifier la justification.
---

# Investigation des mentions de précaution liées au gluten

## Contrat de données

Ce domaine est une compétence sans état personnel : il ne se connecte à aucun compte et ne stocke rien sur l'utilisateur. Si l'utilisateur a déclaré une **mémoire externe** à son LLM (locale, GitHub, API, MCP, serveur…), c'est le LLM hôte qui s'y connecte et qui en lit les entrées ; à défaut, les mêmes informations sont demandées en conversation, sans les redemander si elles y figurent déjà.

- **Entrées déclarées, lues par le LLM hôte** : le statut déclaré, les lieux vérifiés (lieu et pays d'achat, produits déjà vérifiés) et le contexte de déplacement consignés dans la mémoire externe, lorsqu'ils y figurent, ainsi que tout dossier d'investigation antérieur qui y serait conservé.
- **Produit** : une investigation datée (faits, déclarations du fabricant, inconnues, statut normalisé) et le dossier structuré correspondant. Les proposer à la mémoire externe comme vérification datée ; l'écriture n'a lieu que sur approbation de l'utilisateur, par le LLM hôte.
- **Destination du dossier d'investigation** : la mémoire externe déclarée par l'utilisateur, écrite par le LLM hôte sur approbation. Ce domaine ne stocke aucun dossier ; sans mémoire externe ni approbation, le dossier est seulement restitué en conversation. Une éventuelle publication est un acte séparé, expurgé et consenti (voir « Vie privée et sécurité »).
- **Consentement d'accès ≠ approbation d'action** : le consentement d'accès à la mémoire externe est donné par l'utilisateur à son LLM hôte, qui établit la connexion ; ce domaine ne le recueille pas et n'accède à rien par lui-même. L'approbation d'action (écrire dans la mémoire externe, envoyer un message, déposer un signalement) est distincte et se demande au cas par cas, avant l'action.
- **Sans stockage côté domaine** : Gluten ne stocke ni statut, ni lieux, ni contexte, ni résultat personnel ; il déclare la compétence, le LLM hôte lit, propose et, sur approbation, écrit.

## Objectif et limites

Établir ce qui est connu, ce qui est déclaré par le fabricant et ce qui reste inconnu au sujet d'un risque de présence fortuite de gluten. La mention n'est ni une preuve qu'une contamination s'est produite, ni une preuve que le produit est dangereux à chaque lot. Son absence n'est pas une garantie d'absence de contamination.

Ne jamais conclure qu'un produit est sûr pour une personne cœliaque à partir d'une réponse commerciale, d'une fiche produit, d'une analyse isolée ou de l'absence de mention. Ne jamais conseiller de consommer le produit. Le verdict porte sur le niveau de justification disponible, pas sur l'innocuité clinique du produit.

## Référentiel à consulter

1. Lire les assertions à jour dans https://gluten.nicolasjouanno.com/world-model.json.
2. Examiner en priorité :
   - `etiquetage.peut-contenir.habilitation` : article 36 §3 a du règlement (UE) 1169/2011 ;
   - `etiquetage.information-volontaire.exigences` : exigences de l'article 36 §2 ;
   - `etiquetage.allergenes.cereales-gluten` et `etiquetage.allergenes.mention-obligatoire` : allergènes et présence intentionnelle ;
   - toute assertion pertinente ajoutée ultérieurement sur l'article 7 et les mentions de précaution.
3. Lire la position administrative DGCCRF référencée dans le world model : les mentions de type « peut contenir » / « traces de » sont présentées comme un dernier recours lorsque le risque de contamination fortuite ne peut pas être maîtrisé. Vérifier la date, le contexte et la portée du document ; ne pas transformer une doctrine administrative en disposition législative.
4. Texte européen : https://eur-lex.europa.eu/legal-content/FR/TXT/HTML/?uri=CELEX:02011R1169-20250401.
5. Pour le parcours d'escalade éventuel, utiliser le skill `gluten-trace-escalation`. Ne pas effectuer de signalement sans validation explicite.

## Procédure

### 1. Identifier le produit et la mention

Recueillir si disponibles :
- nom exact, marque, gamme et variante ;
- code EAN/GTIN ;
- pays de commercialisation et lieu d'achat ;
- photo lisible du recto, de la liste d'ingrédients et de la mention ;
- transcription exacte de la mention, sans la paraphraser ;
- numéro de lot et date de durabilité, uniquement si utiles à une investigation de lot.

Distinguer une mention sur l'emballage d'une information issue d'un site marchand ou d'une base collaborative. Une photo partielle ou illisible doit être signalée comme telle.

### 2. Qualifier la situation

Distinguer explicitement :
- ingrédient contenant volontairement du gluten (ce n'est pas une simple trace) ;
- allergène déclaré dans la liste des ingrédients ;
- présence fortuite possible / mention de précaution ;
- information générique du fabricant non rattachée au produit ou au site ;
- information inconnue.

Ne pas confondre blé et gluten, ni maladie cœliaque et allergie au blé. Si la mention concerne plusieurs allergènes, limiter l'analyse au gluten demandé et signaler la portée plus large.

### 3. Rechercher des éléments publics

Rechercher sur les sources du fabricant, fiches techniques publiques, FAQ et documents de certification :
- sites et lignes de fabrication partagés ;
- étapes de réception, stockage, transport, production et conditionnement ;
- séparation des flux et prévention des mélanges ;
- procédures de nettoyage et validation de leur efficacité ;
- contrôles environnementaux ou analyses du produit fini ;
- périmètre, fréquence, méthode et laboratoire des analyses ;
- différence éventuelle entre sites, recettes, formats ou lots.

Consigner l'URL, la date de consultation, l'extrait pertinent et la nature de la source. Une absence d'information publique n'est pas une preuve d'absence de mesure.

### 4. Préparer une demande au fabricant

Rédiger un message factuel, poli et précis. Demander :
1. À quel danger ou scénario de contamination la mention répond-elle pour cette référence et ce site ?
2. La présence potentielle est-elle liée à une ligne, un équipement, un stockage, un transport ou un fournisseur partagé ?
3. Une analyse de risques documentée couvre-t-elle ce scénario ?
4. Quelles mesures de prévention et de maîtrise sont appliquées (séparation, nettoyage, validation, contrôles) ?
5. Des analyses de gluten sont-elles effectuées ? Si oui, préciser leur périmètre, fréquence, méthode, laboratoire, limites de détection/quantification et représentativité des lots.
6. La mention s'applique-t-elle à tous les lots et sites, ou à une situation particulière ?
7. Qu'est-ce qui empêche aujourd'hui le fabricant de maîtriser suffisamment ce risque pour retirer la mention ?

Ne pas exiger la divulgation d'un secret industriel ou d'un dossier HACCP complet. Demander des éléments de synthèse permettant de comprendre le fondement de la mention. Ne pas demander une garantie absolue.

Ne jamais envoyer le message sans accord explicite de l'utilisateur. Si aucun outil d'envoi n'est disponible, fournir un brouillon prêt à copier.

### 5. Analyser la réponse

Classer chaque élément comme :
- **déclaration du fabricant** : affirmation reçue, non vérifiée indépendamment ;
- **document fourni** : document daté dont le périmètre est décrit ;
- **fait vérifié indépendamment** : corroboré par une source distincte ;
- **inconnu / non communiqué** : information non fournie ;
- **contradiction** : deux éléments incompatibles, avec leurs sources.

Évaluer séparément :
- existence d'un scénario de contamination plausible ;
- adéquation des mesures de maîtrise décrites ;
- adéquation des contrôles et de leur représentativité ;
- lien entre les éléments et le produit/site/lot concerné ;
- cohérence entre la réponse et la mention.

Ne pas considérer qu'une analyse ponctuelle négative démontre l'absence de risque sur tous les lots. Ne pas comparer des résultats sans vérifier unité, méthode, matrice, limite analytique et échantillonnage.

### 6. Produire une conclusion proportionnée

Utiliser l'un des statuts :
- `documented_risk` : scénario et éléments de maîtrise/contrôle documentés ; cela ne signifie pas que chaque lot est contaminé ;
- `plausible_risk` : scénario crédible mais dossier incomplet ;
- `insufficient_information` : éléments trop faibles ou trop génériques pour évaluer la justification ;
- `potentially_misleading` : incohérence précise susceptible de rendre l'information trompeuse, à faire vérifier ; ce n'est pas une qualification juridique définitive ;
- `resolved` : réponse complémentaire ou changement documenté ayant résolu la question ;
- `pending` : attente de réponse.

Ne jamais employer « mention abusive », « fraude » ou « produit sûr » sans preuve et qualification appropriées. « Aucune justification communiquée » ne signifie pas « aucune justification existante ».

### 7. Constituer le dossier

Produire un objet conforme à `schemas/trace-investigation.schema.json` si le fichier est disponible. À défaut, reprendre les champs décrits ci-dessous. Inclure les sources, dates, pièces, questions, réponses et statut. N'inclure aucune donnée personnelle superflue.

Destination du dossier : la mémoire externe déclarée par l'utilisateur, écrite par le LLM hôte sur approbation ; ce domaine ne le stocke pas. Le dossier doit séparer les éléments publics et privés. Ne pas verser automatiquement les courriels privés, noms de salariés, coordonnées ou pièces confidentielles à l'observatoire public. Préparer une version expurgée et demander le consentement avant toute publication.

## Format de restitution

1. **Produit et mention** : référence et transcription exacte.
2. **Ce que les sources établissent** : faits sourcés et dates.
3. **Ce que le fabricant déclare** : citations courtes, datées et attribuées.
4. **Inconnues** : informations manquantes, sans les transformer en faits négatifs.
5. **Évaluation** : statut normalisé, raisons et limites.
6. **Prochaine étape** : question complémentaire, attente ou proposition d'utiliser `gluten-trace-escalation`.
7. **Dossier structuré** : JSON conforme au schéma.

## Vie privée et sécurité

- Minimiser les données personnelles et ne pas collecter de données de santé.
- Ne pas publier de correspondance privée sans consentement explicite et expurgation.
- Ne pas attribuer d'intention au fabricant.
- Ne pas présenter une analyse documentaire comme une expertise de sécurité alimentaire.
- Pour une personne cœliaque, rappeler que cette investigation ne permet pas de lever une précaution individuelle ni de recommander la consommation.
