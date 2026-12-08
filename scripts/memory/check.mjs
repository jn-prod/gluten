#!/usr/bin/env node
// @layer entrypoint
import { analyserDocuments } from "./application/analyser-documents.mjs";
import { creerSourceDocuments } from "./adapters/filesystem.mjs";
const { documents, verifierLienLocal } = await creerSourceDocuments();
const { erreurs, documentsAnalyses } = await analyserDocuments(documents, { verifierLienLocal });
if (erreurs.length) {
  console.error("Échec : " + erreurs.length + " problème(s) dans " + documentsAnalyses + " document(s).");
  for (const erreur of erreurs) console.error("- " + erreur);
  process.exitCode = 1;
} else console.log("OK : " + documentsAnalyses + " document(s) contrôlé(s), aucun problème détecté.");
