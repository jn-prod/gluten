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


// Les couches sont déduites des conventions de répertoire ; les exceptions racine sont marquées.
function modules() {
  return fichiers("scripts/").filter((chemin) => chemin.endsWith(".mjs") && !chemin.endsWith(".test.mjs"));
}

function couche(chemin) {
  const marqueur = lire(chemin).match(/^\/\/ @layer (adapter|entrypoint)$/m)?.[1];
  if (marqueur) return marqueur;
  if (chemin.includes("/application/")) return "application";
  if (chemin.includes("/adapters/")) return "adapter";
  return "domaine";
}

function imports(texte) {
  return [...texte.matchAll(/^\s*(?:import|export)\s+(?:[\s\S]*?\sfrom\s*)?["\']([^"\']+)["\']/gm)].map(([, specifier]) => specifier);
}

function coucheImportee(chemin, specifier) {
  if (!specifier.startsWith(".")) return "externe";
  const segments = [];
  for (const segment of (chemin.split("/").slice(0, -1).join("/") + "/" + specifier).split("/")) {
    if (segment === "..") segments.pop();
    else if (segment !== "." && segment !== "") segments.push(segment);
  }
  let cible = segments.join("/");
  if (!cible.endsWith(".mjs")) cible += ".mjs";
  return couche(cible);
}

test("tous les modules scripts sont découverts et classifiés", () => {
  const chemins = modules();
  assert.ok(chemins.length > 0);
  for (const chemin of chemins) assert.ok(["domaine", "application", "adapter", "entrypoint"].includes(couche(chemin)), chemin);
});

test("les dépendances des skills sont enregistrées et distribuées", () => {
  for (const chemin of SKILLS) {
    const source = lire(chemin);
    for (const [, dependance] of source.matchAll(/^Dépendances obligatoires\s*:\s*\x60([^\x60]+)\x60\.?$/gm)) {
      const cible = "skills/" + dependance + "/SKILL.md";
      assert.ok(SKILLS.includes(cible), chemin + " : " + cible + " doit être enregistré dans SKILLS");
      assert.ok(existe(cible), chemin + " : dépendance absente " + cible);
    }
  }
});

test("le domaine et l’application respectent leurs frontières d’import", () => {
  for (const chemin of modules()) {
    const type = couche(chemin);
    if (!["domaine", "application"].includes(type)) continue;
    const texte = lire(chemin);
    for (const specifier of imports(texte)) {
      const cible = coucheImportee(chemin, specifier);
      if (type === "domaine") assert.equal(cible, "domaine", chemin + " importe " + specifier + " (" + cible + ")");
      else assert.ok(["domaine", "application"].includes(cible), chemin + " importe " + specifier + " (" + cible + ")");
    }
    assert.doesNotMatch(texte, /\bfetch\s*\(|\bprocess\.|\bBun\.|\bDeno\./, chemin);
    assert.doesNotMatch(texte, /\b(?:readFile|writeFile|readFileSync|writeFileSync|mkdirSync|rmSync)\s*\(/, chemin);
  }
});

test("les adapters ne dépendent pas d’autres adapters ou entrypoints", () => {
  for (const chemin of modules().filter((p) => couche(p) === "adapter")) {
    for (const specifier of imports(lire(chemin))) {
      const cible = coucheImportee(chemin, specifier);
      assert.ok(!["adapter", "entrypoint"].includes(cible), chemin + " importe " + specifier + " (" + cible + ")");
    }
  }
});

test("les entrypoints assemblent les adapters sans porter les effets réseau ou filesystem", () => {
  for (const chemin of modules().filter((p) => couche(p) === "entrypoint")) {
    const texte = lire(chemin);
    assert.doesNotMatch(texte, /^\s*import\s+.*from\s*["\']node:fs(?:\/promises)?["\']/m, chemin);
    assert.doesNotMatch(texte, /\bfetch\s*\(/, chemin);
  }
});

test("les adapters HTTP injectent le client réseau", () => {
  for (const chemin of ["scripts/analytics/openprices.mjs", "scripts/analytics/openfoodfacts.mjs"]) {
    const texte = lire(chemin);
    assert.equal(/from\s*["\'](?:\.\/|\.\.\/)/.test(texte), false, chemin);
    assert.match(texte, /\bfetchImpl\b/, chemin);
  }
});
