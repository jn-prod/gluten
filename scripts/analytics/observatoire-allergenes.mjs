// Entrée de l'indicateur des allergènes de l'observatoire (workflow mensuel) : compte, dans
// Open Food Facts, les produits vendus en France par allergène, dans la recette ou en traces
// seulement, et écrit analytics/allergenes.json, son état actuel ; l'historique est dans git.
import { writeFile } from "node:fs/promises";
import { ALLERGENES, BASE, repartition, requetes } from "./allergenes.mjs";
import { compterEnFrance } from "./openfoodfacts.mjs";

const PAUSE_MS = 2_000;
const attendre = () => new Promise((resolve) => { setTimeout(resolve, PAUSE_MS); });

// Une requête à la fois, avec une pause : le service limite les robots.
const base = await compterEnFrance({ requete: BASE });
const parTag = {};
for (const { tag } of ALLERGENES) {
  const { recette, traces } = requetes(tag);
  parTag[tag] = { recette: await compterEnFrance({ requete: recette }) };
  await attendre();
  parTag[tag].traces = await compterEnFrance({ requete: traces });
  await attendre();
}

const releve = {
  generated_at: new Date().toISOString(),
  source: { nom: "Open Food Facts", licence: "ODbL", url: "https://world.openfoodfacts.org" },
  methode: "produits vendus en France dont les ingrédients sont saisis ; recette : allergène déclaré ou lu dans les ingrédients ; traces : mention « peut contenir » sans l'allergène dans la recette ; plancher, les traces ne sont saisies que si le contributeur les recopie",
  produits: base,
  allergenes: repartition({ base, parTag }),
};
await writeFile(new URL("../../_data/allergenes.json", import.meta.url), `${JSON.stringify(releve, null, 2)}\n`);
console.log(releve.allergenes.map((a) => `${a.allergene} : ${a.part_recette} % recette, ${a.part_traces} % traces`).join("\n"));
