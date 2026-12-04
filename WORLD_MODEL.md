# World model — sans-gluten en France

## Finalité

Comprendre le système français du sans-gluten afin d'observer ses évolutions, d'informer le public et de préparer des actions de sensibilisation et d'influence fondées sur des faits vérifiables.

## Périmètre

Le sans-gluten est le sujet principal ; la maladie cœliaque est un cas central mais non exclusif. Le domaine comprend contraintes alimentaires, diagnostic et suivi, offre industrielle, information des consommateurs, restauration et collectivités, aides financières, associations, institutions et débats publics. Les recettes et recommandations de lieux où manger ne sont pas le cœur du projet.

## Acteurs et relations

- **Personnes concernées et foyers** : vivent la contrainte alimentaire et interagissent avec professionnels, écoles, commerces et services de restauration.
- **Professionnels de santé et recherche** : contribuent au diagnostic, au suivi et à la production de connaissances.
- **Associations** : informent, fédèrent, représentent des intérêts et dialoguent avec pouvoirs publics et industriels.
- **Institutions sanitaires et administrations** : produisent des recommandations, contrôlent l'information et encadrent les pratiques.
- **Assurance maladie et complémentaires** : déterminent les conditions de prise en charge.
- **Industrie agroalimentaire et distribution** : influencent disponibilité, composition, étiquetage, prix et lisibilité de l'offre.
- **Restauration et collectivités** : traduisent les règles d'information et contraintes de préparation dans des contextes collectifs.
- **Parlementaires, gouvernements et médias** : influencent agenda public, arbitrages et compréhension des enjeux.

Les règles influencent formulation et étiquetage ; l'offre et les prix déterminent l'accessibilité pratique ; les dispositifs de remboursement modifient le coût supporté ; associations et personnes concernées alimentent le débat ; les décisions politiques peuvent faire évoluer règles et aides.

## Trois fonctions opérationnelles

1. **Observatoire** — surveiller données, textes, décisions, prises de parole et pratiques ; détecter les changements ; qualifier leur portée et leurs limites.
2. **Média spécialisé** — expliquer les faits, contextualiser les chiffres, rendre visibles les conséquences concrètes et corriger les idées fausses sans simplifier abusivement.
3. **Influence** — identifier décideurs, mécanismes et fenêtres d'action ; préparer propositions, argumentaires et interpellations vérifiables.

L'observatoire alimente le média et l'influence. Le média rend les enjeux compréhensibles. L'influence transforme les constats étayés en demandes précises. Aucun de ces flux ne dispense d'une validation éditoriale et factuelle.

## Modèle de connaissance

- Les faits sont accompagnés d'une source, d'une date et d'un statut de vérification.
- Les calculs sont reproductibles et leur méthode explicite.
- Hypothèses et interprétations restent identifiées comme telles.
- Les données contributives sont décrites avec leurs biais de couverture.
- Une information réglementaire ou sanitaire peut devenir obsolète : sa date de vérification est déterminante.
- Les relations causales ne sont jamais déduites d'une simple corrélation ou succession chronologique.

## Assertions structurées

Périmètre actuel : **étiquetage** (mentions « sans gluten » et « très faible teneur en gluten », seuils, avoine, déclaration des allergènes, information hors préemballé, logo « épi barré »). Les autres sujets (remboursement, diagnostic, prix, cantine, restauration) restent dans `knowledge/` tant que ce domaine n'est pas tenu : chaque assertion relue contre sa source, à jour, testée. Élargir ensuite un domaine à la fois, en ajoutant sa valeur à l'énumération `domaine` du schéma.

Les faits vérifiés vivent dans [data/world-model/assertions.json](data/world-model/assertions.json), un fait par assertion. Chaque assertion porte un id stable (`domaine.sujet.precision`), un type (`regle`, `definition`, `procedure`, `statistique`, `constat`), une juridiction, un statut, ses dates de validité, la date de dernière vérification et au moins une source du registre [data/world-model/sources.json](data/world-model/sources.json) avec la localisation et la citation exacte. Le format est fixé par [schemas/assertion.schema.json](schemas/assertion.schema.json) et contrôlé par `npm test`.

Chaque assertion se périme : elle doit être revérifiée contre sa source avant `verifie_le` + le délai fixé par [data/world-model/fraicheur.json](data/world-model/fraicheur.json) (30 jours pour un projet de texte, 180 pour une statistique, 365 pour une règle ou une procédure, 730 pour une définition ou un constat). `npm run fraicheur` liste celles à revoir. Un agent ne présente jamais une assertion périmée comme actuelle sans la revérifier.

Les documents de `knowledge/` restent le lieu des analyses, lectures et hypothèses. Un fait n'y devient une assertion qu'une fois relu contre sa source primaire.

## Référentiels

- [Acteurs](knowledge/actors.md) · [Réglementation](knowledge/regulation.md) · [Économie](knowledge/economics.md)
- [Aliments](knowledge/foods.md) · [Sources](knowledge/sources.md) · [Questions ouvertes](knowledge/research-agenda.md)
