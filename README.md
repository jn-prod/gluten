# Gluten — contexte de référence du sans-gluten, pour les IA

> Des faits sourcés, des chiffres reproductibles et des procédures sur le sans-gluten en France et dans l'UE, publiés pour qu'une IA ou un agent les lise et les cite. Pas de SaaS, pas d'interface, pas de contenu : un protocole et des références, sous licence ouverte.

Plutôt que de créer un nouvel outil, Gluten donne un contexte de référence à ceux qui existent déjà : ChatGPT, Claude, Gemini, Grok ou Meta AI dans une fenêtre de chat ou un projet, et les agents comme Claude Code, Codex, OpenClaw, Hermes Agent, Cursor ou Copilot. L'IA lit le contexte et utilise ses propres outils (lecture d'URL, vision, recherche) pour répondre.

## Ce qu'il contient

- **Les règles** : des assertions atomiques (une règle, une définition, une procédure, un chiffre), chacune avec un id stable, sa juridiction, ses dates de validité, sa date de vérification, sa date de revue et ses sources avec la citation exacte. Périmètre actuel : l'étiquetage et l'information sur les allergènes. → [data/world-model/](data/world-model/)
- **Combien, et pour qui** : l'observatoire, relevé chaque mois depuis Open Prices et Open Food Facts. Surcoût médian au kilo des produits sans gluten par type de produit, et part des produits vendus en France qui contiennent du gluten ou en portent la trace. Chaque fichier donne sa période, son échantillon et sa méthode. Ce sont les chiffres de l'inclusion, utiles au débat public. → [data/observatoire.json](data/observatoire.json), [data/allergenes.json](data/allergenes.json)
- **Les procédures** : des skills au format [Agent Skills](https://agentskills.io), fondés sur les assertions.
  - `gluten-reference` : répondre à une question factuelle ou chiffrée en citant le contexte.
  - `gluten-check` : vérifier un produit à partir d'une photo de l'étiquette, puis d'Open Food Facts.
  - `resto-check` : évaluer un restaurant (certification par pays, carte, avis), séparément pour les adultes et les enfants. Il appelle obligatoirement `resto-dishes-check` pour l'analyse de la carte et des plats.
  - `resto-dishes-check` : analyser en détail la carte et les plats d'un restaurant (menus enfants et adultes, ingrédients, prix, allergènes, contaminations croisées) ; appelé par `resto-check`, utilisable seul.
  - `gluten-trace-investigation` : enquêter sur les mentions « peut contenir des traces » liées au gluten, interroger le fabricant et structurer les éléments recueillis.
  - `gluten-trace-escalation` : évaluer si des faits documentés justifient une démarche auprès de SignalConso / DGCCRF et préparer un signalement sans l'envoyer.
- **Le contexte** : [WORLD_MODEL.md](WORLD_MODEL.md) (acteurs, relations, règles de preuve) et [knowledge/](knowledge/) (notes de lecture et hypothèses, pas encore converties en assertions).

## Contrat de données : mémoire externe

Gluten est une compétence sans état personnel : aucun compte, aucun stockage du statut, des lieux ou du contexte de l'utilisateur. Si l'utilisateur a déclaré une mémoire externe à son LLM (locale, GitHub, API, MCP, serveur…), c'est le LLM hôte qui s'y connecte et en lit les entrées déclarées (statut, lieux vérifiés, contexte de déplacement) ; le produit des skills — vérifications et sélections datées, dossier d'investigation, métadonnées de signalement — est proposé à cette mémoire externe et n'y est écrit, par le LLM hôte, que sur approbation de l'utilisateur. Le consentement d'accès à la mémoire externe, donné au LLM hôte, est distinct de l'approbation d'une action (écrire, envoyer, signaler), demandée au cas par cas. Chaque skill déclare ce contrat dans sa section « Contrat de données ».

## L'utiliser

### Depuis une IA de chat (ChatGPT, Claude, Gemini, Grok, Meta AI…)

Donner l'adresse **https://gluten.nicolasjouanno.com** dans la conversation ou dans les instructions d'un projet. La racine redirige vers `llms.txt`, qui contient les procédures en ligne, pour un client qui ne lit qu'une URL. Exemple : « Est-ce que ce produit est sans gluten ? https://gluten.nicolasjouanno.com », avec une photo de l'étiquette.

### Depuis un agent, sans cloner

Lire les fichiers publiés (aucun HTML, tout est fait pour les machines) :

- https://gluten.nicolasjouanno.com/llms.txt — l'index et les procédures
- https://gluten.nicolasjouanno.com/en/llms.txt — English version, generated from the same sources
- https://gluten.nicolasjouanno.com/world-model.json — toutes les assertions, sources résolues
- https://gluten.nicolasjouanno.com/a/etiquetage.sans-gluten.seuil.json — une assertion, à l'URL stable `/a/<id>.json`, pour la citer
- https://gluten.nicolasjouanno.com/assertions.xml — flux RSS des ajouts et des revérifications
- https://gluten.nicolasjouanno.com/evaluation.json — cas dorés pour évaluer un agent qui lit ce contexte (protocole : [EVALUATION.md](EVALUATION.md))
- https://gluten.nicolasjouanno.com/assertion.schema.json — le schéma
- Une assertion retirée ou remplacée garde son URL `/a/<id>.json`, qui répond une tombstone (statut, date, raison, remplaçante) générée depuis `data/world-model/retirees.json` ; un id retiré n'est jamais réutilisé.
- https://gluten.nicolasjouanno.com/gluten-check.json et https://gluten.nicolasjouanno.com/resto-check.json — les règles des procédures
- https://gluten.nicolasjouanno.com/skills/gluten-trace-investigation/SKILL.md et https://gluten.nicolasjouanno.com/skills/gluten-trace-escalation/SKILL.md — les skills d’investigation et de signalement
- https://gluten.nicolasjouanno.com/schemas/trace-investigation.schema.json — le format commun des dossiers
- https://gluten.nicolasjouanno.com/skills/gluten-reference/SKILL.md, https://gluten.nicolasjouanno.com/skills/gluten-check/SKILL.md, https://gluten.nicolasjouanno.com/skills/resto-check/SKILL.md, https://gluten.nicolasjouanno.com/skills/resto-dishes-check/SKILL.md — les skills, à installer tels quels

### En clonant le dépôt

Les instructions sont dans [AGENTS.md](AGENTS.md), source unique. Les skills sont dans [skills/](skills/) et copiés automatiquement là où chaque agent les cherche :

| Agent | Instructions | Skills |
|---|---|---|
| Codex | `AGENTS.md` | `.agents/skills/` |
| OpenClaw | `AGENTS.md` | `skills/`, `.agents/skills/` |
| Hermes Agent | `AGENTS.md` | `.agents/skills/`, après `hermes skills trust` |
| Claude Code | `CLAUDE.md` → `@AGENTS.md` | `.claude/skills/` |
| Gemini CLI | `AGENTS.md` via `.gemini/settings.json` | — |
| Cursor, GitHub Copilot | `AGENTS.md` | — |

### Source canonique et distribution des skills

Le répertoire `skills/` est l'unique source à modifier. `pnpm run export` génère ensuite les copies dans les emplacements attendus par les différents consommateurs :

- `.agents/skills/` : découverte des skills par les agents compatibles avec cette convention, notamment Codex ;
- `.claude/skills/` : découverte des skills par Claude Code ;
- `docs/skills/` : publication des fichiers de skills sur GitHub Pages.

Ces répertoires ne sont pas des sources alternatives : leurs fichiers sont des artefacts générés et ne doivent jamais être modifiés à la main. Les consommateurs recherchent un répertoire de skill contenant son propre `SKILL.md` dans leur emplacement conventionnel ; un simple fichier qui renvoie vers `skills/` ne garantit pas qu'un skill soit découvert ou chargé. Les copies conservent donc le format attendu sans multiplier les lieux de maintenance.

Pour ajouter ou modifier un skill, travailler dans `skills/<nom>/SKILL.md`, puis exécuter `pnpm run export` et les vérifications habituelles.

## Le réutiliser

Gluten est fait pour être repris. Forker le dépôt, changer le domaine dans `scripts/world-model/export.mjs` (`DOMAINE`), ajouter des assertions ou un pays, et publier `docs/` sur GitHub Pages (branche `main`, dossier `/docs`, sans build). Pour proposer une amélioration ici, voir [CONTRIBUTING.md](CONTRIBUTING.md).

## Maintenance

Node.js 26 et pnpm 12.26.0 sont versionnés dans `.nvmrc` et `package.json`. Le lockfile pnpm est la référence pour les installations locales et CI.

```bash
pnpm install --frozen-lockfile
pnpm test           # schéma, ids, sources, fichiers générés à jour, architecture
pnpm run export     # régénère export/, llms.txt, knowledge/etiquetage.md, docs/ et les copies de skills
pnpm run fraicheur  # assertions à revérifier contre leur source
pnpm run liens      # sources qui ne répondent plus (informatif)
```

Chaque pull request doit ajouter un Changeset dans `.changeset/`, y compris les changements sans impact versionnable (Changeset vide). Après fusion sur `main`, Changesets ouvre ou met à jour une Release PR. La fusion de cette Release PR versionne le dépôt et son changelog ; GitHub Actions crée ensuite une GitHub Release et un tag. Aucun package npm n'est publié. Voir [CONTRIBUTING.md](CONTRIBUTING.md), [GOVERNANCE.md](GOVERNANCE.md) et [SECURITY.md](SECURITY.md).

GitHub Actions relève l'observatoire chaque mois ([observatoire.yml](.github/workflows/observatoire.yml)) et surveille la fraîcheur des assertions ([world-model.yml](.github/workflows/world-model.yml)). Les fichiers générés ne se modifient pas à la main.

## Principes

- Un fait, une assertion, une source primaire, une citation exacte, une date.
- Séparer faits, données, calculs, hypothèses et inconnues.
- Une assertion se périme : elle porte sa date de revue.
- Ne jamais transformer une donnée en conseil médical, ni une option sans gluten en garantie.
- Décrire et citer ; ne pas publier, militer ou décider à la place des personnes.

## Licences

- Code (`scripts/`) : [MIT](LICENSE).
- Données et contenus (assertions, export, schémas, skills, règles, `knowledge/`, `llms.txt`, `AGENTS.md`) : [CC BY 4.0](LICENSE-DATA), en citant « Gluten — Nicolas Jouanno ». Les relevés de l'observatoire, dérivés d'Open Food Facts et d'Open Prices, restent sous ODbL ; les citations, sous les conditions de leurs auteurs.
