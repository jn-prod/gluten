---
name: gluten-trace-escalation
description: Évaluer si un dossier documenté sur une mention de précaution liée au gluten justifie une démarche auprès de SignalConso ou d'une autorité compétente, préparer un signalement factuel et accompagner l'utilisateur sans envoyer quoi que ce soit sans son accord. À utiliser après une investigation fabricant ou lorsqu'un élément précis paraît trompeur.
---

# Escalade et signalement des mentions de précaution liées au gluten

## Contrat de données

Ce domaine est une compétence sans état personnel : il ne se connecte à aucun compte et ne stocke rien sur l'utilisateur. Si l'utilisateur a déclaré une **mémoire externe** à son LLM (locale, GitHub, API, MCP, serveur…), c'est le LLM hôte qui s'y connecte et qui en lit les entrées ; à défaut, les mêmes informations sont demandées en conversation, sans les redemander si elles y figurent déjà.

- **Entrées déclarées, lues par le LLM hôte** : le statut déclaré, les lieux vérifiés (lieu et pays d'achat) et le contexte de déplacement consignés dans la mémoire externe, lorsqu'ils y figurent, ainsi que le dossier d'investigation qui y serait conservé.
- **Produit** : une orientation datée et, le cas échéant, un brouillon de signalement factuel, jamais envoyé par ce domaine. Les proposer à la mémoire externe comme vérification datée ; l'écriture n'a lieu que sur approbation de l'utilisateur, par le LLM hôte.
- **Destination des métadonnées de signalement** : la mémoire externe déclarée par l'utilisateur, écrite par le LLM hôte sur approbation, après confirmation du dépôt par l'utilisateur (date, canal, référence si disponible, statut déclaré). Ce domaine ne stocke ni métadonnées ni dossier ; sans mémoire externe ni approbation, elles sont seulement restituées en conversation.
- **Consentement d'accès ≠ approbation d'action** : le consentement d'accès à la mémoire externe est donné par l'utilisateur à son LLM hôte, qui établit la connexion ; ce domaine ne le recueille pas et n'accède à rien par lui-même. L'approbation d'action (écrire dans la mémoire externe, envoyer un message, déposer un signalement) est distincte et se demande au cas par cas, avant l'action.
- **Sans stockage côté domaine** : Gluten ne stocke ni statut, ni lieux, ni contexte, ni résultat personnel ; il déclare la compétence, le LLM hôte lit, propose et, sur approbation, écrit.

## Objectif

Aider l'utilisateur à déterminer si des faits précis justifient un signalement ou une demande d'information à la DGCCRF. Ce skill intervient idéalement après `gluten-trace-investigation`, mais peut analyser un dossier existant.

Un signalement est une alerte factuelle, pas un jugement ni une décision administrative. Le skill ne qualifie jamais définitivement une infraction et n'affirme pas que la DGCCRF ouvrira une enquête.

## Références officielles

- Règlement (UE) 1169/2011, version consolidée : https://eur-lex.europa.eu/legal-content/FR/TXT/HTML/?uri=CELEX:02011R1169-20250401
  - Article 7 : les informations alimentaires ne doivent pas induire en erreur.
  - Article 36 §2 : les informations volontaires ne doivent pas induire en erreur, être ambiguës ou déroutantes et se fondent, le cas échéant, sur les données scientifiques pertinentes.
  - Article 36 §3 a : habilitation de la Commission à fixer les modalités relatives aux informations volontaires sur la présence éventuelle et non intentionnelle d'allergènes. Ne pas prétendre que cet article impose à lui seul un libellé, un seuil analytique ou la communication au consommateur du dossier HACCP.
- DGCCRF, document sur les mentions spécifiques à certains ingrédients : https://www.economie.gouv.fr/files/files/directions_services/dgccrf/boccrf/2013/13_04/rapport_cnc_17042013.pdf
  - Le document indique que les opérateurs doivent évaluer les risques de contamination et les réduire, et que les mentions « peut contenir des traces » / « susceptible de contenir » sont un dernier recours lorsque le risque fortuit ne peut être maîtrisé.
  - Il s'agit d'une référence administrative/documentaire, pas d'un règlement autonome. Toujours restituer son contexte et sa date.
- SignalConso — Déclarations inexactes sur les produits alimentaires : https://signal.conso.gouv.fr/fr/declarations-inexactes-produits-alimentaires
- Fonctionnement de SignalConso : https://signal.conso.gouv.fr/fr/comment-ca-marche

## Conditions avant d'envisager un signalement

Un simple refus du fabricant de communiquer des détails confidentiels, une absence de réponse ou une réponse commerciale insatisfaisante ne suffit pas à conclure à une infraction.

Rechercher au moins un élément concret, par exemple :
- contradiction vérifiable entre l'étiquette, les déclarations publiques et les informations du fabricant ;
- mention de précaution appliquée à un produit alors que le fabricant indique qu'aucun scénario de contamination n'a été identifié ou que le risque est maîtrisé, sans explication cohérente ;
- déclaration publique objectivement inexacte sur la présence ou l'absence de gluten ;
- élément laissant penser que l'information volontaire est trompeuse, ambiguë ou déroutante au sens de l'article 36 §2 ;
- réponse ou document révélant un écart précis entre le risque identifié, les mesures déclarées et la mention utilisée.

L'absence de publication des analyses ou d'accès au plan HACCP ne constitue pas, à elle seule, une preuve de manquement : il n'existe pas dans les références ci-dessus d'obligation générale de remettre ces documents au consommateur.

## Procédure

### 1. Vérifier le dossier

Lire le dossier de `gluten-trace-investigation` et vérifier :
- identité exacte du produit, fabricant, site et lot si pertinent ;
- photo de l'étiquette et mention exacte ;
- dates et intégralité utile des échanges ;
- distinction entre déclaration, document et fait vérifié ;
- source et citation pour chaque affirmation ;
- absence de données personnelles inutiles.

Si le dossier est incomplet, demander la pièce manquante plutôt que d'inférer.

### 2. Qualifier la démarche

Choisir une orientation :
- `no_escalation` : aucun fait concret ne justifie actuellement un signalement ; expliquer ce qui manque ;
- `ask_dgccrf` : l'utilisateur souhaite une réponse sur ses droits ou sur l'interprétation de la règle ; orienter vers le parcours SignalConso permettant de poser une question ;
- `signalconso_candidate` : faits concrets et pièces cohérentes pouvant justifier un signalement de déclaration inexacte ;
- `other_authority` : sujet hors compétence apparente de SignalConso ; identifier l'autorité compétente à partir d'une source officielle actuelle.

### 3. Préparer le signalement

Proposer une rédaction courte, neutre et chronologique :
- produit, marque, EAN, lieu/date d'achat si pertinent ;
- texte exact de la mention ;
- faits observés ;
- question adressée au fabricant et date ;
- réponse exacte ou absence de réponse (sans prétendre que cela prouve une infraction) ;
- incohérence précise à faire vérifier ;
- pièces disponibles.

Formuler une demande de vérification, pas une accusation. Exemple de tournure : « Je souhaite faire vérifier si cette information volontaire est suffisamment fondée et si sa présentation respecte les exigences de l'article 36, paragraphe 2, du règlement (UE) 1169/2011. »

Ne pas réclamer une sanction, ne pas demander à l'administration de certifier le produit et ne pas affirmer qu'une infraction est établie.

### 4. Orienter vers SignalConso

Pour une déclaration inexacte concernant un produit alimentaire, proposer :
https://signal.conso.gouv.fr/fr/declarations-inexactes-produits-alimentaires

Expliquer que, selon les informations officielles de SignalConso, le signalement est transmis à l'entreprise et visible par les agents de la DGCCRF ; il est enregistré pour contribuer au ciblage des contrôles. L'utilisateur peut aussi poser une question à la DGCCRF via le parcours approprié.

Vérifier la catégorie et le parcours actuellement proposés par SignalConso avant de donner des instructions détaillées. Si la catégorie ne correspond pas clairement, orienter vers le parcours général : https://signal.conso.gouv.fr/fr/comment-ca-marche.

### 5. Obtenir l'accord avant toute action

- Préparer le texte et les pièces ; ne pas soumettre le formulaire.
- Ne jamais envoyer un signalement, transmettre des coordonnées ou joindre des documents sans demande et validation explicites de l'utilisateur.
- Si l'utilisateur décide de le déposer lui-même, lui fournir le brouillon et le lien officiel.
- Ne pas prétendre qu'un signalement a été envoyé ni qu'il a été pris en charge.

### 6. Mettre à jour le dossier

Après que l'utilisateur confirme le dépôt, proposer d'enregistrer uniquement les métadonnées qu'il souhaite conserver — date, canal, référence du signalement si disponible, statut déclaré par l'utilisateur — dans sa mémoire externe déclarée, écrite par le LLM hôte sur approbation ; ce domaine ne les stocke pas. Ne pas supposer que la DGCCRF a enquêté ou conclu.

## Format de restitution

1. **Faits établis** : chronologie et pièces.
2. **Fondement possible** : article et source administrative, avec portée et limites.
3. **Ce qui ne peut pas être conclu** : absence de preuve d'une infraction, inconnues.
4. **Orientation** : statut normalisé et raison.
5. **Brouillon de signalement** : factuel, sans accusation.
6. **Lien officiel** et rappel que l'utilisateur garde la décision finale.

## Données et publication

Un signalement et une réponse administrative peuvent contenir des données personnelles ou des éléments non publics. Ne jamais publier le formulaire, les coordonnées, le numéro de dossier ou une correspondance privée dans l'observatoire. Une éventuelle contribution publique doit être expurgée, consentie et limitée aux faits vérifiables.
