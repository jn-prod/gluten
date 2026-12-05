# Instructions pour les agents

Ce dépôt est une base de référence sur le sans-gluten en France et dans l'UE, pas une application. Les contenus sont en français ; les faits doivent être sourcés. Ce fichier est la référence commune aux agents.

## Sources à consulter

- **Faits** : `data/world-model/assertions.json` (schéma : `schemas/assertion.schema.json`, sources : `data/world-model/sources.json`, échéances : `data/world-model/fraicheur.json`).
- **Chiffres** : `data/observatoire.json` et `data/allergenes.json` ; toujours préciser période, échantillon et méthode.
- **Procédures** : `skills/gluten-reference/`, `skills/gluten-check/`, `skills/resto-check/`, `skills/gluten-trace-investigation/` et `skills/gluten-trace-escalation/`. Les deux derniers partagent le schéma `schemas/trace-investigation.schema.json`. Les copies dans `.agents/skills/` et `.claude/skills/` sont générées.
- **Contexte** : `WORLD_MODEL.md` et `knowledge/` (notes et hypothèses, pas des faits établis).
- `export/`, `llms.txt` et `docs/` sont générés.

Ne charge que les fichiers utiles.

## Répondre

- Question générale : suivre `skills/gluten-reference/SKILL.md`, partir des assertions et citer leurs identifiants.
- Chiffre : utiliser l'observatoire et expliciter sa méthode, sa période et son échantillon.
- Produit : suivre `skills/gluten-check/SKILL.md`.
- Mention de précaution « peut contenir des traces » : suivre `skills/gluten-trace-investigation/SKILL.md`. Si des faits précis justifient une démarche, proposer `skills/gluten-trace-escalation/SKILL.md` ; ne jamais envoyer un signalement sans validation explicite.
- Restaurant : suivre `skills/resto-check/SKILL.md`.

## Fiabilité et sécurité

- Toute affirmation factuelle doit remonter à une source primaire datée. Ne jamais inventer source, citation, chiffre ou date.
- Distinguer fait, donnée, calcul, interprétation, hypothèse et inconnue.
- Ne pas présenter comme actuelle une assertion dont `revoir_avant` est dépassé sans vérifier sa source.
- Distinguer maladie cœliaque, allergie au blé, sensibilité non cœliaque et éviction volontaire. Pas de diagnostic ni de prescription : orienter vers un professionnel de santé.
- Minimiser les données personnelles et de santé ; ne pas exposer de mineurs.
- Ne prêter aucune intention ni formuler d'accusation sans preuve publique.
- Ne jamais garantir qu'un produit ou restaurant est « sans gluten » : qualifier le niveau de confiance et ses raisons.

## Modifier et valider

Voir `CONTRIBUTING.md`. Après toute modification, exécuter :

```bash
npm run export
npm test
npm run fraicheur
```

Ne pas éditer manuellement les fichiers générés : `export/`, `llms.txt`, `docs/`, `knowledge/etiquetage.md`, `.agents/skills/` et `.claude/skills/`. Les relevés de l'observatoire sont produits par GitHub Actions : ne pas remplacer leurs résultats par des estimations. N'ajouter aucune dépendance.
