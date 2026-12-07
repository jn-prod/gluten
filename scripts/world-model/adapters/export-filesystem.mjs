import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
const racine = new URL("../../../", import.meta.url);
export const lireRacine = (chemin) => readFileSync(new URL(chemin, racine), "utf8");
export const chargerPolitique = () => JSON.parse(lireRacine("data/world-model/fraicheur.json"));
export const listerDocsA = () => { try { return readdirSync(new URL("docs/a/", racine)).map((nom) => `docs/a/${nom}`); } catch { return []; } };
export function supprimerFichier(chemin) { rmSync(new URL(chemin, racine)); }
export function ecrireFichier(chemin, contenu) { const url = new URL(chemin, racine); mkdirSync(new URL(".", url), { recursive: true }); writeFileSync(url, contenu); }
