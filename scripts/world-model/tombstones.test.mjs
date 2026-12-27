import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { controlerRetirees, tombstone } from "./application/transformations.mjs";

const assertions = [{ id: "etiquetage.sans-gluten.seuil" }];
const export_ = { format: "1.0", licence: "CC BY 4.0" };

test("le registre réel est valide et sans cas réel", () => {
  const registre = JSON.parse(readFileSync(new URL("../../data/world-model/retirees.json", import.meta.url), "utf8"));
  const reelles = JSON.parse(readFileSync(new URL("../../data/world-model/assertions.json", import.meta.url), "utf8"));
  assert.deepEqual(controlerRetirees(registre, reelles), []);
});

test("une tombstone remplacée pointe vers la remplaçante active", () => {
  const entree = { id: "etiquetage.ancien.seuil", statut: "remplacee", remplacee_par: "etiquetage.sans-gluten.seuil", date: "2027-01-15", raison: "Seuil reformulé après relecture de la source." };
  assert.deepEqual(controlerRetirees({ retirees: [entree] }, assertions), []);
  const fiche = tombstone(export_, entree);
  assert.equal(fiche.url, "https://gluten.nicolasjouanno.com/a/etiquetage.ancien.seuil.json");
  assert.equal(fiche.remplacee_par_url, "https://gluten.nicolasjouanno.com/a/etiquetage.sans-gluten.seuil.json");
  assert.match(fiche.message, /remplacée/);
});

test("une tombstone retirée dit de ne plus citer", () => {
  const entree = { id: "etiquetage.ancien.constat", statut: "retiree", date: "2027-01-15", raison: "Source retirée par son éditeur." };
  assert.deepEqual(controlerRetirees({ retirees: [entree] }, assertions), []);
  assert.equal(tombstone(export_, entree).remplacee_par, null);
  assert.match(tombstone(export_, entree).message, /ne plus la citer/);
});

test("le registre refuse les incohérences", () => {
  const cas = [
    { id: "etiquetage.sans-gluten.seuil", statut: "retiree", date: "2027-01-15", raison: "Encore active." },
    { id: "etiquetage.x.y", statut: "remplacee", remplacee_par: "etiquetage.inconnue", date: "2027-01-15", raison: "Remplaçante absente." },
    { id: "etiquetage.x.z", statut: "retiree", remplacee_par: "etiquetage.sans-gluten.seuil", date: "2027-01-15", raison: "Statut incohérent." },
    { id: "etiquetage.x.w", statut: "retiree", date: "15/01/2027", raison: "Date invalide." },
    { id: "etiquetage.x.v", statut: "retiree", date: "2027-01-15", raison: "Court" },
  ];
  for (const entree of cas) assert.ok(controlerRetirees({ retirees: [entree] }, assertions).length > 0, entree.id);
  const doublon = { id: "etiquetage.x.y", statut: "retiree", date: "2027-01-15", raison: "Première entrée valide." };
  assert.ok(controlerRetirees({ retirees: [doublon, doublon] }, assertions).length > 0);
});
