// Entrypoint CLI : composition des adapters et du cas d'utilisation de relevé.
import { writeFile } from "node:fs/promises";
import { releverSurcout } from "./application/relever-surcout.mjs";
import { prixEnFrance, produitsDeCategorie } from "./openprices.mjs";

const releve = await releverSurcout({ produitsDeCategorie, prixEnFrance });
await writeFile(new URL("../../data/observatoire.json", import.meta.url), `${JSON.stringify(releve, null, 2)}\n`);
console.log(releve.produits.map((p) => `${p.type} : ×${p.ecart}${p.suffisant ? "" : " (échantillon insuffisant)"}`).join("\n"));
