import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import test from "node:test";
import { DOSSIERS_SKILLS, SKILLS } from "./world-model/export.mjs";

const racine = new URL("../", import.meta.url);
const lire = (chemin) => readFileSync(new URL(chemin, racine), "utf8");
const existe = (chemin) => existsSync(new URL(chemin, racine));

// Fichiers texte du dépôt, hors .git et node_modules.
function fichiers(dossier = "") {
  return readdirSync(new URL(dossier || ".", racine)).flatMap((nom) => {
    if (nom === ".git" || nom === "node_modules") return [];
    const chemin = `${dossier}${nom}`;
    return statSync(new URL(chemin, racine)).isDirectory() ? fichiers(`${chemin}/`) : [chemin];
  });
}

test("le dépôt est autonome : aucune référence à un agent personnel", () => {
  for (const chemin of fichiers()) {
    if (!/\.(md|mjs|json|txt|xml|yml|yaml)$/.test(chemin) || chemin === "scripts/architecture.test.mjs") continue;
    assert.doesNotMatch(lire(chemin), /alfred/i, chemin);
  }
});

test("le contexte est impersonnel : ni auteur, ni canal éditorial dans le contenu", () => {
  for (const chemin of fichiers()) {
    if (!/^(knowledge|skills|data)\//.test(chemin) && !["AGENTS.md", "WORLD_MODEL.md", "CONTRIBUTING.md"].includes(chemin)) continue;
    if (!/\.(md|json|yml|yaml)$/.test(chemin)) continue;
    const texte = lire(chemin).replace(/gluten\.nicolasjouanno\.com/g, "").replace(/Gluten — Nicolas Jouanno/g, "");
    assert.doesNotMatch(texte, /\bNicolas\b|substack/i, chemin);
  }
});

test("le dépôt est une référence : ni persona, ni playbooks éditoriaux, ni configuration propre à un agent", () => {
  for (const chemin of ["agent", "actions", "hermes", "HERMES.md", ".hermes"]) assert.ok(!existe(chemin), chemin);
});

test("AGENTS.md est la seule source d'instructions", () => {
  const agents = lire("AGENTS.md");
  for (const chemin of SKILLS) assert.ok(agents.includes(chemin), chemin);
  assert.match(agents, /## Fiabilité et sécurité/);
  assert.equal(lire("CLAUDE.md").trim(), "@AGENTS.md");
  assert.ok(JSON.parse(lire(".gemini/settings.json")).context.fileName.includes("AGENTS.md"));
  assert.ok(existe("CONTRIBUTING.md"));
});

test("les skills sont copiés tels quels là où les agents les cherchent", () => {
  for (const chemin of SKILLS) {
    const source = lire(chemin);
    assert.match(source, new RegExp(`^---\\nname: ${chemin.split("/")[1]}\\n`), chemin);
    for (const dossier of DOSSIERS_SKILLS) assert.equal(lire(chemin.replace(/^skills/, dossier)), source, `${dossier} ${chemin}`);
  }
});


// Les couches intérieures ne dépendent pas des APIs et du runtime.
const MODULES_DOMAINE = [
  "scripts/analytics/allergenes.mjs",
  "scripts/analytics/surcout.mjs",
  "scripts/world-model/fraicheur.mjs",
  "scripts/world-model/schema.mjs",
  "scripts/world-model/world-model.mjs",
];
const MODULES_APPLICATION = [
  "scripts/analytics/application/relever-surcout.mjs",
  "scripts/analytics/application/relever-allergenes.mjs",
  "scripts/world-model/application/charger.mjs",
  "scripts/world-model/application/verifier-liens.mjs",
  "scripts/world-model/application/transformations.mjs",
  "scripts/world-model/application/generer-fichiers.mjs",
  "scripts/world-model/application/rendu.mjs",
  "scripts/memory/application/analyser-documents.mjs",
];
const ENTRYPOINTS = [
  "scripts/analytics/observatoire.mjs",
  "scripts/analytics/observatoire-allergenes.mjs",
  "scripts/world-model/export.mjs",
  "scripts/world-model/verifier-fraicheur.mjs",
  "scripts/world-model/verifier-liens.mjs",
  "scripts/memory/check.mjs",
];

test("le domaine ne dépend pas de l'infrastructure", () => {
  for (const chemin of MODULES_DOMAINE) {
    const source = lire(chemin);
    assert.doesNotMatch(source, /^\\s*import\\s+.*from\\s*["'](?:node:|fs|path|https?:)/m, chemin);
    assert.doesNotMatch(source, /\\bfetch\\s*\\(|\\bprocess\\.|\\bBun\\.|\\bDeno\\./, chemin);
    assert.doesNotMatch(source, /\\b(?:readFile|writeFile|readFileSync|writeFileSync|mkdirSync|rmSync)\\s*\\(/, chemin);
  }
});

test("l'application ne dépend que du domaine et des ports", () => {
  for (const chemin of MODULES_APPLICATION) {
    const source = lire(chemin);
    assert.doesNotMatch(source, /^\\s*import\\s+.*from\\s*["'](?:node:|fs|path|https?:)/m, chemin);
    assert.doesNotMatch(source, /\\bfetch\\s*\\(|\\bprocess\\.|\\bBun\\.|\\bDeno\\./, chemin);
    assert.doesNotMatch(source, /\\b(?:readFile|writeFile|readFileSync|writeFileSync|mkdirSync|rmSync)\\s*\\(/, chemin);
  }
});

test("les entrypoints assemblent les adapters sans implémenter les effets de bord", () => {
  for (const chemin of ENTRYPOINTS) {
    const source = lire(chemin);
    assert.doesNotMatch(source, /^\\s*import\\s+.*from\\s*["']node:fs(?:\\/promises)?["']/m, chemin);
    assert.doesNotMatch(source, /\\bfetch\\s*\\(/, chemin);
  }
});

test("les adapters HTTP injectent le client réseau et ne dépendent pas du domaine", () => {
  for (const chemin of ["scripts/analytics/openprices.mjs", "scripts/analytics/openfoodfacts.mjs"]) {
    const source = lire(chemin);
    assert.equal(/from\\s*["'](?:\\.\\/|\\.\\.\\/)/.test(source), false, chemin);
    assert.match(source, /\\bfetchImpl\\b/, chemin);
  }
});
