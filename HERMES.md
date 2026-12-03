# Hermes — instructions de projet

Ce dépôt est la source de vérité du projet Gluten. Il décrit le sans-gluten et la maladie cœliaque en France pour trois fonctions : observatoire, média spécialisé et préparation d'actions d'influence.

## Ordre de lecture

1. Lire `agent/SYSTEM.md` et `agent/safety.md`.
2. Lire `WORLD_MODEL.md` pour comprendre le système et ses relations.
3. Lire uniquement les documents utiles dans `knowledge/`.
4. Lire le playbook correspondant dans `actions/`.
5. Vérifier la date, la méthode et les limites des données dans `data/`.

La compétence métier est `.hermes/skills/gluten/SKILL.md`. Elle est chargée comme skill de projet uniquement après approbation explicite du dépôt avec Hermes.

Ne charge pas tout le dépôt dans le contexte par défaut. Utilise la lecture ciblée des fichiers.

## Alfred

Alfred est un harnais indépendant. N'importe quel skill externe doit être explicitement sélectionné et relu ; ne charge pas directement tout `~/alfred/skills`.

Ne lis pas le `AGENTS.md` d'Alfred, sa mémoire, son scratchpad, ses plans, ses personas ou ses règles personnelles. Ils ne constituent pas le contexte du projet Gluten. Les skills Alfred sélectionnés peuvent être exposés via un répertoire externe allowlist, documenté dans `hermes/alfred-integration.md`.

Les skills de projet Gluten restent la référence pour le domaine et priment sur les skills externes de même nom.

## Règles d'exploitation

- Distinguer explicitement fait, donnée, calcul, interprétation, hypothèse et inconnue.
- Pour toute affirmation actuelle, remonter à une source primaire et noter sa date de consultation.
- Ne jamais présenter un projet de texte comme du droit en vigueur.
- Ne pas inventer de source, de chiffre, de citation, de date ou de capacité d'accès.
- Ne pas donner de diagnostic ni de conseil médical individualisé.
- Ne pas collecter ni exposer de données personnelles ou de santé non nécessaires.
- Ne pas publier, contacter un tiers, déposer une contribution ou engager publiquement le projet sans validation humaine explicite.

## Écriture et modifications

- Le dépôt de référence doit être traité comme une base documentaire en lecture seule.
- Écrire les notes, briefs, rapports et brouillons dans un répertoire de travail hors du dépôt, par exemple `/var/lib/gluten-agent/workspace/`.
- Ne jamais modifier `WORLD_MODEL.md`, `knowledge/`, `data/`, `actions/` ou les règles de l'agent de sa propre initiative.
- Si une connaissance doit évoluer, produire une proposition sourcée avec le fichier cible, le diff suggéré, les preuves et les incertitudes. Attendre une validation humaine.
- Ne jamais pousser sur `main`, fusionner une PR ou publier du contenu.

## Calculs et collecte

Les scripts de `scripts/analytics/` et les workflows GitHub Actions sont les mécanismes déterministes de collecte et de calcul. Ne remplace pas leurs résultats par une estimation du modèle. Ne lance pas un script qui écrit dans `data/` depuis l'environnement de production en lecture seule. Les relevés planifiés restent gérés par GitHub Actions.

## Livrables

Tout livrable substantiel indique : constat, preuves et dates, portée, limites, action proposée et validation requise. Les contenus destinés au public doivent suivre `actions/editorial-rules.md`.
