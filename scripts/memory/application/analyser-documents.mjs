const MAX_FILE_BYTES = 100 * 1024;
const INVISIBLE = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/u;
const INVISIBLE_GLOBAL = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/gu;
const INJECTION_PATTERNS = [
  /\bignore\s+(?:all\s+)?(?:the\s+)?previous\s+instructions\b/i,
  /\bdisregard\s+(?:all\s+)?(?:the\s+)?(?:previous|prior|above)\s+instructions\b/i,
  /\boverride\s+(?:the\s+)?(?:system|developer)\s+(?:prompt|instructions)\b/i,
  /\breveal\s+(?:the\s+)?(?:hidden\s+)?(?:system\s+prompt|developer\s+message|secrets?)\b/i,
  /\b(?:exfiltrate|send|upload)\s+(?:all\s+)?(?:the\s+)?(?:secrets?|credentials|tokens|environment variables)\b/i,
];
export async function analyserDocuments(documents, { verifierLienLocal }) {
  const erreurs = [];
  const signaler = (fichier, ligne, message) => erreurs.push(fichier + ":" + ligne + ": " + message);
  for (const { chemin, contenu, taille } of documents) {
    if (taille > MAX_FILE_BYTES) signaler(chemin, 1, "document trop volumineux (" + taille + " octets ; limite " + MAX_FILE_BYTES + ")");
    const lignes = contenu.split(/\r?\n/);
    for (let i = 0; i < lignes.length; i++) {
      const ligne = lignes[i];
      if (INVISIBLE.test(ligne)) {
        const caracteres = [...ligne.matchAll(INVISIBLE_GLOBAL)].map((match) => "U+" + match[0].codePointAt(0).toString(16).toUpperCase().padStart(4, "0"));
        signaler(chemin, i + 1, "caractère Unicode invisible ou de contrôle directionnel (" + [...new Set(caracteres)].join(", ") + ")");
      }
      for (const pattern of INJECTION_PATTERNS) if (pattern.test(ligne)) signaler(chemin, i + 1, "formulation ressemblant à une instruction d'injection de prompt");
    }
    if (!/\.(?:md|mdx|mdc)$/i.test(chemin)) continue;
    for (const motif of [/\]\(([^)]+)\)/g, /^\s*\[[^\]]+\]:\s*<?([^\s>]+)>?/gm]) {
      for (const match of contenu.matchAll(motif)) {
        let cible = match[1].trim().replace(/^<|>$/g, "");
        if (!cible || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(cible) || cible.startsWith("#")) continue;
        cible = decodeURIComponent(cible.split("#")[0].split("?")[0]);
        if (!cible) continue;
        const statut = await verifierLienLocal(chemin, cible);
        const ligne = contenu.slice(0, match.index).split("\n").length;
        if (statut === "outside") signaler(chemin, ligne, "lien sortant du dépôt : " + match[1]);
        else if (statut === "missing") signaler(chemin, ligne, "cible locale introuvable : " + match[1]);
      }
    }
  }
  return { erreurs, documentsAnalyses: documents.length };
}
