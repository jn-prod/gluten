import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { delai, perimees, revoirAvant } from "./fraicheur.mjs";
import { charger } from "./adapters/filesystem.mjs";

const politique = JSON.parse(readFileSync(new URL("../../data/world-model/fraicheur.json", import.meta.url), "utf8"));
const regle = { id: "etiquetage.test.regle", type: "regle", statut: "en_vigueur", verifie_le: "2026-01-01" };

test("le délai dépend du type, et un projet de texte se revérifie plus souvent", () => {
  assert.equal(delai(regle, politique), 365);
  assert.equal(delai({ ...regle, statut: "projet" }, politique), 30);
  assert.equal(revoirAvant(regle, politique), "2027-01-01");
});

test("une assertion est périmée le lendemain de sa date de revue", () => {
  assert.deepEqual(perimees([regle], politique, "2027-01-01"), []);
  assert.deepEqual(perimees([regle], politique, "2027-01-02").map(({ id }) => id), [regle.id]);
});

test("chaque assertion du world model a un délai de fraîcheur", () => {
  for (const assertion of charger().assertions) assert.ok(delai(assertion, politique) > 0, assertion.id);
});

test("un type sans délai fait échouer plutôt que de passer pour frais", () => {
  assert.throws(() => delai({ ...regle, type: "inconnu" }, politique), /Aucun délai/);
});
