import { writeFile } from "node:fs/promises";
const racine = new URL("../../../", import.meta.url);
export async function ecrireJson(chemin, valeur) {
  await writeFile(new URL(chemin, racine), `${JSON.stringify(valeur, null, 2)}\\n`);
}
