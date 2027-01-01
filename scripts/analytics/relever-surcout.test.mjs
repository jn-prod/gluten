import assert from "node:assert/strict";
import test from "node:test";
import { releverSurcout } from "./application/relever-surcout.mjs";
test("le cas d'utilisation calcule un relevé avec les ports injectés", async () => {
  const categories = [];
  const horloge = ["2026-12-01T00:00:00.000Z", "2026-12-01T00:20:00.000Z"];
  const releve = await releverSurcout({
    maintenant: () => horloge.shift(),
    produitsDeCategorie: async ({ categorie }) => { categories.push(categorie); return []; },
    prixEnFrance: async () => [],
  });
  // generated_at = fin du relevé ; la période reste la fenêtre figée au début,
  // avec sa nature explicite, propre à la source prix.
  assert.equal(releve.generated_at, "2026-12-01T00:20:00.000Z");
  assert.deepEqual(releve.periode, { depuis: "2025-12-01", jusqu: "2026-12-01", nature: "fenetre_glissante_12_mois" });
  assert.equal(releve.produits.length, 6);
  assert.deepEqual(categories, ["en:spaghetti", "en:penne", "en:fusilli", "en:sliced-breads", "en:flours", "en:biscuits", "en:breakfast-cereals", "en:meals"]);
});
