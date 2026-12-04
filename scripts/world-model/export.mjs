// Export stable du world model pour les agents : export/world-model.json et llms.txt.
// Sortie déterministe (aucune horloge) : régénérer sans changement de données ne change rien.
//   node scripts/world-model/export.mjs          écrit les fichiers
//   node scripts/world-model/export.mjs --check  échoue si les fichiers ne sont pas à jour
import { readFileSync, writeFileSync } from "node:fs";
import { revoirAvant } from "./fraicheur.mjs";
import { charger, controler } from "./world-model.mjs";

export const VERSION_FORMAT = "1.0";
const BRUT = "https://raw.githubusercontent.com/jn-prod/gluten/main";
const racine = new URL("../../", import.meta.url);
const politique = JSON.parse(readFileSync(new URL("data/world-model/fraicheur.json", racine), "utf8"));

export function exporter({ assertions, sources }) {
  const triees = [...assertions].sort((a, b) => a.id.localeCompare(b.id));
  return {
    format: VERSION_FORMAT,
    description: "World model du sans-gluten en France : assertions atomiques, sourcées et datées. Champs documentés dans schemas/assertion.schema.json.",
    licence: "Voir le dépôt https://github.com/jn-prod/gluten",
    domaines: [...new Set(triees.map(({ domaine }) => domaine))],
    derniere_verification: triees.map(({ verifie_le }) => verifie_le).sort().at(-1),
    assertions: triees.map((assertion) => ({
      ...assertion,
      revoir_avant: revoirAvant(assertion, politique),
      sources: assertion.sources.map((citee) => ({ ...citee, ...sources[citee.source] })),
    })),
  };
}

export function llmsTxt(export_) {
  const lignes = [
    "# Gluten",
    "",
    "> World model du sans-gluten en France pour les agents IA : faits atomiques sourcés, datés et testés, avec leur date de revue. Pas un conseil médical.",
    "",
    `Domaines couverts : ${export_.domaines.join(", ")}. ${export_.assertions.length} assertions, dernière vérification le ${export_.derniere_verification}. Ne présentez pas une assertion comme actuelle après sa date revoir_avant sans relire sa source.`,
    "",
    "## Données",
    "",
    `- [world-model.json](${BRUT}/export/world-model.json): toutes les assertions, sources résolues (titre, URL, localisation, citation exacte), format ${export_.format}`,
    `- [Schéma des assertions](${BRUT}/schemas/assertion.schema.json): JSON Schema des champs`,
    `- [Registre des sources](${BRUT}/data/world-model/sources.json): sources citées par les assertions`,
    "",
    "## Méthode",
    "",
    `- [WORLD_MODEL.md](${BRUT}/WORLD_MODEL.md): acteurs, relations, périmètre et règles de preuve`,
    `- [Garde-fous](${BRUT}/agent/safety.md): santé, fiabilité, vie privée, actions externes`,
    "",
    "## Optional",
    "",
    `- [Réglementation, notes et lectures](${BRUT}/knowledge/regulation.md): analyses et hypothèses, non converties en assertions`,
    `- [Bibliographie](${BRUT}/knowledge/sources.md): veille documentaire, non vérifiée assertion par assertion`,
    "",
  ];
  return lignes.join("\n");
}

export function fichiers(base = charger()) {
  const erreurs = controler(base);
  if (erreurs.length) throw new Error(`World model invalide :\n${erreurs.join("\n")}`);
  const export_ = exporter(base);
  return {
    "export/world-model.json": `${JSON.stringify(export_, null, 2)}\n`,
    "llms.txt": llmsTxt(export_),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const verifier = process.argv.includes("--check");
  let aJour = true;
  for (const [chemin, contenu] of Object.entries(fichiers())) {
    const url = new URL(chemin, racine);
    if (verifier) {
      let actuel = "";
      try { actuel = readFileSync(url, "utf8"); } catch {}
      if (actuel !== contenu) { aJour = false; console.error(`${chemin} n'est pas à jour : lancer npm run export.`); }
    } else {
      writeFileSync(url, contenu);
      console.log(`${chemin} écrit.`);
    }
  }
  if (!aJour) process.exitCode = 1;
}
