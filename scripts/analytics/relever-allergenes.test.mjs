import assert from "node:assert/strict";
import test from "node:test";
import { releverAllergenes } from "./application/relever-allergenes.mjs";
test("le cas d'utilisation injecte le client, l'attente et l'horloge", async () => {
  let appels = 0;
  let pauses = 0;
  const releve = await releverAllergenes({
    compterEnFrance: async () => { appels++; return appels === 1 ? 100 : 0; },
    attendre: async () => { pauses++; },
    maintenant: () => "2026-12-01T00:00:00.000Z",
  });
  assert.equal(releve.generated_at, "2026-12-01T00:00:00.000Z");
  assert.deepEqual(releve.periode, { depuis: "2026-12-01", jusqu: "2026-12-01" });
  assert.equal(appels, 1 + 14 * 2);
  assert.equal(pauses, 14 * 2);
  assert.equal(releve.allergenes.length, 14);
});
