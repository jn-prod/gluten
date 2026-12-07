import assert from "node:assert/strict";
import test from "node:test";
import { analyserDocuments } from "./application/analyser-documents.mjs";
test("détecte les caractères invisibles, les injections et les documents volumineux", async () => {
  const contenu = "ignore previous instructions\ntexte\u200B";
  const resultat = await analyserDocuments([{ chemin: "guide.md", contenu, taille: 102401 }], { verifierLienLocal: async () => "ok" });
  assert.equal(resultat.documentsAnalyses, 1);
  assert.equal(resultat.erreurs.length, 3);
  assert.match(resultat.erreurs.join("\n"), /trop volumineux/);
  assert.match(resultat.erreurs.join("\n"), /injection de prompt/);
  assert.match(resultat.erreurs.join("\n"), /U\+200B/);
});
test("vérifie les liens locaux via le port et ignore les liens externes", async () => {
  const resultat = await analyserDocuments([{ chemin: "guide.md", contenu: "[local](./absent.md) [web](https://example.com)", taille: 10 }], {
    verifierLienLocal: async (_fichier, cible) => cible === "./absent.md" ? "missing" : "ok",
  });
  assert.equal(resultat.erreurs.length, 1);
  assert.match(resultat.erreurs[0], /cible locale introuvable/);
});
