import assert from "node:assert/strict";
import test from "node:test";
import { prixEnFrance, produitsDeCategorie } from "./openprices.mjs";

const repondre = (corps, ok = true) => ({ ok, status: ok ? 200 : 503, json: async () => corps });

test("parcourt toutes les pages d'une catégorie", async () => {
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(url);
    return repondre({ items: [{ code: String(urls.length) }], pages: 2 });
  };
  const produits = await produitsDeCategorie({ categorie: "en:spaghetti", fetchImpl });
  assert.deepEqual(produits.map((p) => p.code), ["1", "2"]);
  assert.match(urls[0], /categories_tags__contains=en%3Aspaghetti/);
  assert.match(urls[1], /page=2/);
});

test("ne garde du prix que son montant, son unité et sa devise, en France et dans la période", async () => {
  let url;
  const fetchImpl = async (u) => {
    url = u;
    return repondre({ items: [{ price: 2, price_per: "UNIT", currency: "EUR", owner: "x", location: { osm_name: "y" } }] });
  };
  const prix = await prixEnFrance({ code: "123", depuis: "2025-12-01", jusqu: "2026-12-01", fetchImpl });
  assert.deepEqual(prix, [{ price: 2, price_per: "UNIT", currency: "EUR" }]);
  assert.match(url, /location__osm_address_country=France&date__gte=2025-12-01&date__lte=2026-12-01/);
});

test("réessaie puis remonte l'échec du service", async () => {
  let appels = 0;
  const fetchImpl = async () => {
    appels += 1;
    return repondre({}, false);
  };
  await assert.rejects(prixEnFrance({ code: "1", depuis: "a", jusqu: "b", fetchImpl, pause: async () => {} }), /HTTP 503/);
  assert.equal(appels, 4);
});
