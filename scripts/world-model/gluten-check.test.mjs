import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { chargerGlutenCheck, controlerGlutenCheck, SITE, SKILL, urlSkill } from "./export.mjs";
import { charger } from "./adapters/filesystem.mjs";

const lire = (chemin) => readFileSync(new URL(`../../${chemin}`, import.meta.url), "utf8");
const table = chargerGlutenCheck();
const { assertions } = charger();

test("la table gluten check ne cite que des assertions existantes, avec des verdicts connus", () => {
  assert.deepEqual(controlerGlutenCheck(table, assertions), []);
  assert.deepEqual(Object.keys(table.verdicts).sort(), ["contient", "doute", "probable-sans-gluten"]);
});

test("le contrôle de la table détecte une assertion inconnue ou un verdict faux", () => {
  const fausse = { ...table, regles: [{ id: "x", type: "ingredient", termes: ["blé"], verdict: "peut-etre", explication: "?", assertions: ["inexistante"] }] };
  const erreurs = controlerGlutenCheck(fausse, assertions);
  assert.ok(erreurs.some((e) => e.includes("verdict inconnu")));
  assert.ok(erreurs.some((e) => e.includes("assertion inconnue inexistante")));
});

test("la table publiée embarque énoncé et URL de chaque assertion citée", () => {
  const publiee = JSON.parse(lire("docs/gluten-check.json"));
  assert.equal(publiee.url, `${SITE}/gluten-check.json`);
  assert.equal(publiee.skill, urlSkill);
  for (const regle of publiee.regles) for (const a of regle.assertions) {
    assert.equal(a.url, `${SITE}/a/${a.id}.json`);
    assert.ok(a.enonce.length > 0, a.id);
  }
});

test("le skill gluten-check suit le format Agent Skills et est publié tel quel", () => {
  const skill = lire(SKILL);
  const [, entete] = skill.match(/^---\n([\s\S]+?)\n---\n/) ?? [];
  assert.ok(entete, "frontmatter attendu");
  assert.match(entete, /^name: gluten-check$/m);
  const description = entete.match(/^description: (.+)$/m)?.[1] ?? "";
  assert.ok(description.length > 0 && description.length <= 1024);
  assert.equal(lire(`docs/${SKILL}`), skill);
  assert.match(skill, /## Sécurité/);
  assert.match(skill, /openfoodfacts\.org\/api\/v2\/product\/\{code\}\.json/);
});

test("llms.txt donne la procédure en ligne, pour un client qui ne lit qu'une URL", () => {
  const llms = lire("llms.txt");
  assert.match(llms, /## Vérifier un produit \(gluten check\)/);
  for (const { id } of table.regles) assert.ok(llms.includes(`(${id})`), id);
  assert.ok(llms.includes(urlSkill));
  assert.ok(llms.indexOf("## Vérifier un produit") < llms.indexOf("## Données"));
});
