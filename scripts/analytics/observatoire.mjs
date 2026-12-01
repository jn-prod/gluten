// Entrée de l'observatoire du surcoût sans gluten (workflow mensuel) : relève Open Prices et
// écrit analytics/observatoire.json, son état actuel ; l'historique des relevés est dans git.
import { writeFile } from "node:fs/promises";
import { prixEnFrance, produitsDeCategorie } from "./openprices.mjs";
import { classer, comparer, fenetre, prixAuKilo } from "./surcout.mjs";

const TYPES = [
  { type: "Pâtes (spaghetti, penne, fusilli)", categories: ["en:spaghetti", "en:penne", "en:fusilli"] },
  { type: "Pain de mie", categories: ["en:sliced-breads"] },
  { type: "Farine", categories: ["en:flours"], standard: "en:wheat-flours" },
];
const PARALLELE = 8;

async function enParallele(elements, travail) {
  const resultats = new Array(elements.length);
  let suivant = 0;
  await Promise.all(Array.from({ length: PARALLELE }, async () => {
    while (suivant < elements.length) {
      const i = suivant++;
      resultats[i] = await travail(elements[i]);
    }
  }));
  return resultats;
}

const maintenant = new Date().toISOString();
const periode = fenetre(maintenant);
const produits = [];
for (const { type, categories, standard } of TYPES) {
  const parCode = new Map();
  for (const categorie of categories) {
    for (const produit of await produitsDeCategorie({ categorie })) parCode.set(produit.code, produit);
  }
  const { sansGluten, reference } = classer([...parCode.values()], { standard });
  const prixDe = (produit) => prixEnFrance({ code: produit.code, ...periode }).then((prix) => prixAuKilo(produit, prix));
  produits.push(comparer(type, await enParallele(sansGluten, prixDe), await enParallele(reference, prixDe)));
}

const releve = {
  generated_at: maintenant,
  periode,
  source: { nom: "Open Prices, Open Food Facts", licence: "ODbL", url: "https://prices.openfoodfacts.org" },
  methode: "médiane au kilo des médianes par produit, prix saisis en France ; sans gluten : label ou catégorie sans gluten",
  produits,
};
await writeFile(new URL("../../_data/observatoire.json", import.meta.url), `${JSON.stringify(releve, null, 2)}\n`);
console.log(produits.map((p) => `${p.type} : ×${p.ecart}${p.suffisant ? "" : " (échantillon insuffisant)"}`).join("\n"));
