// Validateur JSON Schema minimal, sans dépendance : couvre uniquement les mots-clés
// utilisés par schemas/*.schema.json. Un mot-clé inconnu fait échouer, pour ne jamais
// croire validé ce qui ne l'est pas.

const CONNUS = new Set([
  "$schema", "$id", "title", "description",
  "type", "enum", "required", "properties", "additionalProperties",
  "pattern", "minLength", "minItems", "items", "format",
]);

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function typeDe(valeur) {
  if (valeur === null) return "null";
  if (Array.isArray(valeur)) return "array";
  if (Number.isInteger(valeur)) return "integer";
  return typeof valeur;
}

function accepteType(attendu, valeur) {
  const reel = typeDe(valeur);
  return [attendu].flat().some((t) => t === reel || (t === "number" && reel === "integer"));
}

function dateValide(texte) {
  if (!DATE.test(texte)) return false;
  const date = new Date(`${texte}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(texte);
}

export function valider(schema, valeur, chemin = "$") {
  const erreurs = [];
  for (const cle of Object.keys(schema)) {
    if (!CONNUS.has(cle)) erreurs.push(`${chemin} : mot-clé de schéma non pris en charge « ${cle} »`);
  }
  if (erreurs.length) return erreurs;

  if (schema.type && !accepteType(schema.type, valeur)) {
    return [`${chemin} : type ${typeDe(valeur)}, attendu ${[schema.type].flat().join(" ou ")}`];
  }
  if (schema.enum && !schema.enum.includes(valeur)) {
    erreurs.push(`${chemin} : « ${valeur} » hors de ${schema.enum.join(", ")}`);
  }
  if (typeof valeur === "string") {
    if (schema.minLength !== undefined && valeur.length < schema.minLength) erreurs.push(`${chemin} : texte trop court`);
    if (schema.pattern && !new RegExp(schema.pattern, "u").test(valeur)) erreurs.push(`${chemin} : « ${valeur} » ne respecte pas ${schema.pattern}`);
    if (schema.format === "date" && !dateValide(valeur)) erreurs.push(`${chemin} : date invalide « ${valeur} »`);
  }
  if (Array.isArray(valeur)) {
    if (schema.minItems !== undefined && valeur.length < schema.minItems) erreurs.push(`${chemin} : au moins ${schema.minItems} élément(s)`);
    if (schema.items) valeur.forEach((element, i) => erreurs.push(...valider(schema.items, element, `${chemin}[${i}]`)));
  }
  if (typeDe(valeur) === "object") {
    for (const requis of schema.required ?? []) {
      if (!(requis in valeur)) erreurs.push(`${chemin} : champ requis « ${requis} » absent`);
    }
    const proprietes = schema.properties ?? {};
    for (const [cle, sousValeur] of Object.entries(valeur)) {
      if (cle in proprietes) erreurs.push(...valider(proprietes[cle], sousValeur, `${chemin}.${cle}`));
      else if (schema.additionalProperties === false) erreurs.push(`${chemin} : champ inconnu « ${cle} »`);
      else if (typeof schema.additionalProperties === "object") erreurs.push(...valider(schema.additionalProperties, sousValeur, `${chemin}.${cle}`));
    }
  }
  return erreurs;
}
