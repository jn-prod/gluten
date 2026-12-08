// @layer entrypoint
// Entrypoint CLI : vérifie les sources via le port HTTP injecté.
import { verifierLiens } from "./application/verifier-liens.mjs";
import { verifierUrl } from "./adapters/http.mjs";
import { charger } from "./adapters/filesystem.mjs";
const resultats = await verifierLiens(charger().sources, { verifierUrl });
const echecs = resultats.filter(({ ok }) => !ok);
for (const { cle, url, ok, detail } of resultats) console.log(`${ok ? "ok " : "KO "} ${cle} ${detail} ${url}`);
if (echecs.length) {
  console.log(`\\n${echecs.length} source(s) à relire à la main.`);
  process.exitCode = 1;
}
