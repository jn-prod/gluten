import assert from "node:assert/strict";
import test from "node:test";
import { classer, comparer, estSansGluten, fenetre, mediane, prixAuKilo } from "./surcout.mjs";

test("un produit est sans gluten par son label ou sa catégorie", () => {
  assert.ok(estSansGluten({ labels_tags: ["en:no-gluten"] }));
  assert.ok(estSansGluten({ categories_tags: ["en:gluten-free-pastas"] }));
  assert.ok(!estSansGluten({ labels_tags: ["en:organic"], categories_tags: ["en:pastas"] }));
});

test("le standard exclut le sans gluten, les noms ambigus et, pour la farine, ce qui n'est pas du blé", () => {
  const produits = [
    { code: "sg", labels_tags: ["en:no-gluten"], categories_tags: ["en:flours"] },
    { code: "ble", categories_tags: ["en:flours", "en:wheat-flours"] },
    { code: "riz", categories_tags: ["en:flours", "en:rice-flours"] },
    { code: "nom", product_name: "Farine sans gluten", categories_tags: ["en:flours", "en:wheat-flours"] },
  ];
  const { sansGluten, reference } = classer(produits, { standard: "en:wheat-flours" });
  assert.deepEqual(sansGluten.map((p) => p.code), ["sg"]);
  assert.deepEqual(reference.map((p) => p.code), ["ble"]);
});

test("les prix sont ramenés au kilo, hors prix au kilo, autre devise ou quantité douteuse", () => {
  const prix = [
    { price: 2, currency: "EUR", price_per: "UNIT" },
    { price: 9, currency: "EUR", price_per: "KILOGRAM" },
    { price: 2, currency: "CHF", price_per: null },
  ];
  assert.deepEqual(prixAuKilo({ product_quantity: 500, product_quantity_unit: "g" }, prix), [4]);
  assert.deepEqual(prixAuKilo({ product_quantity: 20 }, prix), []);
  assert.deepEqual(prixAuKilo({ product_quantity: 1, product_quantity_unit: "l" }, prix), []);
});

test("la médiane des médianes par produit et l'écart", () => {
  assert.equal(mediane([3, 1, 2]), 2);
  assert.equal(mediane([1, 2, 3, 4]), 2.5);
  assert.equal(mediane([]), null);
  const resultat = comparer("Pâtes", [[10, 10, 10, 10], [6]], [[2], [2, 4]]);
  assert.deepEqual(resultat.sans_gluten, { mediane_eur_kg: 8, produits: 2, prix: 5 });
  assert.deepEqual(resultat.standard, { mediane_eur_kg: 2.5, produits: 2, prix: 3 });
  assert.equal(resultat.ecart, 3.2);
  assert.equal(resultat.suffisant, false);
  assert.equal(comparer("Vide", [], [[2]]).ecart, null);
  const cinq = Array.from({ length: 5 }, () => [4]);
  assert.equal(comparer("Assez", cinq, cinq).suffisant, true);
});

test("la fenêtre couvre les douze mois qui précèdent le relevé", () => {
  assert.deepEqual(fenetre("2026-12-01T06:00:00.000Z"), { depuis: "2025-12-01", jusqu: "2026-12-01" });
});
