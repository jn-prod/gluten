import { controler } from "../world-model.mjs";
import { controlerGlutenCheck, controlerRestoCheck, exporter, glutenCheck, restoCheck, DOMAINE, SKILL, SKILL_RESTO, SKILL_DISHES, SKILL_REFERENCE, SKILL_TRACE, SKILL_ESCALATION } from "./transformations.mjs";
export function copiesSkills(lireTexte, skills, dossiers) {
  return Object.fromEntries(skills.flatMap((chemin) => dossiers.map((dossier) => [chemin.replace(/^skills/, dossier), lireTexte(chemin)])));
}

export function site(export_, table, grille, lireTexte, skills, { llmsTxt, llmsTxtEn, fluxRss, ficheAssertion }) {
  const llms = llmsTxt(export_, table, grille);
  const fichiers_ = {
    "docs/.nojekyll": "",
    "docs/CNAME": `${DOMAINE}\n`,
    "docs/llms.txt": llms,
    "docs/en/llms.txt": llmsTxtEn(export_, table, grille),
    "docs/world-model.json": `${JSON.stringify(export_, null, 2)}\n`,
    "docs/assertions.xml": fluxRss(export_),
    "docs/assertion.schema.json": lireTexte("schemas/assertion.schema.json"),
    "docs/gluten-check.json": `${JSON.stringify(glutenCheck(table, export_), null, 2)}\n`,
    "docs/resto-check.json": `${JSON.stringify(restoCheck(grille, export_), null, 2)}\n`,
    "docs/schemas/trace-investigation.schema.json": lireTexte("schemas/trace-investigation.schema.json"),
    "docs/evaluation.json": lireTexte("data/evaluation/cas.json"),
    "docs/schemas/evaluation.schema.json": lireTexte("schemas/evaluation.schema.json"),
    ...Object.fromEntries(skills.map((chemin) => [`docs/${chemin}`, lireTexte(chemin)])),
  };
  for (const assertion of export_.assertions) fichiers_[`docs/a/${assertion.id}.json`] = `${JSON.stringify(ficheAssertion(export_, assertion), null, 2)}\n`;
  return fichiers_;
}

export function fichiers({ base, politique, table, grille, lireTexte, skills, dossiers, llmsTxt, llmsTxtEn, fluxRss, ficheAssertion, pageHumaine }) {
  const erreurs = controler(base);
  if (erreurs.length) throw new Error(`World model invalide :\n${erreurs.join("\n")}`);
  const erreursTable = controlerGlutenCheck(table, base.assertions);
  if (erreursTable.length) throw new Error(`Table gluten check invalide :\n${erreursTable.join("\n")}`);
  const erreursGrille = controlerRestoCheck(grille, base.assertions);
  if (erreursGrille.length) throw new Error(`Grille resto check invalide :\n${erreursGrille.join("\n")}`);
  const export_ = exporter(base, politique);
  return {
    "export/world-model.json": `${JSON.stringify(export_, null, 2)}\n`,
    "export/assertions.xml": fluxRss(export_),
    "llms.txt": llmsTxt(export_, table, grille),
    "en/llms.txt": llmsTxtEn(export_, table, grille),
    "knowledge/etiquetage.md": pageHumaine(export_),
    ...site(export_, table, grille, lireTexte, skills, { llmsTxt, llmsTxtEn, fluxRss, ficheAssertion }),
    ...copiesSkills(lireTexte, skills, dossiers),
  };
}

export function orphelins(attendus, presents) {
  return presents.filter((chemin) => !(chemin in attendus));
}
