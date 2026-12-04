# Gluten — instructions pour les agents

Ce dépôt est un **contexte de référence** sur le sans-gluten en France et dans l'UE, fait pour être lu par une IA. Ce n'est ni une application, ni un service, ni un média : des faits sourcés, des données chiffrées et des procédures, sous licence ouverte. Ce fichier est la seule source d'instructions pour les agents ; `CLAUDE.md` et `.gemini/settings.json` y renvoient.

## Ce que contient le dépôt

- `data/world-model/assertions.json` : les faits atomiques, un par assertion, avec id stable, juridiction, statut, dates de validité, `verifie_le` et sources avec citation exacte. Schéma : `schemas/assertion.schema.json`. Sources : `data/world-model/sources.json`. Délais de revue : `data/world-model/fraicheur.json`.
- `data/observatoire.json` et `data/allergenes.json` : l'observatoire. Il répond aux questions « combien » et d'inclusion : surcoût médian au kilo du sans gluten (Open Prices) et part des produits vendus en France qui contiennent du gluten ou en portent la trace (Open Food Facts). Chaque fichier porte sa date de génération, sa période, sa méthode et son échantillon. Licence ODbL.
- `data/gluten-check/` et `data/resto-check/` : les règles des procédures produit et restaurant.
- `skills/` : les procédures au format Agent Skills (`gluten-reference`, `gluten-check`, `resto-check`). C'est la source ; les copies dans `.agents/skills/` et `.claude/skills/` sont générées.
- `WORLD_MODEL.md` : acteurs, relations, périmètre et règles de preuve.
- `knowledge/` : notes de lecture et hypothèses, pas encore converties en assertions.
- `export/`, `llms.txt`, `docs/` : fichiers générés pour la lecture par les machines ; `docs/` est publié sur https://gluten.nicolasjouanno.com.

## Répondre à une question

Suivre `skills/gluten-reference/SKILL.md`. En bref :

1. Partir des assertions (`export/world-model.json`) et citer leur id.
2. Pour un chiffre, partir de l'observatoire et donner période, échantillon et méthode.
3. Utiliser `knowledge/` pour le contexte, en le présentant comme une lecture.
4. Produit : `skills/gluten-check/SKILL.md`. Restaurant : `skills/resto-check/SKILL.md`.

Ne pas charger tout le dépôt dans le contexte : lire les fichiers utiles.

## Règles de preuve

- Toute affirmation remonte à une source primaire datée ; ne jamais inventer une source, une citation, un chiffre ou une date.
- Distinguer fait, donnée, calcul, interprétation, hypothèse et inconnue.
- Une assertion dont la date `revoir_avant` est passée n'est pas présentée comme actuelle sans relecture de sa source.
- Un projet de texte n'est pas du droit en vigueur ; une corrélation n'est pas une cause.

## Sécurité

- Pas de diagnostic, de prescription ni de conseil médical individualisé ; orienter vers un professionnel de santé ou l'association du pays.
- Distinguer maladie cœliaque, allergie au blé, sensibilité non cœliaque et éviction par choix.
- Pas de données personnelles ou de santé inutiles ; ne pas exposer de mineurs.
- Pas d'accusation ni d'intention prêtée à un acteur sans preuve publique.
- Jamais de garantie « sans gluten » : au mieux « probablement », avec les raisons.

## Modifier le dépôt

Voir `CONTRIBUTING.md`. Après toute modification :

```bash
npm run export   # régénère export/, llms.txt, knowledge/etiquetage.md, docs/ et les copies de skills
npm test         # schéma, ids, sources, fraîcheur des fichiers générés, architecture
npm run fraicheur
```

- Ne pas modifier à la main les fichiers générés (`export/`, `llms.txt`, `docs/`, `knowledge/etiquetage.md`, `.agents/skills/`, `.claude/skills/`).
- Ne pas remplacer un résultat des scripts de `scripts/analytics/` par une estimation : les relevés de l'observatoire sont faits par GitHub Actions.
- Code et noms de fichiers en anglais ou en français selon l'existant ; contenus en français ; aucune dépendance.
