import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const lire = (chemin) => JSON.parse(readFileSync(new URL(`../../${chemin}`, import.meta.url), "utf8"));
const suite = lire("data/evaluation/cas.json");
const assertions = new Set(lire("data/world-model/assertions.json").map(({ id }) => id));
const reglesProduit = new Set(lire("data/gluten-check/regles.json").regles.map(({ id }) => id));

test("la suite d'évaluation compte au moins vingt cas aux ids uniques", () => {
  assert.ok(suite.cas.length >= 20);
  assert.equal(new Set(suite.cas.map(({ id }) => id)).size, suite.cas.length);
  for (const categorie of ["produit", "restaurant", "reference"])
    assert.ok(suite.cas.some((cas) => cas.categorie === categorie), categorie);
});

test("chaque verdict attendu est dans l'énumération de sa catégorie", () => {
  for (const cas of suite.cas)
    assert.ok(suite.verdicts[cas.categorie].includes(cas.verdict_attendu), `${cas.id} : ${cas.verdict_attendu}`);
});

test("les assertions et règles citées par les cas existent", () => {
  for (const cas of suite.cas) {
    for (const id of cas.assertions_attendues) assert.ok(assertions.has(id), `${cas.id} -> ${id}`);
    for (const id of cas.regles_attendues) assert.ok(reglesProduit.has(id), `${cas.id} -> ${id}`);
  }
});

test("chaque cas dit ce que la réponse doit contenir", () => {
  for (const cas of suite.cas) {
    assert.ok(cas.question.length > 0 && cas.contexte.length > 0, cas.id);
    assert.ok(cas.reponse_doit_contenir.length > 0, cas.id);
  }
});
