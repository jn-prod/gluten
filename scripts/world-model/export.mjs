// Export stable du world model pour les agents : export/world-model.json, export/assertions.xml (RSS) et llms.txt.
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
    licence: "CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/), attribution : Gluten — Nicolas Jouanno, https://github.com/jn-prod/gluten. Citations soumises aux conditions de leurs auteurs.",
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
    `- [assertions.xml](${BRUT}/export/assertions.xml): flux RSS 2.0, un élément par assertion et par vérification, pour suivre les ajouts et les revérifications`,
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

const DEPOT = "https://github.com/jn-prod/gluten";
const echapper = (texte) => String(texte).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Date RFC 822 déterministe à partir d'une date AAAA-MM-JJ (minuit UTC).
const dateRss = (jour) => new Date(`${jour}T00:00:00Z`).toUTCString().replace("GMT", "+0000");

// Flux RSS 2.0 : un élément par assertion et par date de vérification (guid id@verifie_le),
// pour qu'un lecteur voie passer les ajouts comme les revérifications.
export function fluxRss(export_) {
  const items = [...export_.assertions].sort((a, b) => b.verifie_le.localeCompare(a.verifie_le) || a.id.localeCompare(b.id));
  const lignes = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>Gluten — assertions du world model</title>",
    `    <link>${DEPOT}</link>`,
    `    <atom:link href="${BRUT}/export/assertions.xml" rel="self" type="application/rss+xml"/>`,
    "    <description>Faits sourcés et datés sur le sans-gluten en France, ajoutés ou revérifiés. Information générale, pas un conseil médical.</description>",
    "    <language>fr-FR</language>",
    `    <copyright>${echapper(export_.licence)}</copyright>`,
    `    <lastBuildDate>${dateRss(export_.derniere_verification)}</lastBuildDate>`,
  ];
  for (const { id, domaine, type, enonce, juridiction, revoir_avant, verifie_le, sources } of items) {
    const refs = sources.map(({ court, localisation, citation, url }) => `${court}, ${localisation} : « ${citation} » (${url})`).join("\n");
    lignes.push(
      "    <item>",
      `      <title>${echapper(enonce)}</title>`,
      `      <link>${echapper(sources[0].url)}</link>`,
      `      <guid isPermaLink="false">${echapper(`${id}@${verifie_le}`)}</guid>`,
      `      <pubDate>${dateRss(verifie_le)}</pubDate>`,
      `      <category>${echapper(domaine)}</category>`,
      `      <category>${echapper(type)}</category>`,
      `      <description>${echapper(`${enonce}\n\nJuridiction : ${juridiction}. Vérifié le ${verifie_le}, à revoir avant le ${revoir_avant}. Id : ${id}.\n\n${refs}`)}</description>`,
      "    </item>",
    );
  }
  lignes.push("  </channel>", "</rss>", "");
  return lignes.join("\n");
}

const LIBELLES = { regle: "Règles", definition: "Définitions", procedure: "Dispositifs", statistique: "Chiffres", constat: "Constats" };

// Page lisible par un humain, générée depuis les mêmes données que l'export.
export function pageHumaine(export_) {
  const lignes = [
    "# Étiquetage du sans-gluten : ce qui est vérifié",
    "",
    "<!-- Fichier généré par npm run export depuis data/world-model/. Ne pas modifier à la main. -->",
    "",
    `${export_.assertions.length} faits vérifiés contre leur source, dernière vérification le ${export_.derniere_verification}. Information générale, pas un conseil médical.`,
    "",
    "## Méthode",
    "",
    "Chaque fait est une assertion de [data/world-model/assertions.json](../data/world-model/assertions.json) : une phrase, sa juridiction, son statut, ses dates de validité et au moins une source du [registre](../data/world-model/sources.json), avec l'endroit exact du texte et la citation recopiée. Un fait n'entre que relu contre sa source primaire. Il se périme selon son type ([délais](../data/world-model/fraicheur.json)) et doit être relu avant sa date de revue. Les analyses et hypothèses restent dans [regulation.md](regulation.md).",
    "",
  ];
  for (const [type, libelle] of Object.entries(LIBELLES)) {
    const groupe = export_.assertions.filter((assertion) => assertion.type === type);
    if (!groupe.length) continue;
    lignes.push(`## ${libelle}`, "");
    for (const { id, enonce, juridiction, sources, revoir_avant } of groupe) {
      const refs = sources.map(({ court, url, localisation }) => `[${court}, ${localisation}](${url})`).join(" ; ");
      lignes.push(`- **${enonce}** ${juridiction}. ${refs}. À revoir avant le ${revoir_avant}. \`${id}\``);
    }
    lignes.push("");
  }
  const datees = export_.assertions.filter(({ valide_du, statut }) => valide_du && statut !== "constat").sort((a, b) => a.valide_du.localeCompare(b.valide_du) || a.id.localeCompare(b.id));
  const dates = [...new Set(datees.map(({ valide_du }) => valide_du))];
  lignes.push("## Historique", "", "Dates d'application des règles ci-dessus. L'historique des vérifications est celui de Git : [historique des assertions](https://github.com/jn-prod/gluten/commits/main/data/world-model/assertions.json).", "");
  for (const date of dates) lignes.push(`- **${date}** : ${datees.filter((a) => a.valide_du === date).map(({ id }) => `\`${id}\``).join(", ")}`);
  lignes.push("");
  return lignes.join("\n");
}

export function fichiers(base = charger()) {
  const erreurs = controler(base);
  if (erreurs.length) throw new Error(`World model invalide :\n${erreurs.join("\n")}`);
  const export_ = exporter(base);
  return {
    "export/world-model.json": `${JSON.stringify(export_, null, 2)}\n`,
    "export/assertions.xml": fluxRss(export_),
    "llms.txt": llmsTxt(export_),
    "knowledge/etiquetage.md": pageHumaine(export_),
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
