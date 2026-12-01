// Domaine de l'observatoire du surcoût sans gluten : classer les produits Open Prices, ramener
// chaque prix au kilo et comparer les médianes. Pur : ni réseau, ni fichiers.

export function estSansGluten(produit) {
  const labels = produit.labels_tags ?? [];
  const categories = produit.categories_tags ?? [];
  return labels.includes("en:no-gluten") || categories.some((c) => c.includes("gluten-free"));
}

// Sans gluten contre standard dans les mêmes catégories ; `standard` restreint le groupe de
// comparaison quand la catégorie mélange des matières (farine : la farine de blé seulement).
export function classer(produits, { standard } = {}) {
  const sansGluten = [];
  const reference = [];
  for (const produit of produits) {
    if (estSansGluten(produit)) sansGluten.push(produit);
    else if ((produit.product_name ?? "").toLowerCase().includes("gluten")) continue;
    else if (!standard || (produit.categories_tags ?? []).includes(standard)) reference.push(produit);
  }
  return { sansGluten, reference };
}

// Prix au kilo d'après la quantité nette ; un prix déjà au kilo, une autre devise ou une
// quantité absente ou douteuse (moins de 50 g) sont écartés.
export function prixAuKilo(produit, prix) {
  const quantite = produit.product_quantity;
  const unite = produit.product_quantity_unit ?? "g";
  if (!quantite || unite !== "g" || quantite < 50) return [];
  return prix
    .filter((p) => (p.price_per == null || p.price_per === "UNIT") && p.currency === "EUR")
    .map((p) => (p.price / quantite) * 1000);
}

export function mediane(valeurs) {
  if (!valeurs.length) return null;
  const tri = [...valeurs].sort((a, b) => a - b);
  const milieu = Math.floor(tri.length / 2);
  return tri.length % 2 ? tri[milieu] : (tri[milieu - 1] + tri[milieu]) / 2;
}

const arrondi = (valeur, chiffres = 2) => (valeur == null ? null : Number(valeur.toFixed(chiffres)));

// Médiane des médianes par produit : un produit très saisi ne pèse pas plus qu'un autre.
export function groupe(prixParProduit) {
  const medianes = prixParProduit.filter((l) => l.length).map(mediane);
  return {
    mediane_eur_kg: arrondi(mediane(medianes)),
    produits: medianes.length,
    prix: prixParProduit.reduce((total, l) => total + l.length, 0),
  };
}

// En dessous de cinq produits d'un côté, l'écart se publie comme indice, pas comme mesure.
export const PRODUITS_MIN = 5;

export function comparer(type, sansGluten, reference) {
  const sg = groupe(sansGluten);
  const std = groupe(reference);
  const ecart = sg.mediane_eur_kg && std.mediane_eur_kg ? arrondi(sg.mediane_eur_kg / std.mediane_eur_kg, 1) : null;
  const suffisant = sg.produits >= PRODUITS_MIN && std.produits >= PRODUITS_MIN;
  return { type, sans_gluten: sg, standard: std, ecart, suffisant };
}

// Fenêtre glissante de douze mois, close la veille du relevé.
export function fenetre(maintenant) {
  const fin = new Date(maintenant);
  const debut = new Date(Date.UTC(fin.getUTCFullYear() - 1, fin.getUTCMonth(), fin.getUTCDate()));
  return { depuis: debut.toISOString().slice(0, 10), jusqu: fin.toISOString().slice(0, 10) };
}
