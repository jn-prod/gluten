# Gluten ou pas gluten ?

Quiz pour rendre visible le réflexe quotidien : gluten, sans gluten, ou ça dépend.

Extrait de [jn-prod/jn-prod](https://github.com/jn-prod/jn-prod), au dernier état Jekyll du dépôt (avant le commit `docs: textes seuls, sans Jekyll`). Le build reprend le `Gemfile` Jekyll 4.4, la feuille Sass et les données du quiz :

- `_data/gluten_quiz.yml` — 45 aliments (facile 10, moyen 15, difficile 20)
- `_data/gluten_quiz_sources.yml` — sources citées (UE 1169/2011, UE 828/2014, AFDIAG, étude de contamination)

## Site

Publié sur GitHub Pages : [https://jn-prod.github.io/gluten/](https://jn-prod.github.io/gluten/)

## Build

```bash
npm ci
bundle install
bundle exec jekyll build
```

Le workflow `.github/workflows/pages.yml` fait la même chose puis déploie `_site`.
