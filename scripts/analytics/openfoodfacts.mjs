// @layer adapter
// Adaptateur Open Food Facts (données sous ODbL) : nombre de produits vendus en France qui
// répondent à une requête du moteur search-a-licious. API publique, sans clé ; le compte est
// lu dans la facette des pays, la recherche ne renvoie qu'un produit.
const API = "https://search.openfoodfacts.org/search";
const AGENT = "gluten-observatoire/1.0";
const ESSAIS = 4;

const attendre = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

export async function compterEnFrance({ requete, fetchImpl = fetch, pause = attendre }) {
  const url = `${API}?${new URLSearchParams({ q: requete, page_size: "1", fields: "code", facets: "countries_tags" })}`;
  let derniere;
  for (let essai = 0; essai < ESSAIS; essai += 1) {
    try {
      const reponse = await fetchImpl(url, { headers: { "User-Agent": AGENT } });
      if (!reponse.ok) throw new Error(`Open Food Facts HTTP ${reponse.status}`);
      const { facets } = await reponse.json();
      const items = facets?.countries_tags?.items;
      if (!Array.isArray(items)) throw new Error("Open Food Facts : facette des pays absente");
      return items.find((item) => item.key === "en:france")?.count ?? 0;
    } catch (erreur) {
      derniere = erreur;
      if (essai < ESSAIS - 1) await pause(10_000 * (essai + 1));
    }
  }
  throw derniere;
}
