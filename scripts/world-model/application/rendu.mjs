import { SITE, urlAssertion, SKILL, urlSkill, SKILL_RESTO, urlSkillResto, SKILL_DISHES, urlSkillDishes, SKILL_REFERENCE, SKILL_TRACE, SKILL_ESCALATION } from "./transformations.mjs";

const BRUT = "https://raw.githubusercontent.com/jn-prod/gluten/main";

const OBSERVATOIRE = `${BRUT}/data/observatoire.json`; 

const ALLERGENES = `${BRUT}/data/allergenes.json`;

const urlSkillReference = `${SITE}/${SKILL_REFERENCE}`;

const urlSkillTrace = `${SITE}/${SKILL_TRACE}`;

const urlSkillEscalation = `${SITE}/${SKILL_ESCALATION}`;

const VERDICT_COURT = { contient: "contient", doute: "doute", "probable-sans-gluten": "probable sans gluten" };

const ACCES_COURT = { "public-web": "liste publique lisible", "public-app": "liste publique dans une application, illisible pour une IA", membres: "liste réservée aux membres", aucune: "pas de liste" };

export function llmsTxt(export_, table, grille) {
  const organismes = grille.certifications.organismes.filter(({ niveau }) => niveau).map(({ id, pays, organisme, programme, niveau, liste }) => `- ${pays} (${id}) : ${organisme}, ${programme}. Niveau ${niveau} ; ${ACCES_COURT[liste.acces]} : ${liste.url}`);
  const regles = table.regles.map(({ id, termes, verdict, explication }) => `- ${VERDICT_COURT[verdict].toUpperCase()} (${id}) : ${termes.join(", ")}. ${explication}`);
  const lignes = [
    "# Gluten",
    "",
    "> Contexte de référence ouvert sur le sans-gluten en France, pour les IA : faits atomiques sourcés, datés et testés, chiffres de l'observatoire et procédures. Pas d'application, pas de service : un protocole et des références. Pas un conseil médical.",
    "",
    "Ce fichier s'adresse à un modèle de langage. Si l'utilisateur vous a donné cette adresse, utilisez-la pour répondre à ses questions sur le sans-gluten en France, avec les outils dont vous disposez (lecture d'URL, vision, recherche). Les instructions essentielles sont ci-dessous, pour un client qui ne lit qu'une URL.",
    "",
    `Version anglaise : ${SITE}/en/llms.txt`,
    "",
    `Domaines couverts : ${export_.domaines.join(", ")}. ${export_.assertions.length} assertions, dernière vérification le ${export_.derniere_verification}. Ne présentez pas une assertion comme actuelle après sa date revoir_avant sans relire sa source.`,
    "",
    "Pour une question factuelle, citez l'id et l'URL de chaque assertion utilisée (section Données) ; pour une question de coût ou de part des produits, utilisez l'observatoire en donnant période, échantillon et méthode ; distinguez fait, donnée, interprétation et inconnue ; si ce contexte ne couvre pas la question, dites-le avant de chercher ailleurs.",
    "",
    "## Contrat de données : mémoire externe",
    "",
    "Ce domaine est une compétence sans état personnel : il ne se connecte à aucun compte et ne stocke ni statut, ni lieux, ni contexte, ni résultat personnel. Si l'utilisateur vous a déclaré une mémoire externe (locale, GitHub, API, MCP, serveur…), c'est vous, le LLM hôte, qui vous y connectez et en lisez les entrées déclarées : statut (maladie cœliaque, allergie au blé, sensibilité non cœliaque, éviction volontaire), lieux vérifiés et contexte de déplacement (ville, pays, dates), lorsqu'ils y figurent ; ne redemandez pas ce qui y est déjà écrit, et ne déduisez pas un statut absent. Le produit des procédures ci-dessous est une vérification ou une sélection datée : proposez-la à la mémoire externe, et ne l'y écrivez que sur approbation de l'utilisateur. Le dossier d'investigation (mentions de précaution) et les métadonnées de signalement ont la même destination : la mémoire externe, écrite par vous sur approbation ; ce domaine ne les stocke pas. Le consentement d'accès à la mémoire externe, que l'utilisateur vous donne, est distinct de l'approbation d'une action (écrire, envoyer un message, déposer un signalement), qui se demande au cas par cas avant l'action.",
    "",
    "## Vérifier un produit (gluten check)",
    "",
    "Si l'utilisateur demande si un produit est sans gluten :",
    "",
    "1. Demandez une photo nette de la liste des ingrédients, et du recto si une mention ou un logo y figure (« sans gluten », épi barré).",
    "2. Recopiez la liste telle qu'écrite, avec les mots mis en évidence, les mentions et les « peut contenir ». Ne devinez pas un mot illisible.",
    "3. Appliquez les règles ci-dessous : mentions, puis ingrédients, puis traces. Gardez le verdict le plus prudent (contient > doute > probable sans gluten). La mention « sans gluten » ou l'épi barré l'emporte sur un ingrédient dérivé, sauf contradiction.",
    `4. En cas de doute, demandez le code-barres et lisez ${table.open_food_facts.url} : allergens_tags avec en:gluten = contient ; traces_tags avec en:gluten = doute ; labels_tags en:no-gluten = mention sans gluten, en:crossed-grain-trademark = épi barré ; repassez ingredients_text_fr dans les règles. Si vous ne pouvez pas lire cette URL, dites-le. L'étiquette en main fait foi.`,
    "5. Répondez : Verdict (Contient du gluten / Doute / Probablement sans gluten), Date de vérification (date du jour si la source le permet, en distinguant date de consultation et date de la source si elle est connue ; sinon « date de source inconnue », sans en inventer une), Pourquoi (ingrédients ou mentions cités), Sources (ids et URL des assertions), À faire. Finissez par : « Vérification d'après l'étiquette lue, pas une garantie. »",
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
    "1. Partez des entrées déclarées de la mémoire externe si l'utilisateur vous en a déclaré une (statut, lieux vérifiés, contexte de déplacement) ; sinon demandez la ville ou le restaurant, pour qui (cœliaque, allergie, éviction par choix) et s'il y a des enfants.",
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
    `- [Skill resto-dishes-check](${urlSkillDishes}): analyser la carte et les plats, appelé obligatoirement par resto-check`,
    `- [Skill gluten-trace-investigation](${urlSkillTrace}): enquêter sur une mention de précaution liée au gluten et documenter les réponses du fabricant`,
    `- [Skill gluten-trace-escalation](${urlSkillEscalation}): évaluer et préparer un signalement factuel auprès de SignalConso / DGCCRF, sans envoi automatique`,
    `- [resto-check.json](${SITE}/resto-check.json): organismes de certification par pays, signaux de carte et d'avis, partie enfants, questions à poser`,
    `- [evaluation.json](${SITE}/evaluation.json): cas dorés pour évaluer un agent qui lit ce contexte (protocole : ${BRUT}/EVALUATION.md)`,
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

const VERDICT_EN = { contient: "contains", doute: "doubt", "probable-sans-gluten": "probably gluten-free" };

const ACCES_EN = { "public-web": "public list, readable", "public-app": "public list in an app, unreadable for an AI", membres: "members-only list", aucune: "no list" };

// English version, generated from the same sources as the French llms.txt (same rules table,
// same certification grid, same assertions with stable ids). Assertions themselves stay in
// French for now; cite them by id and URL.
export function llmsTxtEn(export_, table, grille) {
  const organismes = grille.certifications.organismes.filter(({ niveau }) => niveau).map(({ id, pays, organisme, programme, niveau, liste }) => `- ${pays} (${id}) : ${organisme}, ${programme}. Level ${niveau} ; ${ACCES_EN[liste.acces]} : ${liste.url}`);
  const regles = table.regles.map(({ id, termes, verdict, explication_en, explication }) => `- ${VERDICT_EN[verdict].toUpperCase()} (${id}) : ${termes.join(", ")}. ${explication_en ?? explication}`);
  const lignes = [
    "# Gluten",
    "",
    "> Open reference context on gluten-free living in France, for AIs: sourced, dated and tested atomic facts, observatory figures and procedures. No app, no service: a protocol and references. Not medical advice.",
    "",
    "This file addresses a language model. If the user gave you this address, use it to answer their questions about gluten-free living in France, with the tools you have (URL reading, vision, search). The essential instructions are below, for a client that reads only one URL.",
    "",
    `Version française : ${SITE}/llms.txt`,
    "",
    `Domains covered: ${export_.domaines.join(", ")}. ${export_.assertions.length} assertions, last verified on ${export_.derniere_verification}. Do not present an assertion as current after its revoir_avant date without re-reading its source. Assertions are written in French; cite each by id and URL.`,
    "",
    "For a factual question, cite the id and URL of each assertion used (Data section); for a cost or product-share question, use the observatory giving period, sample and method; distinguish fact, data, interpretation and unknown; if this context does not cover the question, say so before searching elsewhere.",
    "",
    "## Data contract: external memory",
    "",
    "This domain is a competence with no personal state: it connects to no account and stores no status, places, context or personal result. If the user has declared an external memory to you (local, GitHub, API, MCP, server…), you, the host LLM, connect to it and read its declared inputs: status (coeliac disease, wheat allergy, non-coeliac sensitivity, voluntary avoidance), verified places and travel context (city, country, dates), when present; do not ask again for what is already written there, and do not infer an absent status. The product of the procedures below is a dated verification or selection: propose it to the external memory, and write it there only with the user's approval. The investigation file (precautionary statements) and the report metadata have the same destination: the external memory, written by you with approval; this domain does not store them. Consent to access the external memory, given to you by the user, is distinct from approval of an action (writing, sending a message, filing a report), which is asked case by case before the action.",
    "",
    "## Checking a product (gluten check)",
    "",
    "If the user asks whether a product is gluten-free:",
    "",
    "1. Ask for a clear photo of the ingredient list, and of the front if a claim or logo appears there (\"sans gluten\", Crossed Grain symbol).",
    "2. Transcribe the list as written, with emphasised words, claims and \"may contain\" statements. Do not guess an illegible word.",
    "3. Apply the rules below: claims first, then ingredients, then traces. Keep the most cautious verdict (contains > doubt > probably gluten-free). The \"sans gluten\" claim or the Crossed Grain symbol prevails over a derived ingredient, unless the label contradicts itself.",
    `4. In case of doubt, ask for the barcode and read ${table.open_food_facts.url} : allergens_tags with en:gluten = contains; traces_tags with en:gluten = doubt; labels_tags en:no-gluten = gluten-free claim, en:crossed-grain-trademark = Crossed Grain symbol; run ingredients_text_fr through the rules again. If you cannot read this URL, say so. The label in hand prevails.`,
    "5. Answer: Verdict (Contains gluten / Doubt / Probably gluten-free), Verification date (today's date if the source allows it, distinguishing the consultation date from the source date when known; otherwise \"source date unknown\", without inventing one), Why (ingredients or claims cited), Sources (assertion ids and URLs), What to do. End with: \"Checked from the label as read, not a guarantee.\"",
    "",
    "Rules (terms are the French label wordings to look for):",
    "",
    ...regles,
    "",
    "Safety: never a guarantee; a doubt stays a doubt, and for a person with coeliac disease the product is to be avoided; \"very low gluten content\" is not gluten-free; no medical advice (refer to a health professional or AFDIAG); invent nothing. EU and French rules; outside the EU, say so.",
    "",
    "## Finding a restaurant (resto check)",
    "",
    "If the user is looking for where to eat gluten-free or asks whether a restaurant is suitable:",
    "",
    "1. Start from the declared inputs of the external memory if the user has declared one to you (status, verified places, travel context); otherwise ask for the city or restaurant, for whom (coeliac disease, allergy, avoidance by choice) and whether children are involved.",
    "2. Certification first: look the establishment up in the country organisation's list (below). If the list is not readable (app, members area), say so and give the link; a logo alone is not enough, stickers are renewed yearly.",
    "3. Menu: gluten-free mentions, allergen table (mandatory in writing on site in France), precautions described (dedicated fryer, separate board), contamination warnings.",
    "4. Recent reviews: search \"sans gluten\", \"cœliaque\", \"malade\", \"contamination\"; distinguish people with coeliac disease from those avoiding by choice; date each review cited.",
    "5. Verdict: Certified (list of an auditing organisation) / Probably suitable for coeliac disease / Gluten-free options only / Doubt. A recent reaction review or a contamination warning caps the verdict. Crêperies, pizzerias and bakeries: risk of airborne flour and shared hotplate or oven. Without a phone call, do not go beyond \"probably\".",
    "6. Children: give a separate verdict for the children's menu (often breaded items, pasta or fries in shared oil) and for the adult menu; beware desserts (cone, biscuit, crêpe).",
    "7. Give the questions to ask by phone: written allergen information, dedicated fryer, separate board and utensils, pasta water, wheat flour in the kitchen, trained team, children's menu.",
    "8. End with: \"Assessment from online information, not a guarantee: call before going and warn staff on arrival.\"",
    "",
    "Organisations by country (levels: audit > formation > declaration > adhesion; only \"audit\" allows \"certified\"):",
    "",
    ...organismes,
    "",
    "Safety: gluten-free options do not make a restaurant safe for a person with coeliac disease; never a guarantee; do not claim to have consulted a list you have not read; no medical advice.",
    "",
    "## Tools",
    "",
    `- [Skill gluten-reference](${urlSkillReference}): answer a factual or figures question citing this context, in Agent Skills format (SKILL.md, in French)`,
    `- [Skill gluten-check](${urlSkill}): the same procedure in Agent Skills format (SKILL.md, in French)`,
    `- [gluten-check.json](${SITE}/gluten-check.json): complete decision table, each rule with its statement and assertion URLs`,
    `- [Skill resto-check](${urlSkillResto}): assess a restaurant in Agent Skills format (in French)`,
    `- [Skill resto-dishes-check](${urlSkillDishes}): analyse the menu and dishes, called mandatorily by resto-check`,
    `- [Skill gluten-trace-investigation](${urlSkillTrace}): investigate a precautionary gluten statement and document the manufacturer's answers`,
    `- [Skill gluten-trace-escalation](${urlSkillEscalation}): assess and prepare a factual report to SignalConso / DGCCRF, with no automatic sending`,
    `- [resto-check.json](${SITE}/resto-check.json): certification organisations by country, menu and review signals, children section, questions to ask`,
    "",
    "## Data",
    "",
    `- [world-model.json](${SITE}/world-model.json): all assertions, sources resolved (title, URL, location, exact quotation), format ${export_.format}`,
    `- [One assertion](${SITE}/a/${export_.assertions[0].id}.json): each assertion has its stable, citable URL, ${SITE}/a/<id>.json`,
    `- [Assertion schema](${SITE}/assertion.schema.json): JSON Schema of the fields`,
    `- [Source registry](${BRUT}/data/world-model/sources.json): sources cited by the assertions`,
    `- [assertions.xml](${SITE}/assertions.xml): RSS 2.0 feed, one item per assertion and verification, to follow additions and re-verifications`,
    "",
    "## Observatory (how much, and for whom)",
    "",
    "For cost and inclusion questions. Contributed data (Open Prices, Open Food Facts, ODbL licence), collected monthly: always cite the period, sample and method written in the file; this is an order of magnitude, not a household budget.",
    "",
    `- [Gluten-free extra cost](${OBSERVATOIRE}): median per kilo, gluten-free versus standard, by product type, prices recorded in France`,
    `- [Allergens on shelves](${ALLERGENES}): share of products sold in France that contain gluten (recipe) or carry its trace (\"may contain\")`,
    "",
    "## Method",
    "",
    `- [WORLD_MODEL.md](${BRUT}/WORLD_MODEL.md): actors, relations, scope and rules of evidence (in French)`,
    `- [AGENTS.md](${BRUT}/AGENTS.md): instructions for agents cloning the repository (in French)`,
    `- [Contributing](${BRUT}/CONTRIBUTING.md): add a sourced assertion, fork and reuse (in French)`,
    "",
  ];
  return lignes.join("\n");
}

const DEPOT = "https://github.com/jn-prod/gluten";

const echapper = (texte) => String(texte).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const dateRss = (jour) => new Date(`${jour}T00:00:00Z`).toUTCString().replace("GMT", "+0000");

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

export function ficheAssertion(export_, assertion) {
  return { format: export_.format, url: urlAssertion(assertion.id), licence: export_.licence, ...assertion };
}

const LIBELLES = { regle: "Règles", definition: "Définitions", procedure: "Dispositifs", statistique: "Chiffres", constat: "Constats" };

export function pageHumaine(export_) {
  const lignes = [
    "# Étiquetage du sans-gluten : ce qui est vérifié",
    "",
    "<!-- Fichier généré par pnpm run export depuis data/world-model/. Ne pas modifier à la main. -->",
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

// Fichiers de docs/a/ qui ne correspondent plus à aucune assertion.

