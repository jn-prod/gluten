// @layer entrypoint
// Entrypoint CLI : composition des adapters et du cas d'utilisation de relevé.
// Ne relève et ne persiste que les allergènes (data/allergenes.json),
// indépendamment du relevé des prix.
import { releverAllergenes } from "./application/relever-allergenes.mjs";
import { releverEtPersister } from "./application/relever-et-persister.mjs";
import { ecrireJson } from "./adapters/filesystem.mjs";
import { attendre } from "./adapters/timer.mjs";
import { compterEnFrance } from "./openfoodfacts.mjs";

const releve = await releverEtPersister({
  relever: () => releverAllergenes({ compterEnFrance, attendre }),
  persister: (valeur) => ecrireJson("data/allergenes.json", valeur),
});
console.log(`allergènes : relevé du ${releve.generated_at}, période ${releve.periode.depuis} → ${releve.periode.jusqu} (${releve.periode.nature})`);
console.log(releve.allergenes.map((a) => `${a.allergene} : ${a.part_recette} % recette, ${a.part_traces} % traces`).join("\n"));
