import assert from "node:assert/strict";
import test from "node:test";
import { analyserJson, comparerExports } from "./validate.mjs";

test("analyse tous les fichiers JSON et conserve leurs valeurs", () => {
  const resultat = analyserJson([
    { chemin: "data/a.json", contenu: '{"items":[1]}' },
    { chemin: "data/b.json", contenu: '[true]' },
  ]);
  assert.deepEqual(resultat.erreurs, []);
  assert.deepEqual(resultat.valeurs.get("data/a.json"), { items: [1] });
});

test("signale un JSON invalide et les valeurs scalaires", () => {
  const resultat = analyserJson([
    { chemin: "data/casse.json", contenu: '{"x":' },
    { chemin: "data/scalar.json", contenu: 'null' },
  ]);
  assert.equal(resultat.erreurs.length, 2);
  assert.match(resultat.erreurs.join("\n"), /data\/casse\.json : JSON invalide/);
  assert.match(resultat.erreurs.join("\n"), /data\/scalar\.json : un objet ou un tableau/);
});

test("détecte les exports JSON absents, obsolètes et orphelins", () => {
  const erreurs = comparerExports(
    { "docs/a.json": '{"ok":true}', "docs/b.json": '{"ok":true}' },
    [
      { chemin: "docs/a.json", contenu: '{"ok":false}' },
      { chemin: "docs/orphelin.json", contenu: '{}' },
    ],
  );
  assert.equal(erreurs.length, 3);
  assert.match(erreurs.join("\n"), /docs\/a\.json : export absent ou obsolète/);
  assert.match(erreurs.join("\n"), /docs\/b\.json : export absent ou obsolète/);
  assert.match(erreurs.join("\n"), /docs\/orphelin\.json : fichier JSON publié sans source génératrice/);
});
