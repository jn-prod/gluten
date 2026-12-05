// Validation des contrats de données et des exports publiés.
// Exécution : npm run validate:data
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fichiers } from "../world-model/export.mjs";

const RACINE = fileURLToPath(new URL("../../", import.meta.url));

function listerJson(dossier) {
  let entrees;
  try { entrees = readdirSync(dossier, { withFileTypes: true }); }
  catch (erreur) {
    if (erreur.code === "ENOENT") return [];
    throw erreur;
  }
  return entrees.flatMap((entree) => {
    const chemin = join(dossier, entree.name);
    if (entree.isDirectory()) return listerJson(chemin);
    return entree.isFile() && entree.name.endsWith(".json") ? [chemin] : [];
  });
}

export function analyserJson(fichiers_) {
  const erreurs = [];
  const valeurs = new Map();
  for (const { chemin, contenu } of fichiers_) {
    try {
      const valeur = JSON.parse(contenu);
      if (valeur === null || typeof valeur !== "object") {
        erreurs.push(`${chemin} : un objet ou un tableau JSON est attendu`);
      } else {
        valeurs.set(chemin, valeur);
      }
    } catch (erreur) {
      erreurs.push(`${chemin} : JSON invalide (${erreur.message})`);
    }
  }
  return { erreurs, valeurs };
}

function verifierDonneesMetier(valeurs) {
  const erreurs = [];
  const allergenes = valeurs.get("data/allergenes.json");
  if (allergenes) {
    if (!Number.isInteger(allergenes.produits) || allergenes.produits < 0) erreurs.push("data/allergenes.json : produits doit être un entier positif ou nul");
    if (!Array.isArray(allergenes.allergenes) || allergenes.allergenes.length === 0) erreurs.push("data/allergenes.json : allergenes doit être un tableau non vide");
    for (const [i, item] of (allergenes.allergenes ?? []).entries()) {
      for (const cle of ["allergene", "tag"]) if (typeof item[cle] !== "string" || !item[cle].trim()) erreurs.push(`data/allergenes.json : allergenes[${i}].${cle} requis`);
      for (const cle of ["recette", "traces", "part_recette", "part_traces", "part_totale", "traces_hors_recette"]) {
        if (typeof item[cle] !== "number" || !Number.isFinite(item[cle]) || item[cle] < 0) erreurs.push(`data/allergenes.json : allergenes[${i}].${cle} doit être un nombre positif ou nul`);
      }
    }
  }

  const observatoire = valeurs.get("data/observatoire.json");
  if (observatoire) {
    const { depuis, jusqu } = observatoire.periode ?? {};
    const dateFormatValide = (date) => typeof date === "string" && date.length === 10 && date[4] === "-" && date[7] === "-" && !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) && new Date(`${date}T00:00:00Z`).toISOString().startsWith(date);
    if (!dateFormatValide(depuis) || !dateFormatValide(jusqu) || depuis > jusqu) erreurs.push("data/observatoire.json : période depuis/jusqu invalide");
    }
    if (!Array.isArray(observatoire.produits) || observatoire.produits.length === 0) erreurs.push("data/observatoire.json : produits doit être un tableau non vide");
    for (const [i, produit] of (observatoire.produits ?? []).entries()) {
      if (typeof produit.type !== "string" || !produit.type.trim()) erreurs.push(`data/observatoire.json : produits[${i}].type requis`);
      for (const groupe of ["sans_gluten", "standard"]) {
        const valeursGroupe = produit[groupe];
        if (!valeursGroupe || typeof valeursGroupe.mediane_eur_kg !== "number" || valeursGroupe.mediane_eur_kg < 0 ||
          !Number.isInteger(valeursGroupe.produits) || valeursGroupe.produits < 0 ||
          !Number.isInteger(valeursGroupe.prix) || valeursGroupe.prix < 0) {
          erreurs.push(`data/observatoire.json : produits[${i}].${groupe} invalide`);
        }
      }
      if (typeof produit.ecart !== "number" || !Number.isFinite(produit.ecart) || typeof produit.suffisant !== "boolean") {
        erreurs.push(`data/observatoire.json : produits[${i}].ecart/suffisant invalide`);
      }
    }
  }

  const fraicheur = valeurs.get("data/world-model/fraicheur.json");
  if (fraicheur) {
    for (const groupe of ["par_statut", "par_type"]) {
      if (!fraicheur[groupe] || typeof fraicheur[groupe] !== "object" || Array.isArray(fraicheur[groupe])) {
        erreurs.push(`data/world-model/fraicheur.json : ${groupe} doit être un objet`);
        continue;
      }
      for (const [cle, jours] of Object.entries(fraicheur[groupe])) {
        if (!Number.isInteger(jours) || jours <= 0) erreurs.push(`data/world-model/fraicheur.json : ${groupe}.${cle} doit être un entier strictement positif`);
      }
    }
  }
  return erreurs;
}

export function comparerExports(attendus, fichiersActuels) {
  const erreurs = [];
  const attendusJson = new Map(Object.entries(attendus).filter(([chemin]) => chemin.startsWith("docs/") && chemin.endsWith(".json")));
  const actuelsJson = new Map(fichiersActuels.filter(({ chemin }) => chemin.startsWith("docs/") && chemin.endsWith(".json")).map(({ chemin, contenu }) => [chemin, contenu]));
  for (const [chemin, contenu] of attendusJson) {
    if (actuelsJson.get(chemin) !== contenu) erreurs.push(`${chemin} : export absent ou obsolète (lancer npm run export)`);
  }
  for (const chemin of actuelsJson.keys()) {
    if (!attendusJson.has(chemin)) erreurs.push(`${chemin} : fichier JSON publié sans source génératrice`);
  }
  return erreurs;
}

export function controlerDonnees(racine = RACINE) {
  const chemins = [...listerJson(join(racine, "data")), ...listerJson(join(racine, "docs"))];
  const fichiersJson = chemins.map((chemin) => ({
    chemin: relative(racine, chemin),
    contenu: readFileSync(chemin, "utf8"),
  }));
  const { erreurs: erreursJson, valeurs } = analyserJson(fichiersJson);
  if (erreursJson.length) return erreursJson;

  const erreurs = [...verifierDonneesMetier(valeurs)];
  try {
    // Réutilise les JSON Schema du world model et les contrôles de liens/verdicts
    // déjà centralisés dans export.mjs (assertions, sources, gluten-check, resto-check).
    const attendus = fichiers();
    erreurs.push(...comparerExports(attendus, fichiersJson));
  } catch (erreur) {
    erreurs.push(erreur.message);
  }
  return erreurs;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const erreurs = controlerDonnees();
  if (erreurs.length) {
    console.error(`Validation des données : ${erreurs.length} erreur(s)\n${erreurs.map((e) => `- ${e}`).join("\n")}`);
    process.exitCode = 1;
  } else {
    console.log("Validation des données réussie : JSON, contrats métier, world model, règles et exports publiés.");
  }
}
