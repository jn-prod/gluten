// @layer entrypoint
// Entrypoint CLI : composition des adapters et du cas d'utilisation de relevé.
import { releverSurcout } from "./application/relever-surcout.mjs";
import { ecrireJson } from "./adapters/filesystem.mjs";
import { prixEnFrance, produitsDeCategorie } from "./openprices.mjs";

const releve = await releverSurcout({ produitsDeCategorie, prixEnFrance });
await ecrireJson("../../data/observatoire.json", releve);
console.log(releve.produits.map((p) => `${p.type} : ×${p.ecart}${p.suffisant ? "" : " (échantillon insuffisant)"}`).join("\n"));
