// Péremption des assertions : chaque assertion doit être revérifiée contre sa source
// avant verifie_le + délai (data/world-model/fraicheur.json). Le délai par statut prime.

const JOUR = 24 * 60 * 60 * 1000;

export function delai(assertion, politique) {
  const jours = politique.par_statut?.[assertion.statut] ?? politique.par_type?.[assertion.type];
  if (!Number.isInteger(jours) || jours <= 0) throw new Error(`Aucun délai de fraîcheur pour ${assertion.id}`);
  return jours;
}

export function revoirAvant(assertion, politique) {
  const verifie = Date.parse(`${assertion.verifie_le}T00:00:00Z`);
  return new Date(verifie + delai(assertion, politique) * JOUR).toISOString().slice(0, 10);
}

// Assertions dont la date de revue est dépassée au jour donné (AAAA-MM-JJ).
export function perimees(assertions, politique, jour) {
  return assertions
    .map((assertion) => ({ id: assertion.id, verifie_le: assertion.verifie_le, revoir_avant: revoirAvant(assertion, politique) }))
    .filter(({ revoir_avant }) => revoir_avant < jour)
    .sort((a, b) => a.revoir_avant.localeCompare(b.revoir_avant));
}
