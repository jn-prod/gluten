// @layer entrypoint
// Entrypoint CLI : composition des adapters et du cas d'utilisation de relevé.
// Ne relève et ne persiste que les prix (data/observatoire.json), indépendamment
// du relevé allergènes.
import { releverEtPersister } from "./application/relever-et-persister.mjs";
import { releverSurcout } from "./application/relever-surcout.mjs";
import { ecrireJson } from "./adapters/filesystem.mjs";
import { prixEnFrance, produitsDeCategorie } from "./openprices.mjs";

const releve = await releverEtPersister({
  relever: () => releverSurcout({ produitsDeCategorie, prixEnFrance }),
  persister: (valeur) => ecrireJson("data/observatoire.json", valeur),
});
console.log(`prix : relevé du ${releve.generated_at}, période ${releve.periode.depuis} → ${releve.periode.jusqu} (${releve.periode.nature})`);
console.log(releve.produits.map((p) => `${p.type} : ×${p.ecart}${p.suffisant ? "" : " (échantillon insuffisant)"}`).join("\n"));
