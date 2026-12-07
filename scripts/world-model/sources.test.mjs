import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { charger } from "./adapters/filesystem.mjs";

const lire = (chemin) => readFileSync(new URL(`../../${chemin}`, import.meta.url), "utf8");
const { assertions, sources } = charger();
const clesAliments = [...lire("data/foods.yml").matchAll(/^\s+source:\s*([a-z0-9-]+)\s*$/gm)].map(([, cle]) => cle);

test("chaque clé source de data/foods.yml existe dans le registre", () => {
  assert.ok(clesAliments.length > 0);
  for (const cle of clesAliments) assert.ok(cle in sources, cle);
});

test("chaque source du registre est citée, sinon elle relève de la bibliographie", () => {
  const citees = new Set([...clesAliments, ...assertions.flatMap(({ sources: s }) => s.map(({ source }) => source))]);
  assert.deepEqual(Object.keys(sources).filter((cle) => !citees.has(cle)), []);
});

test("le registre ne contient pas deux fois la même URL", () => {
  const urls = Object.values(sources).map(({ url }) => url);
  assert.equal(new Set(urls).size, urls.length);
});

test("la bibliographie ne cite pas deux fois la même URL", () => {
  const urls = [...lire("knowledge/sources.md").matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map(([, url]) => url);
  const doublons = urls.filter((url, i) => urls.indexOf(url) !== i);
  assert.deepEqual(doublons, []);
});
