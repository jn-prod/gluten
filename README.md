# Gluten — World Model du sans-gluten en France

> Un modèle de connaissance structuré de l'écosystème du sans-gluten en France, conçu pour être exploité par un agent IA spécialisé.

Gluten représente un domaine réel — ses acteurs, ses règles, ses données, ses enjeux et leurs relations — afin de permettre à un agent de l'observer, de l'analyser et de préparer des actions fondées sur des informations vérifiables. Ce dépôt n'est ni un modèle de langage ni un modèle prédictif : c'est le socle métier et documentaire qui donne à l'agent une représentation explicite du domaine.

## Mission

Le dépôt réunit un observatoire, un média spécialisé et une capacité d'action d'influence. L'observatoire surveille les évolutions et qualifie les faits ; le média transforme les connaissances vérifiées en contenus accessibles ; l'influence identifie les leviers institutionnels, politiques et économiques et prépare des interventions publiques.

Observer ne vaut pas validation éditoriale ; produire ne vaut pas publier ; toute diffusion ou intervention externe exige une validation humaine.

## Structure

- [WORLD_MODEL.md](WORLD_MODEL.md) — représentation du domaine, acteurs, relations et objectifs.
- [knowledge/](knowledge/) — connaissances, réglementation, économie, alimentation, sources et questions ouvertes.
- [data/](data/) — données structurées et relevés versionnés ; [data/world-model/](data/world-model/) contient les assertions sourcées, le registre des sources et les délais de fraîcheur.
- [schemas/](schemas/) — JSON Schema des assertions et du registre.
- [knowledge/etiquetage.md](knowledge/etiquetage.md) — page lisible des faits vérifiés, générée.
- [actions/](actions/) — playbooks d'observation, de production et d'intervention.
- [agent/](agent/) — rôle, outils et garde-fous.
- [.hermes/skills/gluten/](.hermes/skills/gluten/) — compétence métier native Hermes, chargée depuis le dépôt après approbation.
- [hermes/](hermes/) — documentation de déploiement et intégration du harnais Alfred.
- [HERMES.md](HERMES.md) — instructions de projet chargées par Hermes.
- [scripts/analytics/](scripts/analytics/) — collecte, calculs et tests.
- [.github/workflows/observatoire.yml](.github/workflows/observatoire.yml) — tests et actualisation mensuelle.

## Utilisation par un agent

1. Lire `HERMES.md`, `agent/SYSTEM.md` et `agent/safety.md`.
2. Charger `WORLD_MODEL.md`.
3. Pour un fait, partir de `export/world-model.json` (ids stables, citation, date de revue) ; consulter ensuite `knowledge/` pour le contexte.
4. Lire le playbook `actions/` adapté.
5. Vérifier la fraîcheur des données dans `data/`.
6. Produire un résultat traçable dans un espace de travail hors du dépôt.
7. Demander une validation humaine avant toute modification des connaissances ou diffusion externe.

## Export pour les agents

- [export/world-model.json](export/world-model.json) — toutes les assertions, triées par id, sources résolues et date de revue (`revoir_avant`). Format versionné (`format`), champs décrits par [schemas/assertion.schema.json](schemas/assertion.schema.json). Les ids sont stables : un agent peut citer `etiquetage.sans-gluten.seuil`.
- [export/assertions.xml](export/assertions.xml) — flux RSS 2.0 des assertions : un élément par assertion et par vérification (`guid` = `id@verifie_le`), pour suivre les ajouts et les revérifications dans un lecteur RSS ou un agent. URL : https://gluten.nicolasjouanno.com/assertions.xml
- [llms.txt](llms.txt) — index pour les agents qui découvrent le dépôt ; ce n'est pas une API.

### Sur le web, pour les agents

Le dossier [docs/](docs/) est publié tel quel par GitHub Pages (branche `main`, dossier `/docs`, sans build ni workflow) sur https://gluten.nicolasjouanno.com. Il ne contient aucun HTML : le site s'adresse aux agents IA, les humains lisent le dépôt.

- https://gluten.nicolasjouanno.com/llms.txt — index (même contenu que [llms.txt](llms.txt))
- https://gluten.nicolasjouanno.com/world-model.json — l'export complet
- https://gluten.nicolasjouanno.com/assertions.xml — le flux RSS
- https://gluten.nicolasjouanno.com/a/etiquetage.sans-gluten.seuil.json — une assertion par fichier, à l'URL stable `/a/<id>.json`, pour qu'un agent la cite
- https://gluten.nicolasjouanno.com/assertion.schema.json — le schéma
- https://gluten.nicolasjouanno.com/gluten-check.json — la table de décision du gluten check
- https://gluten.nicolasjouanno.com/skills/gluten-check/SKILL.md — le skill gluten check
- https://gluten.nicolasjouanno.com/resto-check.json — la grille du resto check (organismes par pays, signaux, enfants, questions)
- https://gluten.nicolasjouanno.com/skills/resto-check/SKILL.md — le skill resto check

### Gluten check : vérifier un produit depuis n'importe quelle IA

Donner l'URL https://gluten.nicolasjouanno.com à une IA (ChatGPT, Claude, Gemini, Grok, Meta AI, dans le chat ou un projet) ou à un agent (Claude Code, Codex, OpenClaw, Hermes) suffit : la racine redirige vers `llms.txt`, qui contient la procédure en ligne. L'IA demande une photo de la liste des ingrédients, applique les règles, et en cas de doute demande le code-barres pour interroger Open Food Facts. Le verdict reste « probablement sans gluten » au mieux, jamais une garantie.

- Règles : [data/gluten-check/regles.json](data/gluten-check/regles.json), chacune liée aux assertions qui la fondent (contrôlé par `npm test`).
- Skill : [skills/gluten-check/SKILL.md](skills/gluten-check/SKILL.md), format Agent Skills, à installer tel quel dans un agent.

### Resto check : évaluer un restaurant depuis n'importe quelle IA

Même principe pour les restaurants : l'IA cherche d'abord l'établissement dans la liste de l'organisme de certification du pays, puis lit la carte et les avis récents, et rend un verdict (Certifié / Adapté aux cœliaques probable / Options sans gluten seulement / Doute), séparé pour les enfants et les adultes, avec les questions à poser au téléphone. Des options sans gluten ne rendent pas un restaurant sûr pour une personne cœliaque.

- Organismes : [data/resto-check/certifications.json](data/resto-check/certifications.json), par pays : niveau (audit, formation, déclaration, adhésion), signe en salle, liste publique, en application ou réservée aux membres, et citations recopiées des pages des organismes.
- Grille : [data/resto-check/regles.json](data/resto-check/regles.json), chaque signal fondé sur une assertion, un organisme ou une pratique de prudence signalée comme telle (contrôlé par `npm test`).
- Skill : [skills/resto-check/SKILL.md](skills/resto-check/SKILL.md).

`docs/` est entièrement généré par `npm run export` (fichiers orphelins supprimés) ; ne pas le modifier à la main.

Ces fichiers sont générés par `npm run export` et `npm test` échoue s'ils ne sont pas à jour. Pas de serveur MCP tant qu'un agent n'a pas besoin de requêtes : un fichier JSON statique se lit partout.

## Déploiement Hermes

Le dépôt est préparé pour [Hermes Agent](https://hermes-agent.nousresearch.com/docs/). La procédure et les limites de sécurité sont documentées dans [hermes/README.md](hermes/README.md).

La compétence Gluten est un skill de projet dans `.hermes/skills/gluten/`. Depuis la racine du dépôt, après revue du contenu, autoriser explicitement ses skills avec `hermes skills trust .`. Il n'est pas nécessaire de copier le skill dans `~/.hermes/skills/` ni de lancer un script d'installation.

Hermes utilise un modèle distant via API ; aucun modèle local n'est requis. Le dépôt de référence doit être monté en lecture seule pour le compte Hermes. Les brouillons et rapports sont écrits hors du dépôt. Les pipelines déterministes restent exécutés par GitHub Actions.

## Alfred comme harnais transversal

Alfred reste un dépôt indépendant. Seuls des skills transversaux sélectionnés et relus peuvent être exposés à Hermes via un répertoire externe dédié. Ne pas exposer directement toutes les compétences ni le `AGENTS.md` d'Alfred : ils contiennent aussi des règles personnelles et propres à d'autres projets.

Voir [hermes/alfred-integration.md](hermes/alfred-integration.md) pour la frontière d'intégration, la configuration Hermes et les permissions attendues.

## Données et maintenance

Les relevés Open Prices et Open Food Facts sont actualisés chaque mois par GitHub Actions. Les scripts et le world model sont testés avec `npm test` ; `npm run fraicheur` liste les assertions à revérifier, `npm run liens` les sources qui ne répondent plus, `npm run export` régénère l'export, le flux RSS, `llms.txt`, la page lisible et le site `docs/`. Node.js est versionné dans `.nvmrc`. Les données conservent leur date de génération, période, source et méthode. Les données contributives sont sous ODbL et ne constituent pas des statistiques exhaustives de la population.

## Principes

- Un fichier, une intention.
- Toute affirmation publique est sourcée et datée.
- Séparer faits, calculs, hypothèses, opinions et inconnues.
- Ne jamais transformer une donnée descriptive en conseil médical.
- Préserver les pipelines de connaissance ; supprimer uniquement les composants de présentation.
- Aucune publication, prise de contact ou modification de référence sans validation humaine.

## Licences

- Code (`scripts/`) : [MIT](LICENSE).
- Données et contenus (assertions, export, schémas, `knowledge/`, `llms.txt`) : [CC BY 4.0](LICENSE-DATA), en citant « Gluten — Nicolas Jouanno ». Les relevés Open Food Facts et Open Prices restent sous ODbL, les citations sous les conditions de leurs auteurs.
