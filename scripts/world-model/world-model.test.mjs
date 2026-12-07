import assert from "node:assert/strict";
import test from "node:test";
import { valider } from "./schema.mjs";
import { charger } from "./adapters/filesystem.mjs";
import { controler } from "./world-model.mjs";

const base = charger();

test("le world model respecte ses schémas, ses ids et ses liens", () => {
  assert.deepEqual(controler(base), []);
});

test("le validateur refuse un mot-clé de schéma qu'il ne sait pas vérifier", () => {
  assert.match(valider({ maximum: 3 }, 4)[0], /non pris en charge/);
});

test("le validateur contrôle types, énumérations, motifs et dates", () => {
  const schema = base.schemas.assertion;
  const valide = structuredClone(base.assertions[0]);
  assert.deepEqual(valider(schema, valide), []);
  assert.ok(valider(schema, { ...valide, domaine: "restauration" }).length);
  assert.ok(valider(schema, { ...valide, id: "Sans Point" }).length);
  assert.ok(valider(schema, { ...valide, verifie_le: "2026-02-30" }).length);
  assert.ok(valider(schema, { ...valide, sources: [] }).length);
  assert.ok(valider(schema, { ...valide, opinion: "x" }).length);
});

test("une source absente, un id en double ou un lien cassé sont détectés", () => {
  const [premiere] = base.assertions;
  const casse = {
    ...base,
    assertions: [
      premiere,
      premiere,
      { ...premiere, id: `${premiere.id}.bis`, liens: ["etiquetage.inconnu.id"], sources: [{ ...premiere.sources[0], source: "inconnue" }] },
    ],
  };
  const erreurs = controler(casse).join("\n");
  assert.match(erreurs, /id en double/);
  assert.match(erreurs, /lien vers « etiquetage\.inconnu\.id » inconnu/);
  assert.match(erreurs, /source « inconnue » absente du registre/);
});

test("un texte abrogé a une date de fin, un texte en vigueur n'en a pas", () => {
  const [premiere] = base.assertions;
  const erreurs = controler({
    ...base,
    assertions: [
      { ...premiere, statut: "abroge", valide_jusqu: null },
      { ...premiere, id: `${premiere.id}.bis`, valide_jusqu: "2030-01-01" },
    ],
  }).join("\n");
  assert.match(erreurs, /abrogé a une date de fin/);
  assert.match(erreurs, /en vigueur n'a pas de date de fin/);
});
