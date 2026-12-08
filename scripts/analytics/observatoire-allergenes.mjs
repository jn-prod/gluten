// @layer entrypoint
// Entrypoint CLI : composition des adapters et du cas d'utilisation de relevé.
import { releverAllergenes } from "./application/relever-allergenes.mjs";
import { ecrireJson } from "./adapters/filesystem.mjs";
import { attendre } from "./adapters/timer.mjs";
import { compterEnFrance } from "./openfoodfacts.mjs";

const releve = await releverAllergenes({ compterEnFrance, attendre });
await ecrireJson("../../data/allergenes.json", releve);
console.log(releve.allergenes.map((a) => `${a.allergene} : ${a.part_recette} % recette, ${a.part_traces} % traces`).join("\n"));
