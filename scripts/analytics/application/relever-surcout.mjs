import { classer, comparer, fenetre, prixAuKilo } from "../surcout.mjs";

const TYPES = [
  { type: "Pâtes (spaghetti, penne, fusilli)", categories: ["en:spaghetti", "en:penne", "en:fusilli"] },
  { type: "Pain de mie", categories: ["en:sliced-breads"] },
  { type: "Farine", categories: ["en:flours"], standard: "en:wheat-flours" },
  { type: "Biscuits", categories: ["en:biscuits"] },
  { type: "Céréales de petit-déjeuner", categories: ["en:breakfast-cereals"] },
  { type: "Plats préparés", categories: ["en:meals"] },
];

async function enParallele(elements, travail, limite) {
  const resultats = new Array(elements.length);
  let suivant = 0;
  await Promise.all(Array.from({ length: Math.min(limite, elements.length) }, async () => {
    while (suivant < elements.length) {
      const i = suivant++;
      resultats[i] = await travail(elements[i]);
    }
  }));
  return resultats;
}

export async function releverSurcout({ produitsDeCategorie, prixEnFrance, maintenant = () => new Date().toISOString(), parallele = 4 }) {
  // La fenêtre de prix est figée au début du relevé ; `generated_at` est
  // l'instant de fin, une fois toutes les requêtes réussies. Les deux sont
  // propres à cette source et ne disent rien de la fraîcheur des allergènes.
  const periode = { ...fenetre(maintenant()), nature: "fenetre_glissante_12_mois" };
  const produits = [];
  for (const { type, categories, standard } of TYPES) {
    const parCode = new Map();
    for (const categorie of categories) {
      for (const produit of await produitsDeCategorie({ categorie })) parCode.set(produit.code, produit);
    }
    const { sansGluten, reference } = classer([...parCode.values()], { standard });
    const prixDe = (produit) => prixEnFrance({ code: produit.code, ...periode }).then((prix) => prixAuKilo(produit, prix));
    produits.push(comparer(type, await enParallele(sansGluten, prixDe, parallele), await enParallele(reference, prixDe, parallele)));
  }
  return {
    generated_at: maintenant(),
    periode,
    source: { nom: "Open Prices, Open Food Facts", licence: "ODbL", url: "https://prices.openfoodfacts.org" },
    methode: "médiane au kilo des médianes par produit, prix saisis en France ; sans gluten : label ou catégorie sans gluten",
    produits,
  };
}
