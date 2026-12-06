# Changesets

Chaque pull request ajoute un fichier `.changeset/*.md`. Les changements sans impact sur la version ajoutent un Changeset vide.

- Créer un Changeset : `pnpm dlx @changesets/cli@2.29.7`
- Créer un Changeset vide : `pnpm dlx @changesets/cli@2.29.7 --empty`

Les Changesets non vides alimentent la Release PR générée sur `main`. Sa fusion met à jour `package.json` et `CHANGELOG.md`, puis GitHub Actions crée une GitHub Release. Aucun package npm n'est publié.
