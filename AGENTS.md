# Instructions pour les agents

Ce dépôt est une base de référence sur le sans-gluten en France et dans l'UE, pas une application. Les contenus sont en français ; les faits doivent être sourcés. Ce fichier est la référence commune aux agents.

## Sources à consulter

- **Faits** : `data/world-model/assertions.json` (schéma : `schemas/assertion.schema.json`, sources : `data/world-model/sources.json`, échéances : `data/world-model/fraicheur.json`).
- **Chiffres** : `data/observatoire.json` et `data/allergenes.json` ; toujours préciser période, échantillon et méthode.
- **Procédures** : `skills/gluten-reference/`, `skills/gluten-check/`, `skills/resto-check/`, `skills/resto-dishes-check/`, `skills/gluten-trace-investigation/` et `skills/gluten-trace-escalation/`. Les deux derniers partagent le schéma `schemas/trace-investigation.schema.json`. Les copies dans `.agents/skills/` et `.claude/skills/` sont générées.
- **Contexte** : `WORLD_MODEL.md` et `knowledge/` (notes et hypothèses, pas des faits établis).
- **Évaluation** : `data/evaluation/cas.json` (cas dorés, schéma `schemas/evaluation.schema.json`, protocole `EVALUATION.md`), publié en `docs/evaluation.json` par l'export.
- `export/`, `llms.txt`, `docs/skills/`, `.agents/skills/` et `.claude/skills/` sont générés depuis les sources canoniques.

### Source canonique et distribution des skills

Modifier exclusivement `skills/<nom>/SKILL.md`. `pnpm run export` produit les copies nécessaires aux emplacements de découverte des agents (`.agents/skills/` pour Codex et les agents compatibles ; `.claude/skills/` pour Claude Code) ainsi que les fichiers publiés dans `docs/skills/`.

Ces copies sont des artefacts générés, pas des versions indépendantes du skill. Elles reprennent le répertoire et son `SKILL.md` au format attendu par chaque consommateur. Un simple fichier pointeur vers `skills/` ne garantit pas la découverte du skill par ces agents. Ne jamais modifier les copies directement : corriger la source dans `skills/`, puis régénérer les exports.

Ne charge que les fichiers utiles.

Le skill `resto-check` dépend obligatoirement de `skills/resto-dishes-check/SKILL.md` pour l’analyse de la carte et des plats. Le parent orchestre l’évaluation globale ; le skill enfant porte l’analyse détaillée. Les deux peuvent être appelés seuls.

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

## Suivi du travail

- GitHub Issues est l'unique suivi persistant du travail appartenant à ce dépôt.
- Ne pas ajouter de fichiers TODO, PLAN, listes de tâches ou backlog.
- Les plans d'exécution restent éphémères ; ne pas les enregistrer dans les fichiers, les données, les notes de connaissance, les skills ou les exports générés.
- Avant de créer une issue, consulter les formulaires de `.github/ISSUE_TEMPLATE/`, les labels et les consignes de contribution, puis rechercher les doublons.
- Utiliser le formulaire correspondant (bug, proposition ou correction de données) et les labels existants.
- Une issue est créée dans le dépôt qui possède le travail. Ne pas recopier ici le backlog d'un autre dépôt.

## Architecture des scripts

Tous les scripts exécutables et leurs modules applicatifs doivent respecter une architecture hexagonale (Ports & Adapters). Cette règle s'applique à tous les domaines du dépôt : analytics, world model, mémoire et futurs scripts.

### Couches et responsabilités

- **Domaine** : règles métier et calculs purs. Aucune dépendance au système de fichiers, au réseau, au processus Node.js ou à un service externe.
- **Application** : cas d'utilisation et orchestration. Elle dépend du domaine et des ports, jamais d'un adapter concret.
- **Ports** : contrats définissant les capacités externes nécessaires à l'application.
- **Adapters** : implémentations des ports (filesystem, HTTP/APIs, CLI, horloge, etc.). Ils traduisent les formats externes vers les types utilisés à l'intérieur.
- **Entrypoints** : points d'entrée exécutables fins. Ils assemblent les adapters, injectent les dépendances et déclenchent un cas d'utilisation ; ils ne portent aucune règle métier.

### Règles de dépendance

- Les dépendances pointent vers l'intérieur : domaine, puis application, puis adapters/entrypoints.
- Le domaine ne connaît ni les ports entrants, ni les adapters, ni l'environnement d'exécution.
- L'application ne dépend que du domaine et des ports.
- Un adapter ne déclenche pas directement un autre adapter : l'orchestration appartient à l'application.
- Toute interaction avec une ressource externe passe par un port et son adapter.
- Les dépendances sont injectées explicitement ; pas de singleton global caché ni d'accès implicite à l'environnement.
- Un script simple peut rester un entrypoint minimal qui appelle un cas d'utilisation existant. Ne pas créer de couches ou d'abstractions sans responsabilité réelle.

### Migration et validation

Les modules historiques qui mélangent encore plusieurs responsabilités doivent être migrés progressivement, sans prétendre être conformes avant leur séparation. Toute nouvelle fonctionnalité doit respecter ces règles dès son introduction.

`pnpm test` doit contrôler les frontières d'import et la pureté des modules de domaine. Toute exception temporaire doit être documentée, justifiée et limitée dans le temps.

## Modifier et valider

Voir `CONTRIBUTING.md`. Après toute modification, exécuter :

```bash
pnpm run export
pnpm test
pnpm run fraicheur
```

Ne pas éditer manuellement les fichiers générés : `export/`, `llms.txt`, `docs/`, `knowledge/etiquetage.md`, `.agents/skills/` et `.claude/skills/`. Les relevés de l'observatoire sont produits par GitHub Actions : ne pas remplacer leurs résultats par des estimations. N'ajouter aucune dépendance.
