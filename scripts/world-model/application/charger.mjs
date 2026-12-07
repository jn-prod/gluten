// Cas d'utilisation : charger les données du world model depuis un port de lecture JSON.
export function chargerWorldModel({ lireJson }) {
  return {
    assertions: lireJson("data/world-model/assertions.json"),
    sources: lireJson("data/world-model/sources.json"),
    schemas: {
      assertion: lireJson("schemas/assertion.schema.json"),
      source: lireJson("schemas/source.schema.json"),
    },
  };
}
