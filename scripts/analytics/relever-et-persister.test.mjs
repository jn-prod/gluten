import assert from "node:assert/strict";
import test from "node:test";
import { releverEtPersister } from "./application/relever-et-persister.mjs";

test("un relevé complet est persisté une fois et renvoyé", async () => {
  const persistés = [];
  const releve = await releverEtPersister({
    relever: async () => ({ generated_at: "2027-01-01T05:30:00.000Z" }),
    persister: async (valeur) => { persistés.push(valeur); },
  });
  assert.deepEqual(persistés, [releve]);
});

test("l'échec d'une source ne persiste rien et remonte l'erreur", async () => {
  // Cas observé en décembre : Open Prices répond HTTP 429. Le fichier
  // précédent de cette source doit rester intact (aucune écriture), et
  // l'erreur doit remonter pour que le workflow signale l'échec sans
  // empêcher l'autre source de relever et persister de son côté.
  let persistances = 0;
  await assert.rejects(
    releverEtPersister({
      relever: async () => { throw new Error("Open Prices HTTP 429"); },
      persister: async () => { persistances++; },
    }),
    /HTTP 429/,
  );
  assert.equal(persistances, 0);
});

test("deux sources branchées séparément : l'échec de l'une ne perd pas l'autre", async () => {
  const fichiers = {};
  const prix = releverEtPersister({
    relever: async () => { throw new Error("Open Prices HTTP 429"); },
    persister: async (valeur) => { fichiers["data/observatoire.json"] = valeur; },
  });
  const allergenes = releverEtPersister({
    relever: async () => ({ generated_at: "2027-01-01T06:00:00.000Z", periode: { depuis: "2027-01-01", jusqu: "2027-01-01", nature: "instantane" } }),
    persister: async (valeur) => { fichiers["data/allergenes.json"] = valeur; },
  });
  const [resultatPrix, resultatAllergenes] = await Promise.allSettled([prix, allergenes]);
  assert.equal(resultatPrix.status, "rejected");
  assert.equal(resultatAllergenes.status, "fulfilled");
  assert.equal(fichiers["data/observatoire.json"], undefined);
  assert.equal(fichiers["data/allergenes.json"].generated_at, "2027-01-01T06:00:00.000Z");
});
