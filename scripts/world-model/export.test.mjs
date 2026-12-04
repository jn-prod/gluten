import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { exporter, fichiers } from "./export.mjs";
import { charger } from "./world-model.mjs";

const base = charger();
const lire = (chemin) => readFileSync(new URL(`../../${chemin}`, import.meta.url), "utf8");

test("les fichiers exportés sont à jour avec les données (npm run export)", () => {
  for (const [chemin, contenu] of Object.entries(fichiers(base))) assert.equal(lire(chemin), contenu, chemin);
});

test("l'export est trié, résout ses sources et donne une date de revue", () => {
  const { assertions } = exporter(base);
  const ids = assertions.map(({ id }) => id);
  assert.deepEqual(ids, [...ids].sort((a, b) => a.localeCompare(b)));
  for (const assertion of assertions) {
    assert.match(assertion.revoir_avant, /^\d{4}-\d{2}-\d{2}$/);
    for (const source of assertion.sources) assert.match(source.url, /^https:\/\//);
  }
});

test("llms.txt suit le format llmstxt.org : titre, résumé, sections de liens", () => {
  const llms = lire("llms.txt");
  assert.match(llms, /^# Gluten\n\n> /);
  assert.match(llms, /\n## Données\n\n- \[world-model\.json\]\(https:\/\//);
});
