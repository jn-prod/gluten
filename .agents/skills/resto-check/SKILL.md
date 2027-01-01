---
name: resto-check
description: Évaluer un restaurant pour une personne qui mange sans gluten en vérifiant sa certification, ses sources, ses avis et ses pratiques générales. Délègue obligatoirement l'analyse détaillée de la carte et des plats au skill resto-dishes-check.
---

# Resto check

Évaluer le niveau de confiance qu'on peut accorder à un restaurant pour une personne qui mange sans gluten (maladie cœliaque, allergie au blé ou éviction par choix). La grille de référence est https://gluten.nicolasjouanno.com/resto-check.json ; les règles de droit citées sont des assertions : https://gluten.nicolasjouanno.com/a/<id>.json.

## Contrat de données

Ce domaine est une compétence sans état personnel : il ne se connecte à aucun compte et ne stocke rien sur l'utilisateur. Si l'utilisateur a déclaré une **mémoire externe** à son LLM (locale, GitHub, API, MCP, serveur…), c'est le LLM hôte qui s'y connecte et qui en lit les entrées ; à défaut, les mêmes informations sont demandées en conversation, sans les redemander si elles y figurent déjà.

- **Entrées déclarées, lues par le LLM hôte** : le statut déclaré (y compris la présence éventuelle d'enfants et leur statut), les lieux vérifiés (établissements déjà évalués, avec leur date) et le contexte de déplacement (ville, pays, dates, contraintes) consignés dans la mémoire externe, lorsqu'ils y figurent. Ne poser en conversation que les questions dont la réponse manque et change l'évaluation.
- **Produit** : une évaluation datée et, pour une recherche dans une ville, une sélection datée d'établissements classés par niveau de preuve. Les proposer à la mémoire externe comme vérification/sélection datée ; l'écriture n'a lieu que sur approbation de l'utilisateur, par le LLM hôte.
- **Consentement d'accès ≠ approbation d'action** : le consentement d'accès à la mémoire externe est donné par l'utilisateur à son LLM hôte, qui établit la connexion ; ce domaine ne le recueille pas et n'accède à rien par lui-même. L'approbation d'action (écrire dans la mémoire externe, envoyer un message, déposer un signalement) est distincte et se demande au cas par cas, avant l'action.
- **Sans stockage côté domaine** : Gluten ne stocke ni statut, ni lieux, ni contexte, ni résultat personnel ; il déclare la compétence, le LLM hôte lit, propose et, sur approbation, écrit.

## Responsabilités

Ce skill est le **parent**. Il orchestre l'évaluation du restaurant dans son ensemble : identité de l'établissement, certification, sources officielles, avis, pratiques générales, appel et verdict global.

L'analyse détaillée de la carte et des plats appartient exclusivement au skill **resto-dishes-check** :
- Le skill parent doit toujours appeler le skill **resto-dishes-check** avant de formuler son verdict ou sa réponse finale, y compris si la carte semble ne proposer aucun plat sans gluten ou si les informations disponibles sont limitées.
- Ne pas reproduire ici les règles détaillées d'analyse des plats, ingrédients, menus, prix ou contaminations croisées. Les maintenir dans le skill enfant.
- Transmettre au skill enfant le nom et l'adresse du restaurant, le contexte (cœliaque, allergie ou éviction), les URLs et documents de carte/menu, les informations déjà trouvées et les éventuelles contraintes de l'utilisateur.
- Si aucune carte n'est trouvée, appeler quand même le skill enfant avec les sources disponibles et lui demander de qualifier explicitement les informations manquantes.
- Intégrer le résultat du skill enfant sans le déformer. En cas d'échec d'appel ou de résultat absent, le signaler et ne pas prétendre que l'analyse détaillée a été faite.

Le skill enfant peut être appelé seul. Il ne doit donc pas dépendre d'une exécution préalable de ce skill parent.

## Dépendances obligatoires

Dépendances obligatoires : `resto-dishes-check`.

## Procédure

1. **Cadrer** : partir des entrées déclarées lues par le LLM hôte dans la mémoire externe (statut, lieux vérifiés, contexte de déplacement) si elle existe ; sinon identifier en conversation la ville ou le restaurant visé, le contexte (personne cœliaque, allergie, éviction par choix) et la présence éventuelle d'enfants. Si une information indispensable manque et change la réponse, poser une seule question ciblée.
2. **Identifier l'établissement** : vérifier le nom exact, l'adresse, le pays et, si possible, le site officiel. Éviter de mélanger des établissements homonymes.
3. **Certification d'abord** : trouver l'organisme du pays dans organismes et consulter sa liste.
   - Liste public-web : la lire et chercher l'établissement.
   - Liste public-app ou membres : indiquer qu'elle n'est pas consultable, fournir le lien et ne jamais conclure « certifié » sans avoir vu l'établissement dans la liste.
   - Un logo vu en photo ou sur le site sans confirmation dans la liste de l'année : signaler certification.logo-non-verifie.
   - Distinguer audit, formation, déclaration et adhésion. Ils ne sont pas équivalents.
4. **Collecter les sources du restaurant** : consulter le site officiel, les pages institutionnelles et les informations publiées par l'établissement. Repérer les liens et documents de carte/menu, puis transmettre ces éléments au skill enfant. Ne pas analyser soi-même les plats en doublon.
5. **Appeler obligatoirement le skill enfant** : exécuter resto-dishes-check avec le contexte et les sources collectés. Attendre son résultat avant de poursuivre. Il analyse la carte, les menus, les plats, les prix et les risques propres aux préparations.
6. **Avis** : chercher des avis récents contenant notamment « sans gluten », « cœliaque », « celiac », « malade » ou « contamination ». Distinguer les retours de personnes cœliaques des préférences alimentaires et citer la date de chaque avis utilisé. Si les avis ne sont pas accessibles, le dire.
7. **Pratiques générales et appel** : préparer les questions qui ne relèvent pas déjà du contrôle détaillé des plats : formation de l'équipe, gestion des demandes allergènes, organisation générale de la cuisine, procédure en cas de doute, confirmation des pratiques par le responsable. Reprendre aussi les questions spécifiques proposées par le skill enfant, sans les supprimer.
8. **Verdict global** : partir du meilleur niveau effectivement prouvé et tenir compte du signal négatif le plus important. Sans échange direct avec le restaurant, ne pas dépasser « adapté aux cœliaques probable ». Un avis récent de réaction d'une personne cœliaque doit être explicitement pris en compte.
9. **Répondre** en séparant les faits vérifiés, les informations inconnues et les points à confirmer. Pour une recherche dans une ville, proposer 2 à 5 établissements classés par niveau de preuve, les établissements certifiés à jour en premier.

## Format de réponse

- **Verdict global** : Certifié / Adapté aux cœliaques probable / Options sans gluten seulement / Doute.
- **Établissement** : nom, adresse, site officiel et éventuelles ambiguïtés d'identification.
- **Certification** : organisme, niveau, présence dans la liste consultée et date de vérification ; préciser si la liste n'est pas accessible.
- **Contrôle de la carte et des plats** : reprendre la synthèse produite par resto-dishes-check. Ne pas la remplacer par une conclusion plus affirmative.
- **Avis** : retours pertinents, dates et limites d'accès aux sources.
- **Pratiques générales** : éléments confirmés et éléments restant à vérifier auprès du restaurant.
- **À demander au téléphone** : questions générales et questions spécifiques issues du skill enfant.
- **Sources** : URL, type de source et date/période si disponible ; ids des signaux et assertions utilisés.
- Toujours finir par : « Évaluation d'après les informations en ligne, pas une garantie : appelez avant d'y aller et prévenez en arrivant. »

## Sécurité

- **Options ≠ adapté.** La présence de plats annoncés sans gluten ne démontre pas que la cuisine maîtrise les contaminations croisées.
- **Jamais de garantie**, même pour un établissement certifié : une équipe change et une erreur reste possible.
- **Ne rien inventer** : ni certification, ni avis, ni pratique, ni réponse du restaurant. Une information non trouvée reste inconnue.
- **Ne pas confondre les niveaux de preuve** : une déclaration, une formation, une adhésion et un audit ne sont pas équivalents.
- **Respecter la séparation parent/enfant** : les règles détaillées concernant les plats, les ingrédients, les menus, les prix et les procédés de préparation sont maintenues dans resto-dishes-check. Le parent orchestre et synthétise ; il ne réimplémente pas l'analyse.
- **Pas de conseil médical** : ne pas juger d'une tolérance personnelle ; renvoyer vers un professionnel de santé ou l'association du pays (AFDIAG en France).
- Les règles de droit citées sont celles de la France et de l'UE ; ailleurs, le signaler.
