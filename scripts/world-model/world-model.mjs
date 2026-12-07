// Chargement et contrôle du world model : assertions atomiques et registre des sources.
import { valider } from "./schema.mjs";

// Renvoie la liste des erreurs ; une base saine renvoie [].
export function controler({ assertions, sources, schemas }) {
  const erreurs = [...valider(schemas.source, sources, "sources")];
  if (!Array.isArray(assertions)) return [...erreurs, "assertions : un tableau est attendu"];

  const ids = new Set();
  for (const assertion of assertions) {
    const ici = `assertion ${assertion?.id ?? "(sans id)"}`;
    erreurs.push(...valider(schemas.assertion, assertion, ici));
    if (ids.has(assertion.id)) erreurs.push(`${ici} : id en double`);
    ids.add(assertion.id);
    if (assertion.id && assertion.domaine && !assertion.id.startsWith(`${assertion.domaine}.`)) {
      erreurs.push(`${ici} : l'id doit commencer par le domaine « ${assertion.domaine} »`);
    }
    for (const { source } of assertion.sources ?? []) {
      if (!(source in sources)) erreurs.push(`${ici} : source « ${source} » absente du registre`);
    }
    if (assertion.valide_du && assertion.valide_jusqu && assertion.valide_jusqu < assertion.valide_du) {
      erreurs.push(`${ici} : valide_jusqu précède valide_du`);
    }
    if (assertion.statut === "abroge" && !assertion.valide_jusqu) erreurs.push(`${ici} : un texte abrogé a une date de fin`);
    if (assertion.statut === "en_vigueur" && assertion.valide_jusqu) erreurs.push(`${ici} : un texte en vigueur n'a pas de date de fin`);
  }
  for (const assertion of assertions) {
    for (const lien of assertion.liens ?? []) {
      if (!ids.has(lien)) erreurs.push(`assertion ${assertion.id} : lien vers « ${lien} » inconnu`);
      if (lien === assertion.id) erreurs.push(`assertion ${assertion.id} : lien vers elle-même`);
    }
  }
  return erreurs;
}
