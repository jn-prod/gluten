# Gluten ou pas gluten ?

Quiz pour rendre visible le réflexe quotidien : gluten, sans gluten, ou ça dépend.

Extrait de [jn-prod/jn-prod](https://github.com/jn-prod/jn-prod), au dernier état Jekyll du dépôt (commit `7bd56ab`, avant « textes seuls, sans Jekyll »). Le build reprend le `Gemfile` Jekyll 4.4, la feuille Sass et les données du quiz :

- `_data/gluten_quiz.yml` — 45 aliments (facile 10, moyen 15, difficile 20)
- `_data/gluten_quiz_sources.yml` — sources citées (UE 1169/2011, UE 828/2014, AFDIAG, étude de contamination)

## Publication

Le workflow [Build and deploy to GitHub Pages](.github/workflows/pages.yml) construit le site avec Jekyll puis le déploie.

Une fois GitHub Pages activé (Settings → Pages → **GitHub Actions**), le quiz est servi sur :

https://jn-prod.github.io/gluten/

## Build local

```bash
npm ci
bundle install
bundle exec jekyll build
```
