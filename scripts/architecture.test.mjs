import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("Hermes uses the native project skill directory", () => {
  assert.ok(existsSync(new URL("../.hermes/skills/gluten/SKILL.md", import.meta.url)));
  assert.match(read(".hermes/skills/gluten/SKILL.md"), /^---\nname: gluten\n/m);
  assert.ok(!existsSync(new URL("../hermes/skills/gluten/SKILL.md", import.meta.url)));
  assert.ok(!existsSync(new URL("../scripts/hermes/install-skill.sh", import.meta.url)));
});

test("Alfred integration is opt-in and does not import personal context", () => {
  const integration = read("hermes/alfred-integration.md");
  assert.match(integration, /répertoire d'export dédié/);
  assert.match(integration, /Ne pas configurer directement `~\/alfred\/skills`/);
  assert.match(integration, /AGENTS\.md/);
  assert.match(integration, /Ne pas importer dans Gluten ni charger globalement/);
  assert.match(integration, /permissions du système de fichiers/);
});

test("project instructions preserve a single source of truth", () => {
  const instructions = read("HERMES.md");
  assert.match(instructions, /\.hermes\/skills\/gluten/);
  assert.match(instructions, /Alfred/);
  assert.match(instructions, /lecture seule/);
});
