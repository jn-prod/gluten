import assert from "node:assert/strict";
import test from "node:test";
import { releverSurcout } from "./application/relever-surcout.mjs";
test("le cas d'utilisation calcule un relevé avec les ports injectés", async () => {
  const categories = [];
  const releve = await releverSurcout({
    maintenant: () => "2026-12-01T00:00:00.000Z",
    produitsDeCategorie: async ({ categorie }) => { categories.push(categorie); return []; },
    prixEnFrance: async () => [],
  });
  assert.equal(releve.generated_at, "2026-12-01T00:00:00.000Z");
  assert.equal(releve.produits.length, 6);
  assert.deepEqual(categories, ["en:spaghetti", "en:penne", "en:fusilli", "en:sliced-breads", "en:flours", "en:biscuits", "en:breakfast-cereals", "en:meals"]);
});
