const DELAI_MS = 20_000;
export async function verifierUrl(url) {
  const reponse = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(DELAI_MS),
    headers: { "user-agent": "gluten-world-model-link-check (+https://github.com/jn-prod/gluten)" },
  });
  return { ok: reponse.ok, detail: `HTTP ${reponse.status}` };
}
