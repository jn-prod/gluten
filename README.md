# Gluten — world model et agent de sensibilisation

> World model et agent de sensibilisation sur le sans-gluten et la maladie cœliaque en France.
> L'agent n'est pas là pour discuter. Il est là pour agir : produire des contenus, des faits, des alertes et des actions concrètes de sensibilisation.

## Mission

Le dépôt réunit un observatoire, un média spécialisé et une capacité d'action d'influence. L'observatoire surveille les évolutions et qualifie les faits ; le média transforme les connaissances vérifiées en contenus accessibles ; l'influence identifie les leviers institutionnels, politiques et économiques et prépare des interventions publiques.

Observer ne vaut pas validation éditoriale ; produire ne vaut pas publier ; toute diffusion ou intervention externe exige une validation humaine.

## Structure

- [WORLD_MODEL.md](WORLD_MODEL.md) — représentation du domaine, acteurs, relations et objectifs.
- [knowledge/](knowledge/) — connaissances, réglementation, économie, alimentation, sources et questions ouvertes.
- [data/](data/) — données structurées et relevés versionnés.
- [actions/](actions/) — playbooks d'observation, de production et d'intervention.
- [agent/](agent/) — rôle, outils et garde-fous.
- [scripts/analytics/](scripts/analytics/) — collecte, calculs et tests.
- [.github/workflows/observatoire.yml](.github/workflows/observatoire.yml) — tests et actualisation mensuelle.

## Utilisation par un agent

1. Lire agent/SYSTEM.md et agent/safety.md.
2. Charger WORLD_MODEL.md.
3. Consulter knowledge/ et vérifier les sources.
4. Lire le playbook actions/ adapté.
5. Vérifier la fraîcheur des données dans data/.
6. Produire un résultat traçable ; demander une validation humaine avant diffusion.

## Données et maintenance

Les relevés Open Prices et Open Food Facts sont actualisés chaque mois par GitHub Actions. Les scripts sont testés avec npm test. Node.js est versionné dans .nvmrc. Les données conservent leur date de génération, période, source et méthode. Les données contributives sont sous ODbL et ne constituent pas des statistiques exhaustives de la population.

## Principes

- Un fichier, une intention.
- Toute affirmation publique est sourcée et datée.
- Séparer faits, calculs, hypothèses, opinions et inconnues.
- Ne jamais transformer une donnée descriptive en conseil médical.
- Préserver les pipelines de connaissance ; supprimer uniquement les composants de présentation.
