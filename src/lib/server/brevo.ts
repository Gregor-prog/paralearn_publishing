/** Brevo (email and contacts). Server only, so the API key never reaches the browser. */
export const TEAM_SENDER = { email: "parakletuspublishing@gmail.com", name: "Parakletus Publishing" };

/** BREVO_API_KEY; the old VITE_* name still works until the Vercel setting is renamed. */
export const brevoKey = () => process.env.BREVO_API_KEY || process.env.VITE_BREVO_API_KEY;

export function brevo(path: string, apiKey: string, body: unknown) {
  return fetch(`https://api.brevo.com/v3/${path}`, {
    method: "POST",
    headers: { accept: "application/json", "api-key": apiKey, "content-type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
}
