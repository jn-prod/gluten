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
