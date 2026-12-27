import { revoirAvant } from "../fraicheur.mjs";

export const VERSION_FORMAT = "1.0";

export const DOMAINE = "gluten.nicolasjouanno.com";

export const SITE = `https://${DOMAINE}`;

export const urlAssertion = (id) => `${SITE}/a/${id}.json`;

export const SKILL = "skills/gluten-check/SKILL.md";

export const urlSkill = `${SITE}/${SKILL}`;

export const SKILL_RESTO = "skills/resto-check/SKILL.md";

export const SKILL_DISHES = "skills/resto-dishes-check/SKILL.md";

export const urlSkillResto = `${SITE}/${SKILL_RESTO}`;

export const urlSkillDishes = `${SITE}/${SKILL_DISHES}`;



export function controlerGlutenCheck(table, assertions) {
  const erreurs = [];
  const connues = new Set(assertions.map(({ id }) => id));
  const ids = new Set();
  for (const regle of table.regles) {
    if (ids.has(regle.id)) erreurs.push(`gluten-check ${regle.id} : id en double`);
    ids.add(regle.id);
    if (!(regle.verdict in table.verdicts)) erreurs.push(`gluten-check ${regle.id} : verdict inconnu ${regle.verdict}`);
    if (!regle.termes?.length || !regle.explication) erreurs.push(`gluten-check ${regle.id} : termes et explication requis`);
    if (!regle.assertions?.length) erreurs.push(`gluten-check ${regle.id} : au moins une assertion requise`);
    for (const id of regle.assertions ?? []) if (!connues.has(id)) erreurs.push(`gluten-check ${regle.id} : assertion inconnue ${id}`);
  }
  return erreurs;
}

export function controlerRestoCheck(grille, assertions) {
  const erreurs = [];
  const connues = new Set(assertions.map(({ id }) => id));
  const { organismes, niveaux, acces } = grille.certifications;
  const orgIds = new Set();
  for (const o of organismes) {
    if (orgIds.has(o.id)) erreurs.push(`resto-check ${o.id} : organisme en double`);
    orgIds.add(o.id);
    if (o.niveau !== null && !(o.niveau in niveaux)) erreurs.push(`resto-check ${o.id} : niveau inconnu ${o.niveau}`);
    if (!(o.liste?.acces in acces)) erreurs.push(`resto-check ${o.id} : accès inconnu ${o.liste?.acces}`);
    if (!/^https:\/\//.test(o.liste?.url ?? "")) erreurs.push(`resto-check ${o.id} : URL de liste requise`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(o.verifie_le ?? "")) erreurs.push(`resto-check ${o.id} : verifie_le requis`);
    if (!o.citations.length && !o.notes?.includes("Non vérifié") && o.niveau !== null) erreurs.push(`resto-check ${o.id} : citation ou mention « Non vérifié » requise`);
    for (const c of o.citations) if (!/^https:\/\//.test(c.url) || c.citation.length < 10) erreurs.push(`resto-check ${o.id} : citation incomplète`);
  }
  const effets = new Set([...Object.keys(grille.verdicts), "monte", "aucun"]);
  const ids = new Set();
  const verifierFondement = (id, fondement) => {
    const { assertions: as = [], certifications: cs = [], pratique = false } = fondement ?? {};
    if (!as.length && !cs.length && !pratique) erreurs.push(`resto-check ${id} : fondement requis`);
    for (const a of as) if (!connues.has(a)) erreurs.push(`resto-check ${id} : assertion inconnue ${a}`);
    for (const c of cs) if (!orgIds.has(c)) erreurs.push(`resto-check ${id} : organisme inconnu ${c}`);
  };
  for (const signal of grille.signaux) {
    if (ids.has(signal.id)) erreurs.push(`resto-check ${signal.id} : id en double`);
    ids.add(signal.id);
    if (!effets.has(signal.effet)) erreurs.push(`resto-check ${signal.id} : effet inconnu ${signal.effet}`);
    if (!signal.termes?.length || !signal.explication) erreurs.push(`resto-check ${signal.id} : termes et explication requis`);
    verifierFondement(signal.id, signal.fondement);
  }
  verifierFondement("enfants", grille.enfants?.fondement);
  for (const q of grille.questions) for (const a of q.assertions ?? []) if (!connues.has(a)) erreurs.push(`resto-check ${q.id} : assertion inconnue ${a}`);
  return erreurs;
}

export function restoCheck(grille, export_) {
  const parId = Object.fromEntries(export_.assertions.map((assertion) => [assertion.id, assertion]));
  const resoudre = (ids = []) => ids.map((id) => ({ id, url: urlAssertion(id), enonce: parId[id].enonce, revoir_avant: parId[id].revoir_avant }));
  return {
    format: export_.format,
    url: `${SITE}/resto-check.json`,
    skill: urlSkillResto,
    licence: export_.licence,
    ...grille,
    signaux: grille.signaux.map((signal) => ({ ...signal, fondement: { ...signal.fondement, assertions: resoudre(signal.fondement.assertions) } })),
    questions: grille.questions.map((q) => (q.assertions ? { ...q, assertions: resoudre(q.assertions) } : q)),
  };
}

export function glutenCheck(table, export_) {
  const parId = Object.fromEntries(export_.assertions.map((assertion) => [assertion.id, assertion]));
  return {
    format: export_.format,
    url: `${SITE}/gluten-check.json`,
    skill: urlSkill,
    licence: export_.licence,
    derniere_verification: export_.derniere_verification,
    ...table,
    regles: table.regles.map((regle) => ({
      ...regle,
      assertions: regle.assertions.map((id) => ({ id, url: urlAssertion(id), enonce: parId[id].enonce, revoir_avant: parId[id].revoir_avant })),
    })),
  };
}

export function exporter({ assertions, sources }, politique) {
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


export const SKILL_REFERENCE = "skills/gluten-reference/SKILL.md";
export const SKILL_TRACE = "skills/gluten-trace-investigation/SKILL.md";
export const SKILL_ESCALATION = "skills/gluten-trace-escalation/SKILL.md";

// Tombstones : une assertion retirée ou remplacée garde son URL stable, qui répond
// statut, date, raison et remplaçante éventuelle, générés depuis le registre
// data/world-model/retirees.json. Un id retiré ne doit jamais être réutilisé.
export function controlerRetirees(registre, assertions) {
  const erreurs = [];
  const actives = new Set(assertions.map(({ id }) => id));
  const ids = new Set();
  for (const entree of registre.retirees ?? []) {
    if (ids.has(entree.id)) erreurs.push(`retirees ${entree.id} : id en double`);
    ids.add(entree.id);
    if (actives.has(entree.id)) erreurs.push(`retirees ${entree.id} : encore active, retirer l'assertion ou l'entrée du registre`);
    if (!["retiree", "remplacee"].includes(entree.statut)) erreurs.push(`retirees ${entree.id} : statut inconnu ${entree.statut}`);
    if (entree.statut === "remplacee" && !actives.has(entree.remplacee_par)) erreurs.push(`retirees ${entree.id} : remplaçante inconnue ou inactive ${entree.remplacee_par}`);
    if (entree.statut === "retiree" && entree.remplacee_par) erreurs.push(`retirees ${entree.id} : statut retiree avec remplaçante, utiliser remplacee`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entree.date ?? "")) erreurs.push(`retirees ${entree.id} : date requise (AAAA-MM-JJ)`);
    if (!entree.raison || entree.raison.length < 10) erreurs.push(`retirees ${entree.id} : raison requise`);
  }
  return erreurs;
}

export function tombstone(export_, entree) {
  return {
    format: export_.format,
    url: urlAssertion(entree.id),
    licence: export_.licence,
    id: entree.id,
    statut: entree.statut,
    remplacee_par: entree.remplacee_par ?? null,
    remplacee_par_url: entree.remplacee_par ? urlAssertion(entree.remplacee_par) : null,
    date: entree.date,
    raison: entree.raison,
    message: entree.statut === "remplacee"
      ? `Assertion remplacée par ${entree.remplacee_par} : citer la remplaçante.`
      : "Assertion retirée : ne plus la citer.",
  };
}
