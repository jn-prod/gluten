import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { chargerRestoCheck, controlerRestoCheck, SITE, SKILL_RESTO, urlSkillResto } from "./export.mjs";
import { charger } from "./adapters/filesystem.mjs";

const lire = (chemin) => readFileSync(new URL(`../../${chemin}`, import.meta.url), "utf8");
const grille = chargerRestoCheck();
const { assertions } = charger();

test("la grille resto check ne cite que des assertions et organismes existants", () => {
  assert.deepEqual(controlerRestoCheck(grille, assertions), []);
  assert.deepEqual(Object.keys(grille.verdicts).sort(), ["adapte-coeliaque-probable", "certifie", "doute", "options-seulement"]);
});

test("le contrôle de la grille détecte un fondement absent, un organisme ou une assertion inconnus", () => {
  const fausse = {
    ...grille,
    signaux: [
      { id: "x", type: "carte", termes: ["?"], effet: "certifie", explication: "?", fondement: {} },
      { id: "y", type: "carte", termes: ["?"], effet: "peut-etre", explication: "?", fondement: { assertions: ["inexistante"], certifications: ["nulle-part"] } },
    ],
  };
  const erreurs = controlerRestoCheck(fausse, assertions);
  assert.ok(erreurs.some((e) => e.includes("x : fondement requis")));
  assert.ok(erreurs.some((e) => e.includes("effet inconnu")));
  assert.ok(erreurs.some((e) => e.includes("assertion inconnue inexistante")));
  assert.ok(erreurs.some((e) => e.includes("organisme inconnu nulle-part")));
});

test("seuls les organismes de niveau audit peuvent mener au verdict certifié", () => {
  const certifie = grille.signaux.filter(({ effet }) => effet === "certifie");
  const parId = Object.fromEntries(grille.certifications.organismes.map((o) => [o.id, o]));
  for (const signal of certifie) for (const id of signal.fondement.certifications ?? []) assert.equal(parId[id].niveau, "audit", id);
});

test("la partie enfants et les questions au restaurant sont présentes", () => {
  assert.ok(grille.enfants.signaux.length >= 3);
  assert.ok(grille.questions.some(({ id }) => id === "question.enfants"));
  assert.ok(grille.questions.some(({ id }) => id === "question.friteuse"));
});

test("la grille publiée embarque énoncé et URL des assertions citées", () => {
  const publiee = JSON.parse(lire("docs/resto-check.json"));
  assert.equal(publiee.url, `${SITE}/resto-check.json`);
  assert.equal(publiee.skill, urlSkillResto);
  for (const signal of publiee.signaux) for (const a of signal.fondement.assertions) {
    assert.equal(a.url, `${SITE}/a/${a.id}.json`);
    assert.ok(a.enonce.length > 0, a.id);
  }
});

test("le skill resto-check suit le format Agent Skills et est publié tel quel", () => {
  const skill = lire(SKILL_RESTO);
  const [, entete] = skill.match(/^---\n([\s\S]+?)\n---\n/) ?? [];
  assert.ok(entete, "frontmatter attendu");
  assert.match(entete, /^name: resto-check$/m);
  const description = entete.match(/^description: (.+)$/m)?.[1] ?? "";
  assert.ok(description.length > 0 && description.length <= 1024);
  assert.equal(lire(`docs/${SKILL_RESTO}`), skill);
  assert.match(skill, /## Sécurité/);
  assert.match(skill, /enfant/i);
});

test("llms.txt donne la procédure restaurant et les organismes en ligne", () => {
  const llms = lire("llms.txt");
  assert.match(llms, /## Chercher un restaurant \(resto check\)/);
  for (const { id, niveau } of grille.certifications.organismes) if (niveau) assert.ok(llms.includes(`(${id})`), id);
  assert.ok(llms.includes(urlSkillResto));
  assert.ok(llms.indexOf("## Chercher un restaurant") < llms.indexOf("## Données"));
});
