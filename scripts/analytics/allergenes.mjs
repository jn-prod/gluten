// Domaine de l'indicateur des allergènes : part des produits vendus en France qui portent
// chacun des 14 allergènes réglementaires dans la recette ou seulement en traces (mention
// « peut contenir »). Pur : construit les requêtes et calcule les parts, sans réseau.

export const ALLERGENES = [
  { tag: "en:gluten", nom: "Gluten" },
  { tag: "en:milk", nom: "Lait" },
  { tag: "en:eggs", nom: "Œufs" },
  { tag: "en:nuts", nom: "Fruits à coque" },
  { tag: "en:soybeans", nom: "Soja" },
  { tag: "en:mustard", nom: "Moutarde" },
  { tag: "en:celery", nom: "Céleri" },
  { tag: "en:sesame-seeds", nom: "Sésame" },
  { tag: "en:fish", nom: "Poisson" },
  { tag: "en:crustaceans", nom: "Crustacés" },
  { tag: "en:molluscs", nom: "Mollusques" },
  { tag: "en:peanuts", nom: "Arachide" },
  { tag: "en:sulphur-dioxide-and-sulphites", nom: "Sulfites" },
  { tag: "en:lupin", nom: "Lupin" },
];

// Produits vendus en France dont la liste des ingrédients est saisie : sans elle, ni
// allergène ni trace ne peut être lu.
// Champs de l'index search-a-licious sans suffixe _tags (renommés côté Open Food Facts,
// vérifié le 2026-12-26 : les anciens noms renvoient 400/422).
export const BASE = 'countries:"en:france" AND states:"en:ingredients-completed"';

export const requetes = (tag) => ({
  recette: `${BASE} AND allergens:"${tag}"`,
  traces: `${BASE} AND traces:"${tag}" AND NOT allergens:"${tag}"`,
});

const part = (n, total) => Math.round((1000 * n) / total) / 10;

// `comptes` : { base, parTag: { [tag]: { recette, traces } } } ; trié par part totale.
export function repartition({ base, parTag }) {
  if (!base) throw new Error("allergènes : base vide");
  return ALLERGENES.map(({ tag, nom }) => {
    const { recette, traces } = parTag[tag];
    return {
      allergene: nom,
      tag,
      recette,
      traces,
      part_recette: part(recette, base),
      part_traces: part(traces, base),
      part_totale: part(recette + traces, base),
      // Parmi les produits sans l'allergène dans la recette, ceux qui l'affichent en traces.
      traces_hors_recette: part(traces, base - recette),
    };
  }).sort((a, b) => b.part_totale - a.part_totale);
}
