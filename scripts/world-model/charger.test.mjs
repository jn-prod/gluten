import assert from "node:assert/strict";
import test from "node:test";
import { chargerWorldModel } from "./application/charger.mjs";
test("charge les ressources requises via le port injecté", () => {
  const lus = [];
  const donnees = {
    "data/world-model/assertions.json": [{ id: "a" }],
    "data/world-model/sources.json": { source: {} },
    "schemas/assertion.schema.json": { type: "array" },
    "schemas/source.schema.json": { type: "object" },
  };
  const resultat = chargerWorldModel({ lireJson: (chemin) => { lus.push(chemin); return donnees[chemin]; } });
  assert.deepEqual(lus, Object.keys(donnees));
  assert.deepEqual(resultat.assertions, [{ id: "a" }]);
  assert.deepEqual(resultat.sources, { source: {} });
  assert.deepEqual(resultat.schemas.assertion, { type: "array" });
  assert.deepEqual(resultat.schemas.source, { type: "object" });
});
