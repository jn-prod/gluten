// Vérifie que chaque URL du registre des sources répond. Réseau requis ; certains sites
// (Légifrance notamment) bloquent les robots : un échec signale une source à relire à la
// main, pas forcément un lien mort.
import { charger } from "./adapters/filesystem.mjs";

const DELAI_MS = 20_000;

async function tester([cle, { url }]) {
  try {
    const reponse = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(DELAI_MS), headers: { "user-agent": "gluten-world-model-link-check (+https://github.com/jn-prod/gluten)" } });
    return { cle, url, ok: reponse.ok, detail: `HTTP ${reponse.status}` };
  } catch (erreur) {
    return { cle, url, ok: false, detail: erreur.name === "TimeoutError" ? "délai dépassé" : erreur.message };
  }
}

const resultats = await Promise.all(Object.entries(charger().sources).map(tester));
const echecs = resultats.filter(({ ok }) => !ok);
for (const { cle, url, ok, detail } of resultats) console.log(`${ok ? "ok " : "KO "} ${cle} ${detail} ${url}`);
if (echecs.length) {
  console.log(`\n${echecs.length} source(s) à relire à la main.`);
  process.exitCode = 1;
}
