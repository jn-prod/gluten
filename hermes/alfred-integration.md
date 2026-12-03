# Intégrer Alfred à Hermes

Alfred et Gluten restent deux dépôts indépendants. Alfred fournit éventuellement des procédures transversales ; Gluten reste propriétaire de son domaine, de ses faits et de ses règles éditoriales. Hermes est le runtime qui les utilise.

## Ce qui est partagé

Partager uniquement des skills Alfred explicitement sélectionnés, relus et réellement génériques. Les exposer à Hermes via un répertoire d'export dédié, par exemple `/opt/alfred/hermes-skills/`, contenant uniquement les skills autorisés.

Ne pas configurer directement `~/alfred/skills` comme répertoire externe : il contient aussi des compétences personnelles ou propres à d'autres projets (stratégie, personas, écriture personnelle, mémoire, etc.). Une découverte trop large ferait entrer ces règles dans le contexte de Gluten.

Dans `~/.hermes/config.yaml`, le répertoire allowlist peut être déclaré ainsi :

```yaml
skills:
  external_dirs:
    - /opt/alfred/hermes-skills
```

Le chemin est un exemple : l'adapter à l'installation réelle. N'ajouter un skill qu'après revue de son contenu, de ses scripts et de ses accès externes.

Les skills locaux du projet sont prioritaires sur les skills locaux Hermes et les répertoires externes. Le skill métier `gluten` reste donc dans `.hermes/skills/gluten/`.

## Ce qui n'est pas partagé

Ne pas importer dans Gluten ni charger globalement :

- le `AGENTS.md` d'Alfred : il contient l'identité d'Alfred, des informations personnelles, une mémoire et des règles propres à d'autres projets ;
- son scratchpad, ses plans, ses domaines, ses personas et sa mémoire ;
- ses règles de publication, de travail, de calendrier ou de gestion personnelle ;
- ses hooks Claude Code et Codex comme s'ils étaient des hooks Hermes ;
- son mécanisme de push différé et de rebase automatique.

Les instructions de projet Hermes ne chargent qu'une seule source de contexte par session : conserver `HERMES.md` comme source de vérité propre à Gluten. Ne pas ajouter un `AGENTS.md` concurrent en supposant que les deux seront cumulés.

## Permissions et confiance

Hermes ne charge pas automatiquement les skills d'un dépôt non approuvé. Après revue du dépôt, l'autoriser explicitement depuis sa racine :

```bash
hermes skills trust /opt/gluten
hermes skills list
```

Les répertoires externes de skills ne constituent pas une frontière de sécurité en écriture : si le processus Hermes peut modifier leurs fichiers, il peut les altérer. Le répertoire allowlist doit être protégé par les permissions du système de fichiers et appartenir à un compte administrateur distinct du compte Hermes. Le compte Hermes ne doit disposer que de la lecture.

La confiance accordée au dépôt autorise ses skills à être proposés à l'agent ; elle ne remplace ni la revue de code ni les permissions Unix. Toute mise à jour du dépôt peut modifier les skills : revoir les changements avant de relancer Hermes.

## Répartition des responsabilités

| Élément | Source de vérité |
|---|---|
| Identité et préférences personnelles d'Alfred | Alfred, hors du contexte Gluten |
| Skills transversaux sélectionnés | Répertoire allowlist Alfred |
| Domaine sans-gluten et maladie cœliaque | `WORLD_MODEL.md`, `knowledge/`, `data/` |
| Procédures métier Gluten | `actions/` et `.hermes/skills/gluten/` |
| Règles d'exécution de Gluten | `HERMES.md` et `agent/` |
| Brouillons et rapports | Espace de travail hors du dépôt |
| Collectes et calculs reproductibles | Scripts et GitHub Actions |

Une information durable ne doit avoir qu'une seule source de vérité. La mémoire Hermes peut conserver des préférences opérationnelles, mais ne remplace pas les faits, les sources ou les décisions versionnés dans Gluten.
