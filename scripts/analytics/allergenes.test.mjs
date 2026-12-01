import assert from "node:assert/strict";
import test from "node:test";
import { ALLERGENES, BASE, repartition, requetes } from "./allergenes.mjs";

test("couvre les 14 allergènes réglementaires", () => {
  assert.equal(ALLERGENES.length, 14);
  assert.equal(new Set(ALLERGENES.map((a) => a.tag)).size, 14);
});

test("les traces excluent les produits qui ont l'allergène dans la recette", () => {
  const { recette, traces } = requetes("en:gluten");
  assert.equal(recette, `${BASE} AND allergens_tags:"en:gluten"`);
  assert.match(traces, /traces_tags:"en:gluten" AND NOT allergens_tags:"en:gluten"$/);
});

test("calcule les parts et trie par part totale", () => {
  const parTag = Object.fromEntries(ALLERGENES.map(({ tag }) => [tag, { recette: 0, traces: 0 }]));
  parTag["en:gluten"] = { recette: 300, traces: 70 };
  parTag["en:milk"] = { recette: 400, traces: 10 };
  const [lait, gluten] = repartition({ base: 1000, parTag });
  assert.equal(lait.allergene, "Lait");
  assert.deepEqual(
    { r: gluten.part_recette, t: gluten.part_traces, total: gluten.part_totale, hors: gluten.traces_hors_recette },
    { r: 30, t: 7, total: 37, hors: 10 },
  );
});

test("refuse une base vide", () => {
  assert.throws(() => repartition({ base: 0, parTag: {} }), /base vide/);
});
