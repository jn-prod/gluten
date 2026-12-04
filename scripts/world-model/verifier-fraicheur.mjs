// Liste les assertions à revérifier et échoue s'il y en a. Usage :
//   node scripts/world-model/verifier-fraicheur.mjs [AAAA-MM-JJ]
import { readFileSync } from "node:fs";
import { perimees } from "./fraicheur.mjs";
import { charger } from "./world-model.mjs";

const jour = process.argv[2] ?? new Date().toISOString().slice(0, 10);
const politique = JSON.parse(readFileSync(new URL("../../data/world-model/fraicheur.json", import.meta.url), "utf8"));
const aRevoir = perimees(charger().assertions, politique, jour);

if (aRevoir.length === 0) {
  console.log(`Aucune assertion périmée au ${jour}.`);
} else {
  console.log(`${aRevoir.length} assertion(s) à revérifier contre leur source au ${jour} :`);
  for (const { id, verifie_le, revoir_avant } of aRevoir) console.log(`- ${id} (vérifiée le ${verifie_le}, à revoir avant le ${revoir_avant})`);
  process.exitCode = 1;
}
