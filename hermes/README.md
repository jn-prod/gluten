# Déployer Gluten avec Hermes Agent

Cette intégration cible un petit VPS : Hermes tourne sur la machine, tandis que le modèle est appelé via une API distante. Aucun LLM local, Docker, navigateur automatisé ou sous-agent n'est nécessaire pour le premier déploiement.

## Architecture

- **Hermes** : orchestration, dialogue Telegram, lecture des fichiers, veille et rédaction.
- **Modèle** : fournisseur distant configuré dans Hermes ; les clés restent dans `~/.hermes/.env`.
- **Connaissances** : clone du dépôt Gluten, monté en lecture seule pour le compte de l'agent.
- **Compétence** : `hermes/skills/gluten/SKILL.md`, installable dans le répertoire de skills Hermes.
- **Espace de travail** : répertoire séparé, inscriptible par l'agent, hors du dépôt.
- **Collecte et calculs** : GitHub Actions et scripts existants ; Hermes ne devient pas le pipeline de données.

## Pré-requis recommandés

Pour le VPS de départ : 2 vCPU, environ 4 Gio de RAM, pas de modèle local. Prévoir de l'espace disque pour Hermes, ses sessions et ses journaux. Le disque ayant déjà peu de marge, vérifier l'espace avant l'installation et surveiller les logs.

## Installation

Installer Hermes sous un compte Unix dédié, sans privilèges sudo. Ne pas lancer le gateway sous root.

1. Installer Hermes en suivant la [documentation officielle](https://hermes-agent.nousresearch.com/docs/).
2. Cloner la branche validée de Gluten dans un chemin stable, par exemple `/opt/gluten`.
3. Rendre le dépôt lisible mais non inscriptible par le compte Unix Hermes.
4. Créer un espace de travail privé et inscriptible, par exemple `/var/lib/gluten-agent/workspace`.
5. Depuis la racine du dépôt, installer la compétence :

   ```bash
   bash scripts/hermes/install-skill.sh
   ```

6. Configurer le fournisseur de modèle et Telegram avec les commandes interactives Hermes. Les secrets doivent être saisis dans Hermes et stockés dans `~/.hermes/.env`, jamais dans Git, une conversation ou un fichier de ce dépôt.
7. Configurer le répertoire de travail Hermes pour que ses sessions démarrent dans `/opt/gluten`, afin que `HERMES.md` soit détecté.

## Configuration Hermes

Après l'installation et le choix du fournisseur, vérifier la configuration avec `hermes config check`. Le terminal doit utiliser le backend local et le répertoire de travail du dépôt :

```yaml
terminal:
  backend: local
  cwd: /opt/gluten
```

Ce choix n'est sûr que si Hermes s'exécute sous le compte dédié, sans sudo, et si le dépôt est réellement non inscriptible par ce compte. Le backend local donne au processus les droits Unix de ce compte ; ce n'est pas un bac à sable.

Au démarrage, conserver uniquement les outils nécessaires : lecture de fichiers, recherche web et terminal local si nécessaire. Désactiver le navigateur automatisé, les sous-agents et les intégrations de publication au début. N'ajouter Telegram qu'après avoir activé l'authentification/pairing et restreint les utilisateurs autorisés.

## Vérifications initiales

Depuis la racine du dépôt :

```bash
npm test
hermes config check
```

Dans une première conversation Hermes, demander :
- de lire `HERMES.md`, `agent/SYSTEM.md`, `agent/safety.md` et `WORLD_MODEL.md` ;
- de résumer les trois fonctions du projet ;
- de produire un bref rapport d'observation dans l'espace de travail ;
- de confirmer qu'il n'a modifié aucun fichier du dépôt.

Vérifier les permissions Unix et l'absence de fichiers modifiés dans le dépôt après cet essai.

## Exploitation

- Démarrer par des tâches ponctuelles, puis ajouter une veille planifiée après validation de la qualité.
- Faire écrire les livrables dans l'espace de travail, jamais dans le clone de référence.
- Utiliser GitHub Actions pour la collecte mensuelle et les tests déterministes.
- Toute proposition de mise à jour des connaissances doit inclure sources, date, statut de vérification et diff proposé.
- Toute publication, prise de contact ou intervention d'influence reste soumise à une validation humaine explicite.

## Limites

Cette intégration fournit les instructions et la compétence du projet. Elle ne configure pas à elle seule les identifiants Telegram, le fournisseur de modèle, le service systemd, les permissions Unix ou les sauvegardes du VPS. Ces éléments doivent être configurés et vérifiés sur la machine.
