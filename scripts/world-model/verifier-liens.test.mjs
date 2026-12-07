import assert from "node:assert/strict";
import test from "node:test";
import { verifierLiens } from "./application/verifier-liens.mjs";
test("vérifie chaque source via le port HTTP", async () => {
  const urls = [];
  const resultats = await verifierLiens({ a: { url: "https://a.test" }, b: { url: "https://b.test" } }, {
    verifierUrl: async (url) => { urls.push(url); return { ok: url.includes("a.test"), detail: "HTTP 200" }; },
  });
  assert.deepEqual(urls, ["https://a.test", "https://b.test"]);
  assert.equal(resultats.filter(({ ok }) => !ok).length, 1);
});
test("transforme un échec réseau en résultat exploitable", async () => {
  const [resultat] = await verifierLiens({ a: { url: "https://a.test" } }, { verifierUrl: async () => { throw new Error("offline"); } });
  assert.equal(resultat.ok, false);
  assert.equal(resultat.detail, "offline");
});
