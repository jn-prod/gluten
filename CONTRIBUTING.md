# Contribuer à Gluten

Consultez aussi [GOVERNANCE.md](GOVERNANCE.md) pour le modèle de décision et [SECURITY.md](SECURITY.md) pour signaler une vulnérabilité. Les issues et pull requests utilisent les modèles du dépôt.

Gluten est un contexte de référence : chaque contribution doit pouvoir être vérifiée par quelqu'un d'autre, sans vous croire sur parole. Les propositions passent par une pull request.

## Suivi du travail

GitHub Issues est la source de vérité pour le travail à réaliser dans ce dépôt. Utiliser les formulaires de `.github/ISSUE_TEMPLATE/` et les labels existants. Rechercher une issue existante avant d'en ouvrir une nouvelle.

Ne pas maintenir de TODO, PLAN, liste de tâches ou backlog dans les fichiers du dépôt. Un plan d'exécution peut être utilisé temporairement, mais ne doit pas être persisté dans les données, les notes, les skills ou les exports. Les issues et pull requests restent les seuls artefacts durables de suivi.

## Changeset obligatoire

Chaque pull request doit ajouter au moins un fichier `.changeset/*.md`. Le contrôle CI vérifie que le fichier est ajouté dans la pull request courante : un Changeset présent dans la branche de base ne suffit pas.

Créer un Changeset interactif :

```bash
pnpm dlx @changesets/cli@2.29.7
```

Pour une contribution sans impact sur la version ou le changelog (documentation, CI, maintenance interne), créer un Changeset vide :

```bash
pnpm dlx @changesets/cli@2.29.7 --empty
```

Un Changeset non vide doit choisir le niveau d'impact adapté (`patch`, `minor` ou `major`) et expliquer le changement en français. Exemple :

```md
---
"gluten": patch
---

Corrige la validation des références de sources.
```

Après fusion sur `main`, l'action Changesets regroupe les changements en attente dans une Release PR. Cette PR met à jour `package.json` et `CHANGELOG.md`. Sa fusion déclenche la création d'un tag et d'une GitHub Release. Le dépôt ne publie aucun package npm.

## Architecture des scripts

Tout nouveau script et toute évolution de script suivent l'architecture hexagonale décrite dans `AGENTS.md`.

- Le domaine reste pur et testable sans réseau, filesystem ni processus.
- Les cas d'utilisation orchestrent le domaine au travers de ports.
- Les adapters encapsulent les APIs, le filesystem et les autres effets de bord.
- Les entrypoints assemblent les dépendances et déclenchent les cas d'utilisation ; ils ne contiennent pas de logique métier.
- Les tests d'architecture doivent être mis à jour avec toute nouvelle couche ou exception.

Les modules historiques qui ne respectent pas encore ces frontières sont une dette de migration, pas un précédent à reproduire.

## Ajouter une assertion

1. **Trouver la source primaire** : texte officiel (EUR-Lex, Légifrance), administration, autorité sanitaire, organisme qui certifie, publication originale. Un article de presse ou une IA ne sont pas des sources primaires, mais peuvent mener à une.
2. **Ajouter la source** dans `data/world-model/sources.json` si elle n'y est pas : une clé courte (`ue-828`), titre, éditeur, nature, URL exacte (version consolidée si elle existe) et version ou date.
3. **Écrire l'assertion** dans `data/world-model/assertions.json`, en suivant `schemas/assertion.schema.json` :
   - `id` stable, `domaine.sujet.precision`, en minuscules ; ne jamais le changer une fois publié.
   - `domaine` (le schéma liste les domaines ouverts), `type` (`regle`, `definition`, `procedure`, `statistique`, `constat`), `juridiction` (`UE`, `FR`…), `statut`.
   - `enonce` : une seule idée, en français, fidèle à la source. C'est une reformulation : elle ne doit rien ajouter.
   - `sources` : la clé de la source, la `localisation` (article, annexe, page) et la `citation` **recopiée mot pour mot**.
   - `valide_du` / `valide_jusqu` : dates d'application connues, sinon `null`. Ne pas deviner.
   - `verifie_le` : le jour où vous avez relu la citation dans la source.
   - `valeur` pour un nombre (seuil, montant), `liens` vers d'autres assertions, `notes` pour une nuance ou une divergence entre sources.
4. **Régénérer et tester** :

   ```bash
   pnpm run export
   pnpm test
   pnpm run fraicheur
   ```

5. **Ouvrir la pull request** en indiquant, pour chaque assertion, l'URL de la source et la localisation de la citation. Ajouter le Changeset obligatoire décrit ci-dessus.

Un domaine nouveau (remboursement, diagnostic, cantine…) s'ouvre en l'ajoutant à l'énumération `domaine` du schéma, avec au moins quelques assertions tenues. Mieux vaut un domaine petit et à jour qu'un domaine large et périmé.

## Revérifier une assertion

Chaque type d'assertion a un délai de revue (`data/world-model/fraicheur.json`). Quand `pnpm run fraicheur` la signale, relire la source : si la citation est toujours là, mettre `verifie_le` à jour ; sinon, corriger l'énoncé et la citation, ou passer le `statut` à `abroge` avec `valide_jusqu`.

## Retirer une assertion

Une assertion publiée ne disparaît jamais sans trace. Pour la retirer ou la remplacer : la
supprimer de `data/world-model/assertions.json`, ajouter une entrée au registre
`data/world-model/retirees.json` (id, statut `retiree` ou `remplacee`, `remplacee_par` si
remplacée, date, raison), puis régénérer l'export. Son URL stable répond alors une tombstone
JSON qui dit de ne plus la citer ou pointe vers la remplaçante. Ne jamais réutiliser un id
retiré, et mettre à jour les règles et skills qui citaient l'assertion.

## Les procédures et l'observatoire

- **Règles des procédures** (`data/gluten-check/`, `data/resto-check/`) : chaque règle s'appuie sur des assertions ou un organisme cité ; une règle de simple prudence est marquée comme telle. Les tests le vérifient.
- **Skills** : modifier uniquement `skills/<nom>/SKILL.md`, source canonique. `pnpm run export` génère les répertoires de skills dans `.agents/skills/` (Codex et agents compatibles), `.claude/skills/` (Claude Code) et `docs/skills/` (publication). Ces copies sont intentionnelles : les agents découvrent les skills dans leurs emplacements conventionnels et attendent un répertoire contenant un `SKILL.md` ; un pointeur vers la source n'offre pas cette garantie. Ne jamais modifier les copies générées à la main. Les skills de traces partagent `schemas/trace-investigation.schema.json` ; ne jamais publier de données privées ou de correspondances non expurgées dans les données de l’observatoire.
- **Observatoire** (`data/observatoire.json`, `data/allergenes.json`) : produit par les scripts de `scripts/analytics/` et GitHub Actions. Proposer un changement de méthode dans le script et ses tests, jamais une valeur modifiée à la main. Les deux relevés (prix Open Prices, allergènes Open Food Facts) sont indépendants : chacun persiste son seul fichier, et l'échec d'une source laisse le fichier précédent de cette source intact sans empêcher l'autre relevé d'être publié. La fraîcheur se lit donc fichier par fichier, dans `generated_at` et `periode` (`nature` : fenêtre glissante de 12 mois pour les prix, instantané pour les allergènes) ; ne jamais supposer que les deux fichiers datent du même relevé. Les deux relevés (prix Open Prices, allergènes Open Food Facts) sont indépendants : chacun persiste son seul fichier, et l'échec d'une source laisse le fichier précédent de cette source intact sans empêcher l'autre relevé d'être publié. La fraîcheur se lit donc fichier par fichier, dans `generated_at` et `periode` (`nature` : fenêtre glissante de 12 mois pour les prix, instantané pour les allergènes) ; ne jamais supposer que les deux fichiers datent du même relevé.

## Ce qui n'a pas sa place ici

- Recettes, recommandations de produits ou d'adresses, articles, prises de position : construisez-les en dehors du dépôt, en citant ses ids.
- Données personnelles ou de santé, témoignages identifiants, informations sur des mineurs.
- Toute affirmation sans source primaire.

## Licence

En contribuant, vous acceptez que votre contribution soit publiée sous MIT pour le code et sous CC BY 4.0 pour les données et contenus (voir `LICENSE` et `LICENSE-DATA`).
