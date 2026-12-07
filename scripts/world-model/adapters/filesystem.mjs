// Adapter filesystem : composition du cas d'utilisation avec le système de fichiers Node.
import { readFileSync } from "node:fs";
import { chargerWorldModel } from "../application/charger.mjs";
const racine = new URL("../../../", import.meta.url);
export const lireJson = (chemin) => JSON.parse(readFileSync(new URL(chemin, racine), "utf8"));
export const charger = () => chargerWorldModel({ lireJson });
