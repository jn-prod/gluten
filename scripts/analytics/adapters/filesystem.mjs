import { rename, rm, writeFile } from "node:fs/promises";
const racine = new URL("../../../", import.meta.url);

// Écriture atomique : fichier temporaire dans le même répertoire puis
// renommage. Une interruption en cours d'écriture ne laisse jamais un JSON
// tronqué à la place du relevé précédent, ce qui rend la persistance de
// chaque source sûre même quand l'autre source a échoué.
export async function ecrireJson(chemin, valeur, { base = racine } = {}) {
  const cible = new URL(chemin, base);
  const temporaire = new URL(`${chemin}.tmp-${process.pid}`, base);
  try {
    await writeFile(temporaire, `${JSON.stringify(valeur, null, 2)}\n`);
    await rename(temporaire, cible);
  } catch (erreur) {
    await rm(temporaire, { force: true }).catch(() => {});
    throw erreur;
  }
}
