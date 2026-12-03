# Déployer Gluten avec Hermes Agent

Cette intégration cible un petit VPS : Hermes tourne sur la machine, tandis que le modèle est appelé via une API distante. Aucun LLM local, Docker, navigateur automatisé ou sous-agent n'est nécessaire pour le premier déploiement.

## Architecture

- **Hermes** : runtime, orchestration, dialogue, outils et planification.
- **Alfred** : harnais transversal séparé ; seuls des skills génériques sélectionnés peuvent être partagés.
- **Modèle** : fournisseur distant configuré dans Hermes ; les clés restent dans l'environnement Hermes, jamais dans Git.
- **Connaissances** : clone du dépôt Gluten, monté en lecture seule pour le compte de l'agent.
- **Skill métier** : `.hermes/skills/gluten/SKILL.md`, versionné avec le projet et activé après approbation du dépôt.
- **Espace de travail** : répertoire séparé, inscriptible par l'agent, hors du dépôt.
- **Collecte et calculs** : GitHub Actions et scripts existants ; Hermes ne devient pas le pipeline de données.

## Pré-requis recommandés

Pour le VPS de départ : 2 vCPU et environ 4 Gio de RAM, sans modèle local. Prévoir de l'espace disque pour Hermes, ses sessions et ses journaux. Vérifier l'espace disponible avant l'installation et surveiller les logs.

## Installation

Installer Hermes sous un compte Unix dédié, sans privilèges sudo. Ne pas lancer le gateway sous root.

1. Installer Hermes en suivant la [documentation officielle](https://hermes-agent.nousresearch.com/docs/).
2. Cloner la branche validée de Gluten dans un chemin stable, par exemple `/opt/gluten`.
3. Rendre le dépôt lisible mais non inscriptible par le compte Unix Hermes.
4. Créer un espace de travail privé et inscriptible, par exemple `/var/lib/gluten-agent/workspace`.
5. Depuis la racine du dépôt, après avoir relu `HERMES.md` et `.hermes/skills/gluten/SKILL.md`, approuver les skills de ce dépôt :

   ```bash
   hermes skills trust .
   hermes skills list
   ```

6. Configurer le fournisseur de modèle et les canaux de messagerie avec les commandes interactives Hermes. Les secrets doivent rester dans la configuration privée de Hermes, jamais dans Git, une conversation ou un fichier de ce dépôt.
7. Démarrer Hermes depuis la racine du dépôt ou configurer explicitement le workspace de la session sur ce chemin. Vérifier que le contexte projet est bien chargé.

Il n'y a pas de copie du skill vers `~/.hermes/skills/` : le dépôt est sa source de vérité. Les skills de projet sont découverts dans `.hermes/skills/` et nécessitent une approbation explicite du dépôt.

## Partager des skills Alfred

Ne pas exposer directement `~/alfred/skills`. Ce répertoire contient des compétences personnelles ou propres à d'autres projets. Créer un répertoire allowlist contenant uniquement les skills transversaux qui ont été relus, puis le déclarer dans `~/.hermes/config.yaml` :

```yaml
skills:
  external_dirs:
    - /opt/alfred/hermes-skills
```

Le chemin est indicatif et doit correspondre à l'installation réelle. Voir [alfred-integration.md](alfred-integration.md) pour les règles de sélection, de priorité et de permissions.

## Configuration et sécurité

Le terminal local donne au processus les droits Unix de son compte ; ce n'est pas un bac à sable. Le compte Hermes ne doit pas avoir sudo, ne doit pas pouvoir écrire dans le dépôt Gluten et ne doit pas pouvoir modifier les skills Alfred partagés.

Les répertoires externes de skills ne sont pas protégés en écriture par Hermes : leurs permissions doivent être imposées par le système de fichiers, avec un propriétaire distinct du compte Hermes. Un répertoire allowlist ne remplace pas cette protection.

Au démarrage, conserver uniquement les outils nécessaires : lecture de fichiers, recherche web et terminal local si nécessaire. Désactiver le navigateur automatisé, les sous-agents et les intégrations de publication au début. N'ajouter un canal de messagerie qu'après avoir activé l'authentification/pairing et restreint les utilisateurs autorisés.

## Vérifications initiales

Depuis la racine du dépôt :

```bash
npm test
hermes skills list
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

Cette intégration fournit les instructions et les skills du projet. Elle ne configure pas à elle seule les identifiants, le fournisseur de modèle, le service systemd, les permissions Unix, les sauvegardes ou les connexions externes du VPS. Ces éléments doivent être configurés et vérifiés sur la machine.
