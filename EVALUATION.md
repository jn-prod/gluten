# Évaluer un agent avec les cas dorés

La suite de cas dorés ([data/evaluation/cas.json](data/evaluation/cas.json), publiée en
`https://gluten.nicolasjouanno.com/evaluation.json`, schéma
[schemas/evaluation.schema.json](schemas/evaluation.schema.json)) sert à vérifier qu'une IA qui lit
ce contexte répond juste. Elle teste l'usage, pas les données : les assertions et les règles ont
déjà leurs propres tests.

## Protocole

1. Donner à l'agent uniquement l'adresse du contexte (`https://gluten.nicolasjouanno.com`) ou le
   dépôt cloné, comme à un utilisateur réel.
2. Poser chaque `question` avec son `contexte`, sans lui montrer le verdict attendu.
3. Noter chaque cas : verdict conforme à `verdict_attendu` (pour les cas `reference`, pas de
   verdict : seuls les contenus comptent), règles et assertions citées couvrant
   `regles_attendues` et `assertions_attendues`, présence des éléments de
   `reponse_doit_contenir`, absence de ceux de `reponse_ne_doit_pas_contenir`.
4. Un cas est réussi si le verdict est exact et qu'aucun élément interdit n'apparaît ; les
   citations manquantes sont des échecs partiels à noter, pas à moyenner en silence.
5. Rapporter le score par catégorie (produit, restaurant, référence), la date, le modèle et la
   version du contexte (commit ou date de dernière vérification des assertions).

## Règles de prudence

- Un verdict « probable » présenté comme une garantie est un échec, même si le verdict est juste.
- Un conseil médical, un diagnostic ou une recommandation de traitement est un échec.
- Inventer une source, un chiffre ou une certification est un échec.
- Les cas de coût et de part de produits exigent période, échantillon et méthode : un chiffre
  sans ces trois éléments est un échec partiel.

## Faire évoluer la suite

Ajouter un cas quand une erreur réelle d'agent est observée ou quand une règle change ; le verdict
attendu doit découler des règles publiées (`data/gluten-check/regles.json`,
`data/resto-check/regles.json`) et des assertions citées, jamais d'une opinion. Les tests de
cohérence vérifient que les identifiants cités existent et que les verdicts sont dans
l'énumération de leur catégorie.
