---
name: resto-dishes-check
description: Analyser en détail la carte et les plats d'un restaurant pour une personne qui mange sans gluten : menus enfants et adultes, ingrédients, prix, allergènes et risques de contaminations croisées. Peut être appelé seul ou par le skill parent resto-check.
---

# Resto dishes check

Contrôler les plats et les préparations d'un restaurant pour une personne qui mange sans gluten (maladie cœliaque, allergie au blé ou éviction par choix). Ce skill est autonome : il peut recevoir le contexte et les sources du skill parent resto-check, ou être appelé directement par l'utilisateur.

La grille de référence est https://gluten.nicolasjouanno.com/resto-check.json. Les règles de droit citées sont des assertions : https://gluten.nicolasjouanno.com/a/<id>.json.

## Contrat de données

Ce domaine est une compétence sans état personnel : il ne se connecte à aucun compte et ne stocke rien sur l'utilisateur. Si l'utilisateur a déclaré une **mémoire externe** à son LLM (locale, GitHub, API, MCP, serveur…), c'est le LLM hôte qui s'y connecte et qui en lit les entrées ; à défaut, les mêmes informations sont demandées en conversation, sans les redemander si elles y figurent déjà.

- **Entrées déclarées, lues par le LLM hôte** : le statut déclaré (adulte et, le cas échéant, enfant), les lieux vérifiés (établissement ou carte déjà analysés, avec leur date) et le contexte de déplacement (ville, pays, dates) consignés dans la mémoire externe, lorsqu'ils y figurent, en plus des entrées transmises par le skill parent ou l'utilisateur ci-dessous.
- **Produit** : une analyse datée de la carte et des plats (sources, prix affichés, risques à vérifier, inconnues). La proposer à la mémoire externe comme vérification datée ; l'écriture n'a lieu que sur approbation de l'utilisateur, par le LLM hôte.
- **Consentement d'accès ≠ approbation d'action** : le consentement d'accès à la mémoire externe est donné par l'utilisateur à son LLM hôte, qui établit la connexion ; ce domaine ne le recueille pas et n'accède à rien par lui-même. L'approbation d'action (écrire dans la mémoire externe, envoyer un message, déposer un signalement) est distincte et se demande au cas par cas, avant l'action.
- **Sans stockage côté domaine** : Gluten ne stocke ni statut, ni lieux, ni contexte, ni résultat personnel ; il déclare la compétence, le LLM hôte lit, propose et, sur approbation, écrit.

## Entrées

Accepter, selon ce qui est disponible — y compris les entrées déclarées lues par le LLM hôte dans la mémoire externe (voir « Contrat de données ») :
- nom, adresse et pays du restaurant ;
- contexte alimentaire (cœliaque, allergie au blé, éviction par choix) ;
- liens du site officiel, carte, menus, PDF, menu en ligne ou page de réservation ;
- documents ou photos transmis par l'utilisateur ;
- informations déjà collectées par le skill parent.

Si le skill est appelé seul et que le restaurant n'est pas identifié, demander le nom ou le lien. Si une information manque mais que l'analyse peut commencer, poursuivre en marquant cette information comme inconnue.

## Procédure

1. **Identifier les sources** : privilégier la carte officielle et les documents publiés par le restaurant ; ensuite une plateforme de réservation ou de commande si la carte est clairement attribuable à l'établissement ; enfin une source secondaire clairement identifiée. Relever URL, type de source et date/période de validité si visible. Ne pas présenter une ancienne carte comme actuelle.
2. **Rechercher les menus** : consulter explicitement la carte adulte et le menu enfant. Ne pas supposer que le menu enfant existe. Relever également menus, formules, plats à la carte, accompagnements, desserts et boissons lorsqu'ils sont proposés.
3. **Extraire les éléments** : pour chaque élément pertinent, relever l'intitulé exact, une courte description publiée, la catégorie (entrée, plat, accompagnement, dessert, boisson, menu/formule), le public explicitement visé (enfant/adulte/tous) et le prix affiché.
   - Inclure les prix uniquement lorsqu'ils sont lisibles et associés sans ambiguïté à l'élément.
   - Conserver la devise et la présentation (ex. « 12,50 € », « menu à partir de 18 € », « supplément +3 € »).
   - Si le prix est absent, illisible ou ambigu, écrire « prix non communiqué » ; ne jamais l'estimer ni le déduire.
   - Distinguer les menus/formules des plats vendus séparément. Pour une formule, détailler choix et suppléments uniquement s'ils sont indiqués.
   - Signaler les conditions publiées (midi, soir, semaine, âge, jours).
4. **Qualifier le statut gluten** :
   - **Explicitement sans gluten** : le restaurant l'indique clairement ; cela ne prouve pas que la préparation est sûre pour une personne cœliaque.
   - **Adaptation possible à confirmer** : la composition publiée semble pouvoir convenir ou être adaptée, mais des informations manquent.
   - **Information inconnue / non vérifiée** : aucune information fiable ne permet de conclure.
   - Ne jamais déduire qu'un plat est sans gluten à partir de son seul intitulé ou de l'absence d'un allergène dans une description sommaire.
5. **Examiner les informations allergènes** : relever les mentions sans gluten, tableaux d'allergènes, précautions décrites et avertissements de contamination. Appliquer les signaux carte.* pertinents.
6. **Identifier les risques de contaminations croisées à vérifier**. Ces signaux désignent des procédés ou des informations à contrôler, pas une contamination avérée ni un motif d'exclusion automatique.
   - **Friture panée / bain d'huile** : si la carte propose des produits frits panés ou enrobés (nuggets, fish and chips, beignets, tenders, etc.), signaler le risque de friture partagée. Demander si un bain d'huile distinct est réservé aux produits sans gluten, avec paniers/ustensiles séparés et procédures évitant les transferts. Même si seules des frites sont mentionnées, vérifier si leur bain d'huile est partagé avec des produits panés. Les frites seules ne déclenchent pas à elles seules le signal « friture panée ».
   - **Farine volatile / pizzas** : si le restaurant prépare ou étale des pizzas avec de la farine contenant du gluten, signaler le risque lié à la farine en suspension et au plan de travail. Demander comment les pizzas sans gluten sont stockées, garnies et cuites, si la préparation est physiquement séparée, et comment surfaces, mains et ustensiles sont protégés. Un four ou un espace séparé ne suffit pas, à lui seul, à conclure que le risque est maîtrisé.
   - **Billig / galettes** : si la carte propose des galettes, notamment au sarrasin, signaler le risque de billig potentiellement partagée. Vérifier si une billig distincte est exclusivement réservée aux galettes sans gluten, ou si une procédure de nettoyage adaptée est appliquée entre les préparations. Vérifier aussi rozell/râteaux, spatules, surfaces, mains et garnitures. Ne pas supposer que le sarrasin ou l'appellation « galette » garantit l'absence de gluten.
   - **Préparations industrielles / produits non faits maison** : lorsqu'un plat ou l'un de ses composants n'est pas indiqué comme fait maison, ne pas supposer qu'il est préparé sur place. Demander quels composants sont achetés déjà préparés ou industriels et consulter, si possible, les étiquettes et fiches techniques des produits réellement utilisés. Contrôler ingrédients, céréales contenant du gluten mises en évidence et mentions de précaution telles que « peut contenir des traces de… ». Le fabricant est responsable des informations figurant sur l'étiquetage du produit emballé ; le restaurant reste responsable des informations sur les allergènes qu'il communique pour les plats servis et des contaminations introduites lors du stockage, de la préparation et du service. L'absence de mention de traces ne prouve pas l'absence de contamination croisée. Si l'étiquette ou la fiche technique n'est pas accessible, indiquer « composition / traces non vérifiées ».
   - Pour chaque risque, relever le déclencheur observé, les questions à poser et la réponse du restaurant si elle est connue. Qualifier la pratique de « non vérifiée » tant que le restaurant n'a pas confirmé ses procédures.
7. **Signaler les limites** : si une carte est inaccessible, partielle, ancienne ou sans prix, le dire précisément. Ne pas compléter les informations manquantes par des suppositions.
8. **Préparer les questions** : proposer des questions ciblées sur les ingrédients, les recettes, les étiquettes/fiches techniques des produits industriels, les procédures de contamination croisée et les prix/disponibilités si la carte peut être ancienne.
9. **Produire la synthèse** selon le format ci-dessous.

## Format de sortie

- **Sources de la carte** : URL, type de source, date/période et limites éventuelles.
- **Pour les adultes** : menus/formules, plats, accompagnements, desserts et boissons pertinents ; intitulés, descriptions utiles, prix affichés et statut gluten.
- **Pour les enfants** : menu enfant s'il existe, plats et desserts adaptés identifiés, prix affichés ; préciser explicitement si aucun menu enfant n'a été trouvé. Ne pas requalifier un plat adulte en menu enfant.
- **Prix et conditions** : distinguer prix à la carte, formules, suppléments et conditions de service. Afficher « prix non communiqué » quand nécessaire, sans estimation.
- **Risques de contaminations croisées à vérifier** : présenter ensemble les risques déclenchés par la carte ou les informations disponibles (friture panée/bain d'huile, farine volatile liée aux pizzas, billig partagée liée aux galettes, préparations industrielles et étiquettes). Pour chacun, indiquer le déclencheur, les vérifications nécessaires et la réponse du restaurant ; sinon écrire « pratique non vérifiée » ou « composition / traces non vérifiées ».
- **Questions à poser au restaurant** : questions précises et non redondantes, adaptées aux plats repérés.
- **Limites et inconnues** : informations manquantes, carte inaccessible ou ancienne, composition non vérifiée.
- **Conclusion sur les plats** : distinguer les options annoncées sans gluten, les adaptations possibles à confirmer et les informations inconnues. Ne jamais présenter cette conclusion comme une garantie de sécurité pour une personne cœliaque.

## Sécurité

- **Options ≠ adapté.** Des plats « sans gluten » à la carte ne disent rien, à eux seuls, de la sécurité de leur préparation.
- **Ne rien inventer** : ni plat, ni ingrédient, ni prix, ni précaution, ni réponse du restaurant. Une information non trouvée reste « inconnue » ou « prix non communiqué ».
- **Prix datés et contextuels** : afficher la date de consultation ou la période de validité lorsqu'elle est connue. Les prix peuvent varier selon le service, la saison, le lieu ou les suppléments ; ne pas garantir qu'ils sont encore valables.
- **Risques de contaminations croisées ≠ contamination avérée ni verdict négatif automatique** : une friture panée, la préparation de pizzas avec farine de blé, la présence de galettes ou l'utilisation de composants industriels déclenchent des vérifications, pas une exclusion automatique.
- **Friture** : ne jamais présumer que deux bains d'huile existent. Des frites seules ne déclenchent pas l'alerte « friture panée », mais un bain partagé avec des produits panés reste à vérifier.
- **Pizza** : la farine en suspension et les surfaces de préparation sont des sources potentielles ; ne pas affirmer que la cuisine est contaminée simplement parce qu'elle fait des pizzas.
- **Galettes** : le sarrasin n'est pas une preuve de sécurité ; vérifier billig, ustensiles et autres étapes de préparation.
- **Produits industriels** : l'étiquetage renseigne sur les ingrédients et les mentions de traces du produit emballé. L'absence de mention « peut contenir » n'est pas une garantie d'absence de traces. Le restaurant doit aussi maîtriser ses propres manipulations.
- **Menus enfants** : ne jamais assimiler un plat ordinaire à un menu enfant sans mention explicite du restaurant.
- **Pas de conseil médical** : ne pas juger d'une tolérance personnelle ; renvoyer vers un professionnel de santé ou l'association du pays (AFDIAG en France).
- Les règles de droit citées sont celles de la France et de l'UE ; ailleurs, le signaler.
