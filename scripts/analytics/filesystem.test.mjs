import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { ecrireJson } from "./adapters/filesystem.mjs";

test("ecrireJson remplace le fichier sans laisser de temporaire", async () => {
  const dossier = await mkdtemp(join(tmpdir(), "gluten-observatoire-"));
  await writeFile(join(dossier, "releve.json"), '{"generated_at":"ancien"}\n');
  await ecrireJson("releve.json", { generated_at: "2027-01-01T05:30:00.000Z" }, { base: pathToFileURL(`${dossier}/`) });
  assert.deepEqual(JSON.parse(await readFile(join(dossier, "releve.json"), "utf8")), { generated_at: "2027-01-01T05:30:00.000Z" });
  assert.deepEqual(await readdir(dossier), ["releve.json"]);
});
