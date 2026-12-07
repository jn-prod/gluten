import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
const DOCUMENT_EXTENSIONS = new Set([".md", ".mdx", ".txt", ".text", ".rst", ".adoc", ".asciidoc", ".prompt", ".prompty", ".mdc"]);
const INSTRUCTION_FILENAMES = new Set(["AGENTS.md", "CLAUDE.md", "GEMINI.md", "CODEX.md", ".cursorrules", ".windsurfrules", ".clinerules"]);
const CONFIG_INSTRUCTION_DIRS = [".cursor/rules", ".github/instructions", ".claude", ".agents"];
const IGNORED_DIRS = new Set([".git", "node_modules", ".next", "dist", "coverage", ".cache"]);
export async function creerSourceDocuments({ racine = process.cwd() } = {}) {
  const root = path.resolve(racine);
  const fichiers = [];
  const relatif = (fichier) => path.relative(root, fichier).split(path.sep).join("/");
  async function parcourir(dossier) {
    for (const entree of await readdir(dossier, { withFileTypes: true })) {
      if (entree.isDirectory() && IGNORED_DIRS.has(entree.name)) continue;
      const absolu = path.join(dossier, entree.name);
      if (entree.isDirectory()) { await parcourir(absolu); continue; }
      if (!entree.isFile()) continue;
      const chemin = relatif(absolu);
      const extension = path.extname(entree.name).toLowerCase();
      const document = DOCUMENT_EXTENSIONS.has(extension) || INSTRUCTION_FILENAMES.has(entree.name)
        || ([".yaml", ".yml", ".toml"].includes(extension) && CONFIG_INSTRUCTION_DIRS.some((dir) => chemin.startsWith(dir + "/")));
      if (!document) continue;
      const info = await stat(absolu);
      fichiers.push({ chemin, contenu: await readFile(absolu, "utf8"), taille: info.size });
    }
  }
  await parcourir(root);
  fichiers.sort((a, b) => a.chemin.localeCompare(b.chemin));
  async function verifierLienLocal(fichier, cible) {
    const resolu = path.resolve(path.dirname(path.join(root, fichier)), cible);
    if (!resolu.startsWith(root + path.sep) && resolu !== root) return "outside";
    try { await stat(resolu); return "ok"; } catch { return "missing"; }
  }
  return { documents: fichiers, verifierLienLocal };
}
