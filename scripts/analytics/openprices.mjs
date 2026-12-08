// @layer adapter
// Adaptateur Open Prices (Open Food Facts, données sous ODbL) : produits d'une catégorie qui ont
// au moins un prix, et prix d'un produit saisis en France. API publique, sans clé.
const API = "https://prices.openfoodfacts.org/api/v1";
const MAX_PAGES = 50;

async function lireJson(url, fetchImpl) {
  let derniere;
  for (let essai = 0; essai < 3; essai += 1) {
    try {
      const reponse = await fetchImpl(url);
      if (!reponse.ok) throw new Error(`Open Prices HTTP ${reponse.status}`);
      return await reponse.json();
    } catch (erreur) {
      derniere = erreur;
    }
  }
  throw derniere;
}

export async function produitsDeCategorie({ categorie, fetchImpl = fetch }) {
  const produits = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const url = `${API}/products?size=100&page=${page}&price_count__gte=1&categories_tags__contains=${encodeURIComponent(categorie)}`;
    const { items = [], pages = 1 } = await lireJson(url, fetchImpl);
    produits.push(...items);
    if (page >= pages) return produits;
  }
  throw new Error(`Open Prices : ${categorie} dépasse ${MAX_PAGES} pages`);
}

// Seuls le prix, son unité et sa devise sont gardés : ni contributeur, ni lieu, ni preuve.
export async function prixEnFrance({ code, depuis, jusqu, fetchImpl = fetch }) {
  const url = `${API}/prices?size=100&product_code=${encodeURIComponent(code)}&location__osm_address_country=France&date__gte=${depuis}&date__lte=${jusqu}`;
  const { items = [] } = await lireJson(url, fetchImpl);
  return items.map(({ price, price_per, currency }) => ({ price, price_per, currency }));
}
