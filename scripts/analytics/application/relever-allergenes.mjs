import { ALLERGENES, BASE, repartition, requetes } from "../allergenes.mjs";

export async function releverAllergenes({ compterEnFrance, attendre, maintenant = () => new Date().toISOString() }) {
  const base = await compterEnFrance({ requete: BASE });
  const parTag = {};
  for (const { tag } of ALLERGENES) {
    const { recette, traces } = requetes(tag);
    parTag[tag] = { recette: await compterEnFrance({ requete: recette }) };
    await attendre();
    parTag[tag].traces = await compterEnFrance({ requete: traces });
    await attendre();
  }
  const generatedAt = maintenant();
  const jour = generatedAt.slice(0, 10);
  return {
    generated_at: generatedAt,
    // Instantané : la base Open Food Facts est interrogée le jour du relevé, sans fenêtre.
    // Même forme { depuis, jusqu } que l'observatoire des prix, pour que les agents citent
    // une période dans les deux cas.
    periode: { depuis: jour, jusqu: jour },
    source: { nom: "Open Food Facts", licence: "ODbL", url: "https://world.openfoodfacts.org" },
    methode: "instantané du jour du relevé ; produits vendus en France dont les ingrédients sont saisis ; recette : allergène déclaré ou lu dans les ingrédients ; traces : mention « peut contenir » sans l'allergène dans la recette ; plancher, les traces ne sont saisies que si le contributeur les recopie",
    produits: base,
    allergenes: repartition({ base, parTag }),
  };
}
