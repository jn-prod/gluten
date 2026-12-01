import assert from "node:assert/strict";
import test from "node:test";
import { compterEnFrance } from "./openfoodfacts.mjs";

const repondre = (corps, ok = true) => ({ ok, status: ok ? 200 : 503, json: async () => corps });
const sansPause = async () => {};

test("lit le compte de la France dans la facette des pays", async () => {
  let appel;
  const fetchImpl = async (url, options) => {
    appel = { url, options };
    return repondre({ facets: { countries_tags: { items: [{ key: "en:spain", count: 5 }, { key: "en:france", count: 42 }] } } });
  };
  assert.equal(await compterEnFrance({ requete: 'allergens_tags:"en:gluten"', fetchImpl, pause: sansPause }), 42);
  assert.match(appel.url, /facets=countries_tags/);
  assert.match(appel.url, /page_size=1/);
  assert.equal(appel.options.headers["User-Agent"], "gluten-observatoire/1.0");
});

test("compte zéro quand la France n'est pas dans la facette", async () => {
  const fetchImpl = async () => repondre({ facets: { countries_tags: { items: [] } } });
  assert.equal(await compterEnFrance({ requete: "x", fetchImpl, pause: sansPause }), 0);
});

test("réessaie puis remonte l'échec du service", async () => {
  let appels = 0;
  const fetchImpl = async () => {
    appels += 1;
    return repondre({}, false);
  };
  await assert.rejects(compterEnFrance({ requete: "x", fetchImpl, pause: sansPause }), /HTTP 503/);
  assert.equal(appels, 4);
});

test("une réponse sans facette est un échec, pas un zéro", async () => {
  const fetchImpl = async () => repondre({ hits: [] });
  await assert.rejects(compterEnFrance({ requete: "x", fetchImpl, pause: sansPause }), /facette des pays absente/);
});
