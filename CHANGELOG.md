# Changelog

## 0.1.1

### Patch Changes

- 5583e24: Distribue le skill d’analyse détaillée des plats dans les exports et les environnements d’agents, et renforce les garde-fous d’architecture pour détecter automatiquement les modules et leurs frontières.

Les entrées antérieures à l'adoption de Changesets ont été reconstituées à partir des descriptions des pull requests fusionnées. Elles décrivent l'évolution du dépôt, pas une garantie que chaque fonctionnalité historique est encore présente.

## 0.1.0 — 2026-12-06

Première version suivie par Changesets. Historique reconstitué des principales évolutions du dépôt.

### Fondations et périmètre

- Création du dépôt Gluten autonome, transfert de l'observatoire, des scripts et des tests depuis le projet d'origine (MR [#2](https://github.com/jn-prod/gluten/pull/2)).
- Évolution d'un site et quiz vers un contexte de référence ouvert, structuré et consommable par des IA ; retrait des éléments d'interface et des fonctions éditoriales hors périmètre (MR [#8](https://github.com/jn-prod/gluten/pull/8), [#10](https://github.com/jn-prod/gluten/pull/10), [#18](https://github.com/jn-prod/gluten/pull/18)).
- Clarification du caractère réutilisable et impersonnel des connaissances et contributions (MR [#19](https://github.com/jn-prod/gluten/pull/19)).

### World Model et publication

- Introduction des assertions atomiques sourcées, de leur schéma, de la politique de fraîcheur et d'un export déterministe destiné aux agents (MR [#13](https://github.com/jn-prod/gluten/pull/13)).
- Ajout d'un flux RSS des assertions et de leurs revérifications (MR [#14](https://github.com/jn-prod/gluten/pull/14)).
- Publication des exports machine-readable sur GitHub Pages, avec fiches individuelles et schémas (MR [#15](https://github.com/jn-prod/gluten/pull/15)).

### Procédures de vérification

- Ajout de la procédure de vérification des produits à partir de leur étiquette et des données Open Food Facts (MR [#16](https://github.com/jn-prod/gluten/pull/16)).
- Ajout de l'évaluation des restaurants et des organismes de certification par pays (MR [#17](https://github.com/jn-prod/gluten/pull/17)).
- Ajout des procédures d'investigation des mentions de traces et de préparation d'une éventuelle démarche auprès des autorités (MR [#23](https://github.com/jn-prod/gluten/pull/23)).
- Enrichissement de l'analyse des menus et des prix, puis séparation de l'évaluation globale du restaurant et de l'analyse détaillée des plats (MR [#26](https://github.com/jn-prod/gluten/pull/26), [#27](https://github.com/jn-prod/gluten/pull/27)).

### Qualité et automatisation

- Ajout du contrôle d'hygiène documentaire et des instructions (MR [#20](https://github.com/jn-prod/gluten/pull/20)).
- Extension des contrôles aux données structurées et à la syntaxe JSON (MR [#21](https://github.com/jn-prod/gluten/pull/21)).
- Validation des contrats de données et de la cohérence des exports publiés (MR [#22](https://github.com/jn-prod/gluten/pull/22)).
- Automatisation de la validation des exports, tests, documents et assertions dans GitHub Actions (MR [#25](https://github.com/jn-prod/gluten/pull/25)).

---

Les versions suivantes sont générées par Changesets à partir des pull requests fusionnées sur `main`.
