export async function verifierLiens(sources, { verifierUrl }) {
  return Promise.all(Object.entries(sources).map(async ([cle, { url }]) => {
    try {
      const resultat = await verifierUrl(url);
      return { cle, url, ok: resultat.ok, detail: resultat.detail };
    } catch (erreur) {
      return { cle, url, ok: false, detail: erreur.name === "TimeoutError" ? "délai dépassé" : erreur.message };
    }
  }));
}
