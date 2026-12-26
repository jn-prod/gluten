import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { exporter, fichiers, fluxRss } from "./export.mjs";
import { charger } from "./adapters/filesystem.mjs";

const base = charger();
const lire = (chemin) => readFileSync(new URL(`../../${chemin}`, import.meta.url), "utf8");

test("les fichiers exportés sont à jour avec les données (pnpm run export)", () => {
  for (const [chemin, contenu] of Object.entries(fichiers(base))) assert.equal(lire(chemin), contenu, chemin);
});

test("l'export est trié, résout ses sources et donne une date de revue", () => {
  const { assertions } = exporter(base);
  const ids = assertions.map(({ id }) => id);
  assert.deepEqual(ids, [...ids].sort((a, b) => a.localeCompare(b)));
  for (const assertion of assertions) {
    assert.match(assertion.revoir_avant, /^\d{4}-\d{2}-\d{2}$/);
    for (const source of assertion.sources) assert.match(source.url, /^https:\/\//);
  }
});

test("llms.txt suit le format llmstxt.org : titre, résumé, sections de liens", () => {
  const llms = lire("llms.txt");
  assert.match(llms, /^# Gluten\n\n> /);
  assert.match(llms, /\n## Données\n\n- \[world-model\.json\]\(https:\/\//);
});

test("le flux RSS a un élément par assertion, des guid uniques et des dates RFC 822", () => {
  const export_ = exporter(base);
  const rss = fluxRss(export_);
  assert.match(rss, /^<\?xml version="1.0" encoding="UTF-8"\?>\n<rss version="2.0"/);
  const guids = [...rss.matchAll(/<guid isPermaLink="false">([^<]+)<\/guid>/g)].map(([, guid]) => guid);
  assert.equal(guids.length, export_.assertions.length);
  assert.equal(new Set(guids).size, guids.length);
  for (const [, date] of rss.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)) assert.match(date, /^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} 00:00:00 \+0000$/);
  assert.doesNotMatch(rss.replace(/&(amp|lt|gt|quot);/g, ""), /&/);
  assert.match(lire("llms.txt"), /\/assertions\.xml\)/);
});

test("docs/ publie pour les agents : une fiche par assertion, aucun HTML, aucun fichier orphelin", async () => {
  const { existsSync, readdirSync } = await import("node:fs");
  const { orphelins, SITE, urlAssertion } = await import("./export.mjs");
  const export_ = exporter(base);
  const attendus = fichiers(base);
  for (const { id } of export_.assertions) {
    assert.ok(existsSync(new URL(`../../docs/a/${id}.json`, import.meta.url)), id);
    const fiche = JSON.parse(lire(`docs/a/${id}.json`));
    assert.equal(fiche.id, id);
    assert.equal(fiche.url, urlAssertion(id));
  }
  assert.deepEqual(orphelins(attendus), []);
  const tous = readdirSync(new URL("../../docs/", import.meta.url), { recursive: true });
  assert.ok(!tous.some((nom) => /\.html?$/.test(nom)), "pas de HTML dans docs/");
  assert.ok(existsSync(new URL("../../docs/.nojekyll", import.meta.url)));
  assert.equal(`https://${lire("docs/CNAME").trim()}`, SITE);
  assert.equal(lire("docs/llms.txt"), lire("llms.txt"));
  assert.match(lire("docs/assertions.xml"), new RegExp(`<atom:link href="${SITE}/assertions.xml"`));
});
