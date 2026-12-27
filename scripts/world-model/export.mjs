// @layer entrypoint
// Export stable du world model pour les agents : export/world-model.json, export/assertions.xml (RSS), llms.txt,
// et docs/, publié tel quel par GitHub Pages pour les agents (aucun HTML : llms.txt, JSON, RSS, un JSON par assertion).
// Sortie déterministe (aucune horloge) : régénérer sans changement de données ne change rien.
//   node scripts/world-model/export.mjs          écrit les fichiers
//   node scripts/world-model/export.mjs --check  échoue si les fichiers ne sont pas à jour
import { chargerPolitique, lireRacine, listerDocsA, ecrireFichier, supprimerFichier } from "./adapters/export-filesystem.mjs";
import { charger } from "./adapters/filesystem.mjs";

import { VERSION_FORMAT, DOMAINE, SITE, urlAssertion, SKILL, urlSkill, SKILL_RESTO, urlSkillResto, SKILL_DISHES, SKILL_REFERENCE, SKILL_TRACE, SKILL_ESCALATION, controlerGlutenCheck, controlerRestoCheck, restoCheck, glutenCheck, exporter as exporterPur } from "./application/transformations.mjs";
import { fichiers as genererFichiers, site as genererSite, copiesSkills as genererCopiesSkills, orphelins as calculerOrphelins } from "./application/generer-fichiers.mjs";
import { llmsTxt, llmsTxtEn, fluxRss, ficheAssertion, pageHumaine } from "./application/rendu.mjs";
export { llmsTxt, llmsTxtEn, fluxRss, ficheAssertion, pageHumaine };
export { VERSION_FORMAT, DOMAINE, SITE, urlAssertion, SKILL, urlSkill, SKILL_RESTO, urlSkillResto, SKILL_REFERENCE, SKILL_TRACE, SKILL_ESCALATION, controlerGlutenCheck, controlerRestoCheck, restoCheck, glutenCheck };

const BRUT = "https://raw.githubusercontent.com/jn-prod/gluten/main";
// Site publié depuis docs/ (GitHub Pages, branche main, dossier /docs), destiné aux agents, pas aux humains.
const politique = chargerPolitique();
export const copiesSkills = () => genererCopiesSkills(lireRacine, SKILLS, DOSSIERS_SKILLS);
export function site(export_, table = chargerGlutenCheck(), grille = chargerRestoCheck()) { return genererSite(export_, table, grille, lireRacine, SKILLS, { llmsTxt, llmsTxtEn, fluxRss, ficheAssertion }); }
export function fichiers(base = charger()) { return genererFichiers({ base, politique, table: chargerGlutenCheck(), grille: chargerRestoCheck(), retirees: chargerRetirees(), lireTexte: lireRacine, skills: SKILLS, dossiers: DOSSIERS_SKILLS, llmsTxt, llmsTxtEn, fluxRss, ficheAssertion, pageHumaine }); }
export function orphelins(attendus) { return calculerOrphelins(attendus, listerDocsA()); }
export const exporter = (base) => exporterPur(base, politique);
export const chargerGlutenCheck = () => JSON.parse(lireRacine("data/gluten-check/regles.json"));
export const chargerRetirees = () => JSON.parse(lireRacine("data/world-model/retirees.json"));
export const chargerRestoCheck = () => ({
  ...JSON.parse(lireRacine("data/resto-check/regles.json")),
  certifications: JSON.parse(lireRacine("data/resto-check/certifications.json")),
});
export const urlSkillReference = `${SITE}/${SKILL_REFERENCE}`;
export const urlSkillTrace = `${SITE}/${SKILL_TRACE}`;
export const urlSkillEscalation = `${SITE}/${SKILL_ESCALATION}`;
// Skills : source unique dans skills/, copies générées là où les agents les cherchent dans un dépôt cloné.
//   .agents/skills/  Codex, OpenClaw, Hermes Agent (après « hermes skills trust »)
//   .claude/skills/  Claude Code
export const SKILLS = [SKILL_REFERENCE, SKILL, SKILL_RESTO, SKILL_DISHES, SKILL_TRACE, SKILL_ESCALATION];
export const DOSSIERS_SKILLS = [".agents/skills", ".claude/skills"];

// Observatoire : relevé chaque mois par GitHub Actions, lu à sa source pour rester à jour.
export const OBSERVATOIRE = `${BRUT}/data/observatoire.json`;
export const ALLERGENES = `${BRUT}/data/allergenes.json`;


const VERDICT_COURT = { contient: "contient", doute: "doute", "probable-sans-gluten": "probable sans gluten" };

const ACCES_COURT = { "public-web": "liste publique lisible", "public-app": "liste publique dans une application, illisible pour une IA", membres: "liste réservée aux membres", aucune: "pas de liste" };

// Flux RSS 2.0 : un élément par assertion et par date de vérification (guid id@verifie_le),
// pour qu'un lecteur voie passer les ajouts comme les revérifications. Le lien pointe vers le JSON de l'assertion,
// la source primaire reste dans la description.
// Une assertion seule, avec son URL stable, sa licence et le format de l'export.
// Fichiers publiés dans docs/ : uniquement pour les agents.
if (import.meta.url === `file://${process.argv[1]}`) {
  const verifier = process.argv.includes("--check");
  let aJour = true;
  const attendus = fichiers();
  for (const chemin of orphelins(attendus)) {
    if (verifier) { aJour = false; console.error(`${chemin} ne correspond à aucune assertion : lancer pnpm run export.`); }
    else { supprimerFichier(chemin); console.log(`${chemin} supprimé.`); }
  }
  for (const [chemin, contenu] of Object.entries(attendus)) {
        if (verifier) {
      let actuel = "";
      try { actuel = lireRacine(chemin); } catch {}
      if (actuel !== contenu) { aJour = false; console.error(`${chemin} n'est pas à jour : lancer pnpm run export.`); }
    } else {
      ecrireFichier(chemin, contenu);
      console.log(`${chemin} écrit.`);
    }
  }
  if (!aJour) process.exitCode = 1;
}
