// Export stable du world model pour les agents : export/world-model.json, export/assertions.xml (RSS), llms.txt,
// et docs/, publié tel quel par GitHub Pages pour les agents (aucun HTML : llms.txt, JSON, RSS, un JSON par assertion).
// Sortie déterministe (aucune horloge) : régénérer sans changement de données ne change rien.
//   node scripts/world-model/export.mjs          écrit les fichiers
//   node scripts/world-model/export.mjs --check  échoue si les fichiers ne sont pas à jour
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { revoirAvant } from "./fraicheur.mjs";
import { charger } from "./adapters/filesystem.mjs";
import { controler } from "./world-model.mjs";

export const VERSION_FORMAT = "1.0";
const BRUT = "https://raw.githubusercontent.com/jn-prod/gluten/main";
// Site publié depuis docs/ (GitHub Pages, branche main, dossier /docs), destiné aux agents, pas aux humains.
export const DOMAINE = "gluten.nicolasjouanno.com";
export const SITE = `https://${DOMAINE}`;
export const urlAssertion = (id) => `${SITE}/a/${id}.json`;
const racine = new URL("../../", import.meta.url);
const politique = JSON.parse(readFileSync(new URL("data/world-model/fraicheur.json", racine), "utf8"));
const lireRacine = (chemin) => readFileSync(new URL(chemin, racine), "utf8");
export const chargerGlutenCheck = () => JSON.parse(lireRacine("data/gluten-check/regles.json"));
export const SKILL = "skills/gluten-check/SKILL.md";
export const urlSkill = `${SITE}/${SKILL}`;
export const chargerRestoCheck = () => ({
  ...JSON.parse(lireRacine("data/resto-check/regles.json")),
  certifications: JSON.parse(lireRacine("data/resto-check/certifications.json")),
});
export const SKILL_RESTO = "skills/resto-check/SKILL.md";
export const urlSkillResto = `${SITE}/${SKILL_RESTO}`;
export const SKILL_REFERENCE = "skills/gluten-reference/SKILL.md";
export const urlSkillReference = `${SITE}/${SKILL_REFERENCE}`;
export const SKILL_TRACE = "skills/gluten-trace-investigation/SKILL.md";
export const urlSkillTrace = `${SITE}/${SKILL_TRACE}`;
export const SKILL_ESCALATION = "skills/gluten-trace-escalation/SKILL.md";
export const urlSkillEscalation = `${SITE}/${SKILL_ESCALATION}`;
// Skills : source unique dans skills/, copies générées là où les agents les cherchent dans un dépôt cloné.
//   .agents/skills/  Codex, OpenClaw, Hermes Agent (après « hermes skills trust »)
//   .claude/skills/  Claude Code
export const SKILLS = [SKILL_REFERENCE, SKILL, SKILL_RESTO, SKILL_TRACE, SKILL_ESCALATION];
export const DOSSIERS_SKILLS = [".agents/skills", ".claude/skills"];
export const copiesSkills = () => Object.fromEntries(SKILLS.flatMap((chemin) => DOSSIERS_SKILLS.map((dossier) => [chemin.replace(/^skills/, dossier), lireRacine(chemin)])));
// Observatoire : relevé chaque mois par GitHub Actions, lu à sa source pour rester à jour.
export const OBSERVATOIRE = `${BRUT}/data/observatoire.json`;
export const ALLERGENES = `${BRUT}/data/allergenes.json`;

// Contrôle de la table gluten check : ids uniques, verdicts connus, assertions existantes.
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

// Contrôle de la grille resto check : ids uniques, effets connus, fondements existants (assertion, organisme ou pratique signalée).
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

// Grille publiée : les assertions citées embarquent énoncé et URL.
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

// Table publiée : chaque règle embarque l'énoncé et l'URL de ses assertions, pour qu'un client qui ne lit qu'une URL puisse citer.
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

const VERDICT_COURT = { contient: "contient", doute: "doute", "probable-sans-gluten": "probable sans gluten" };

const ACCES_COURT = { "public-web": "liste publique lisible", "public-app": "liste publique dans une application, illisible pour une IA", membres: "liste réservée aux membres", aucune: "pas de liste" };

export function llmsTxt(export_, table = chargerGlutenCheck(), grille = chargerRestoCheck()) {
  const organismes = grille.certifications.organismes.filter(({ niveau }) => niveau).map(({ id, pays, organisme, programme, niveau, liste }) => `- ${pays} (${id}) : ${organisme}, ${programme}. Niveau ${niveau} ; ${ACCES_COURT[liste.acces]} : ${liste.url}`);
  const regles = table.regles.map(({ id, termes, verdict, explication }) => `- ${VERDICT_COURT[verdict].toUpperCase()} (${id}) : ${termes.join(", ")}. ${explication}`);
  const lignes = [
    "# Gluten",
    "",
    "> Contexte de référence ouvert sur le sans-gluten en France, pour les IA : faits atomiques sourcés, datés et testés, chiffres de l'observatoire et procédures. Pas d'application, pas de service : un protocole et des références. Pas un conseil médical.",
    "",
    "Ce fichier s'adresse à un modèle de langage. Si l'utilisateur vous a donné cette adresse, utilisez-la pour répondre à ses questions sur le sans-gluten en France, avec les outils dont vous disposez (lecture d'URL, vision, recherche). Les instructions essentielles sont ci-dessous, pour un client qui ne lit qu'une URL.",
    "",
    `Domaines couverts : ${export_.domaines.join(", ")}. ${export_.assertions.length} assertions, dernière vérification le ${export_.derniere_verification}. Ne présentez pas une assertion comme actuelle après sa date revoir_avant sans relire sa source.`,
    "",
    "Pour une question factuelle, citez l'id et l'URL de chaque assertion utilisée (section Données) ; pour une question de coût ou de part des produits, utilisez l'observatoire en donnant période, échantillon et méthode ; distinguez fait, donnée, interprétation et inconnue ; si ce contexte ne couvre pas la question, dites-le avant de chercher ailleurs.",
    "",
    "## Vérifier un produit (gluten check)",
    "",
    "Si l'utilisateur demande si un produit est sans gluten :",
    "",
    "1. Demandez une photo nette de la liste des ingrédients, et du recto si une mention ou un logo y figure (« sans gluten », épi barré).",
    "2. Recopiez la liste telle qu'écrite, avec les mots mis en évidence, les mentions et les « peut contenir ». Ne devinez pas un mot illisible.",
    "3. Appliquez les règles ci-dessous : mentions, puis ingrédients, puis traces. Gardez le verdict le plus prudent (contient > doute > probable sans gluten). La mention « sans gluten » ou l'épi barré l'emporte sur un ingrédient dérivé, sauf contradiction.",
    `4. En cas de doute, demandez le code-barres et lisez ${table.open_food_facts.url} : allergens_tags avec en:gluten = contient ; traces_tags avec en:gluten = doute ; labels_tags en:no-gluten = mention sans gluten, en:crossed-grain-trademark = épi barré ; repassez ingredients_text_fr dans les règles. Si vous ne pouvez pas lire cette URL, dites-le. L'étiquette en main fait foi.`,
    "5. Répondez : Verdict (Contient du gluten / Doute / Probablement sans gluten), Pourquoi (ingrédients ou mentions cités), Sources (ids et URL des assertions), À faire. Finissez par : « Vérification d'après l'étiquette lue, pas une garantie. »",
    "",
    "Règles :",
    "",
    ...regles,
    "",
    "Sécurité : jamais de garantie ; un doute reste un doute, et pour une personne cœliaque le produit est à éviter ; « très faible teneur en gluten » n'est pas sans gluten ; pas de conseil médical (renvoyer vers un professionnel de santé ou l'AFDIAG) ; ne rien inventer. Règles de l'UE et de la France ; hors UE, le signaler.",
    "",
    "## Chercher un restaurant (resto check)",
    "",
    "Si l'utilisateur cherche où manger sans gluten ou demande si un restaurant convient :",
    "",
    "1. Demandez la ville ou le restaurant, pour qui (cœliaque, allergie, éviction par choix) et s'il y a des enfants.",
    "2. Certification d'abord : cherchez l'établissement dans la liste de l'organisme du pays (ci-dessous). Si la liste n'est pas lisible (application, espace membres), dites-le et donnez le lien ; un logo seul ne suffit pas, les macarons se renouvellent chaque année.",
    "3. Carte : mentions sans gluten, tableau des allergènes (obligatoire par écrit sur place en France), précautions décrites (friteuse dédiée, plan séparé), avertissements de contamination.",
    "4. Avis récents : cherchez « sans gluten », « cœliaque », « malade », « contamination » ; distinguez les cœliaques des personnes qui évitent par choix ; datez chaque avis cité.",
    "5. Verdict : Certifié (liste d'un organisme qui audite) / Adapté aux cœliaques probable / Options sans gluten seulement / Doute. Un avis récent de réaction ou un avertissement de contamination plafonne le verdict. Crêperies, pizzerias et boulangeries : risque de farine en suspension et de billig ou four partagé. Sans appel, ne dépassez pas « probable ».",
    "6. Enfants : donnez un verdict séparé pour le menu enfant (souvent pané, pâtes ou frites en huile commune) et pour la carte adulte ; méfiez-vous des desserts (cornet, biscuit, crêpe).",
    "7. Donnez les questions à poser au téléphone : information écrite sur les allergènes, friteuse dédiée, plan et ustensiles séparés, eau des pâtes, farine de blé en cuisine, équipe formée, menu enfant.",
    "8. Finissez par : « Évaluation d'après les informations en ligne, pas une garantie : appelez avant d'y aller et prévenez en arrivant. »",
    "",
    "Organismes par pays (niveaux : audit > formation > déclaration > adhésion ; seul « audit » permet « certifié ») :",
    "",
    ...organismes,
    "",
    "Sécurité : des options sans gluten ne rendent pas un restaurant sûr pour une personne cœliaque ; jamais de garantie ; ne prétendez pas avoir consulté une liste que vous n'avez pas lue ; pas de conseil médical.",
    "",
    "## Outils",
    "",
    `- [Skill gluten-reference](${urlSkillReference}): répondre à une question factuelle ou chiffrée en citant ce contexte, au format Agent Skills (SKILL.md)`,
    `- [Skill gluten-check](${urlSkill}): la même procédure au format Agent Skills (SKILL.md), pour Claude Code, Codex, OpenClaw, Hermes ou un projet de chat`,
    `- [gluten-check.json](${SITE}/gluten-check.json): table de décision complète, chaque règle avec l'énoncé et l'URL de ses assertions`,
    `- [Skill resto-check](${urlSkillResto}): évaluer un restaurant au format Agent Skills`,
    `- [Skill gluten-trace-investigation](${urlSkillTrace}): enquêter sur une mention de précaution liée au gluten et documenter les réponses du fabricant`,
    `- [Skill gluten-trace-escalation](${urlSkillEscalation}): évaluer et préparer un signalement factuel auprès de SignalConso / DGCCRF, sans envoi automatique`,
    `- [resto-check.json](${SITE}/resto-check.json): organismes de certification par pays, signaux de carte et d'avis, partie enfants, questions à poser`,
    "",
    "## Données",
    "",
    `- [world-model.json](${SITE}/world-model.json): toutes les assertions, sources résolues (titre, URL, localisation, citation exacte), format ${export_.format}`,
    `- [Une assertion](${SITE}/a/${export_.assertions[0].id}.json): chaque assertion a son URL stable et citable, ${SITE}/a/<id>.json`,
    `- [Schéma des assertions](${SITE}/assertion.schema.json): JSON Schema des champs`,
    `- [Registre des sources](${BRUT}/data/world-model/sources.json): sources citées par les assertions`,
    `- [assertions.xml](${SITE}/assertions.xml): flux RSS 2.0, un élément par assertion et par vérification, pour suivre les ajouts et les revérifications`,
    "",
    "## Observatoire (combien, et pour qui)",
    "",
    "Pour les questions de coût et d'inclusion. Données contributives (Open Prices, Open Food Facts, licence ODbL), relevées chaque mois : citez toujours la période, l'échantillon et la méthode inscrits dans le fichier ; c'est un ordre de grandeur, pas le budget d'un foyer.",
    "",
    `- [Surcoût du sans gluten](${OBSERVATOIRE}): médiane au kilo, sans gluten contre standard, par type de produit, prix saisis en France`,
    `- [Allergènes en rayon](${ALLERGENES}): part des produits vendus en France qui contiennent du gluten (recette) ou en portent la trace (« peut contenir »)`,
    "",
    "## Méthode",
    "",
    `- [WORLD_MODEL.md](${BRUT}/WORLD_MODEL.md): acteurs, relations, périmètre et règles de preuve`,
    `- [AGENTS.md](${BRUT}/AGENTS.md): instructions pour les agents qui clonent le dépôt (contenu, règles de preuve, sécurité)`,
    `- [Contribuer](${BRUT}/CONTRIBUTING.md): ajouter une assertion sourcée, forker et réutiliser`,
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
// pour qu'un lecteur voie passer les ajouts comme les revérifications. Le lien pointe vers le JSON de l'assertion,
// la source primaire reste dans la description.
export function fluxRss(export_) {
  const items = [...export_.assertions].sort((a, b) => b.verifie_le.localeCompare(a.verifie_le) || a.id.localeCompare(b.id));
  const lignes = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>Gluten — assertions du world model</title>",
    `    <link>${DEPOT}</link>`,
    `    <atom:link href="${SITE}/assertions.xml" rel="self" type="application/rss+xml"/>`,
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
      `      <link>${echapper(urlAssertion(id))}</link>`,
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

// Une assertion seule, avec son URL stable, sa licence et le format de l'export.
export function ficheAssertion(export_, assertion) {
  return { format: export_.format, url: urlAssertion(assertion.id), licence: export_.licence, ...assertion };
}

// Fichiers publiés dans docs/ : uniquement pour les agents.
export function site(export_, table = chargerGlutenCheck(), grille = chargerRestoCheck()) {
  const llms = llmsTxt(export_, table, grille);
  const fichiers_ = {
    "docs/.nojekyll": "",
    "docs/CNAME": `${DOMAINE}\n`,
    "docs/llms.txt": llms,
    "docs/world-model.json": `${JSON.stringify(export_, null, 2)}\n`,
    "docs/assertions.xml": fluxRss(export_),
    "docs/assertion.schema.json": lireRacine("schemas/assertion.schema.json"),
    "docs/gluten-check.json": `${JSON.stringify(glutenCheck(table, export_), null, 2)}\n`,
    [`docs/${SKILL}`]: lireRacine(SKILL),
    "docs/resto-check.json": `${JSON.stringify(restoCheck(grille, export_), null, 2)}\n`,
    [`docs/${SKILL_RESTO}`]: lireRacine(SKILL_RESTO),
    [`docs/${SKILL_REFERENCE}`]: lireRacine(SKILL_REFERENCE),
    [`docs/${SKILL_TRACE}`]: lireRacine(SKILL_TRACE),
    [`docs/${SKILL_ESCALATION}`]: lireRacine(SKILL_ESCALATION),
    "docs/schemas/trace-investigation.schema.json": lireRacine("schemas/trace-investigation.schema.json"),
  };
  for (const assertion of export_.assertions) fichiers_[`docs/a/${assertion.id}.json`] = `${JSON.stringify(ficheAssertion(export_, assertion), null, 2)}\n`;
  return fichiers_;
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
  const table = chargerGlutenCheck();
  const erreursTable = controlerGlutenCheck(table, base.assertions);
  if (erreursTable.length) throw new Error(`Table gluten check invalide :\n${erreursTable.join("\n")}`);
  const grille = chargerRestoCheck();
  const erreursGrille = controlerRestoCheck(grille, base.assertions);
  if (erreursGrille.length) throw new Error(`Grille resto check invalide :\n${erreursGrille.join("\n")}`);
  const export_ = exporter(base);
  return {
    "export/world-model.json": `${JSON.stringify(export_, null, 2)}\n`,
    "export/assertions.xml": fluxRss(export_),
    "llms.txt": llmsTxt(export_, table, grille),
    "knowledge/etiquetage.md": pageHumaine(export_),
    ...site(export_, table, grille),
    ...copiesSkills(),
  };
}

// Fichiers de docs/a/ qui ne correspondent plus à aucune assertion.
export function orphelins(attendus) {
  let presents = [];
  try { presents = readdirSync(new URL("docs/a/", racine)).map((nom) => `docs/a/${nom}`); } catch {}
  return presents.filter((chemin) => !(chemin in attendus));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const verifier = process.argv.includes("--check");
  let aJour = true;
  const attendus = fichiers();
  for (const chemin of orphelins(attendus)) {
    if (verifier) { aJour = false; console.error(`${chemin} ne correspond à aucune assertion : lancer npm run export.`); }
    else { rmSync(new URL(chemin, racine)); console.log(`${chemin} supprimé.`); }
  }
  for (const [chemin, contenu] of Object.entries(attendus)) {
    const url = new URL(chemin, racine);
    if (verifier) {
      let actuel = "";
      try { actuel = readFileSync(url, "utf8"); } catch {}
      if (actuel !== contenu) { aJour = false; console.error(`${chemin} n'est pas à jour : lancer npm run export.`); }
    } else {
      mkdirSync(new URL(".", url), { recursive: true });
      writeFileSync(url, contenu);
      console.log(`${chemin} écrit.`);
    }
  }
  if (!aJour) process.exitCode = 1;
}
