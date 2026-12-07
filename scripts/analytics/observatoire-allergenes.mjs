// Entrypoint CLI : composition des adapters et du cas d'utilisation de relevé.
import { writeFile } from "node:fs/promises";
import { releverAllergenes } from "./application/relever-allergenes.mjs";
import { compterEnFrance } from "./openfoodfacts.mjs";

const attendre = (ms = 2_000) => new Promise((resolve) => setTimeout(resolve, ms));
const releve = await releverAllergenes({ compterEnFrance, attendre });
await writeFile(new URL("../../data/allergenes.json", import.meta.url), `${JSON.stringify(releve, null, 2)}\n`);
console.log(releve.allergenes.map((a) => `${a.allergene} : ${a.part_recette} % recette, ${a.part_traces} % traces`).join("\n"));
