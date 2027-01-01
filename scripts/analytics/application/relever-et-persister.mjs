// Cas d'utilisation : ne persister qu'un relevé complet. Si la source échoue
// (par exemple Open Prices en HTTP 429), l'erreur remonte et le fichier
// précédemment publié reste intact : son `generated_at` et sa `periode`
// continuent de dire explicitement de quand date cette source, sans être
// confondus avec la fraîcheur de l'autre relevé. Chaque entrypoint branche
// ce cas d'utilisation sur sa seule source et son seul fichier, donc un
// échec prix ne peut ni écraser ni bloquer le relevé allergènes, et
// inversement.
export async function releverEtPersister({ relever, persister }) {
  const releve = await relever();
  await persister(releve);
  return releve;
}
