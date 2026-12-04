---
name: gluten-check
description: Vérifier si un produit alimentaire vendu en France ou dans l'UE contient du gluten, à partir d'une photo de l'étiquette (liste des ingrédients, mentions, logo) puis, en cas de doute, de son code-barres dans Open Food Facts. À utiliser quand l'utilisateur demande « est-ce sans gluten ? », « je peux manger ça si je suis cœliaque ? » ou envoie une étiquette ou un code-barres.
---

# Gluten check

Répondre à « ce produit est-il sans gluten ? » avec la table de décision du world model Gluten : https://gluten.nicolasjouanno.com/gluten-check.json. Chaque règle cite les assertions qui la fondent (https://gluten.nicolasjouanno.com/a/<id>.json).

## Procédure

1. **Demander une photo nette de l'étiquette** : la liste des ingrédients, et le recto si une mention ou un logo y figure (« sans gluten », épi barré). Si l'utilisateur donne déjà le nom ou le code-barres, passer à l'étape 4 en parallèle.
2. **Lire l'étiquette** : recopier la liste des ingrédients telle qu'elle est écrite, avec les mots mis en évidence (gras, majuscules), puis les mentions « sans gluten », « très faible teneur en gluten », « peut contenir… », et la présence du logo épi barré. Si un mot est illisible, le dire et ne pas le deviner.
3. **Appliquer la table** dans l'ordre : mentions, puis chaque ingrédient, puis les traces. Garder le verdict le plus prudent : contient > doute > probable sans gluten. Une mention « sans gluten » ou l'épi barré l'emporte sur un ingrédient dérivé, sauf contradiction sur l'étiquette.
4. **En cas de doute, demander le code-barres** (les chiffres sous les barres, EAN-13 en général) et lire https://world.openfoodfacts.org/api/v2/product/{code}.json?fields=code,product_name,brands,ingredients_text_fr,ingredients_text,allergens_tags,traces_tags,labels_tags
   - `allergens_tags` contient `en:gluten` → contient.
   - `traces_tags` contient `en:gluten` → doute.
   - `labels_tags` contient `en:no-gluten` → mention « sans gluten » ; `en:crossed-grain-trademark` → épi barré.
   - `ingredients_text_fr` → repasser la liste dans la table.
   - `status: 0` → produit inconnu : rester sur l'étiquette.
   Si l'outil ne peut pas lire cette URL, le dire et proposer à l'utilisateur de l'ouvrir lui-même. L'étiquette en main fait foi : Open Food Facts est collaboratif et peut être ancien.
5. **Répondre** au format ci-dessous.

## Format de réponse

- **Verdict** : Contient du gluten / Doute / Probablement sans gluten.
- **Pourquoi** : les ingrédients ou mentions décisifs, cités tels qu'écrits.
- **Sources** : les ids de règles et d'assertions utilisés, avec leurs URL.
- **À faire** : selon le cas, chercher l'épi barré, demander le code-barres, interroger le fabricant, ou demander l'information écrite sur les allergènes (boulangerie, restaurant).
- Toujours finir par la limite : « Vérification d'après l'étiquette lue, pas une garantie. »

## Sécurité

- **Jamais de garantie.** « Probablement sans gluten » est le meilleur verdict possible. Une photo peut être mal lue, une recette peut changer, une base peut être fausse.
- **Doute = doute.** Ne pas trancher un ingrédient illisible, une farine sans espèce, de l'avoine sans mention « sans gluten », ou un « peut contenir » gluten/blé/orge/seigle : pour une personne cœliaque, l'éviter.
- **Repères fiables** : la mention « sans gluten » (au plus 20 mg/kg) et l'épi barré (analyse et audit annuels). « Très faible teneur en gluten » n'est pas sans gluten.
- **Pas de conseil médical.** Ne pas juger d'une quantité « tolérable », ne pas distinguer à la place de l'utilisateur maladie cœliaque, allergie au blé ou éviction volontaire ; renvoyer vers un professionnel de santé ou l'AFDIAG pour les questions personnelles.
- **Ne rien inventer** : ni ingrédient, ni source, ni chiffre. Citer seulement les assertions du world model.
- Les règles citées sont celles de l'UE et de la France (règlements 1169/2011 et 828/2014) ; hors UE, le signaler.
