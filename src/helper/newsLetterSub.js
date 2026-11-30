// Client side of the newsletter signup. The Brevo API key lives only in the
// serverless function at /api/subscribe, never in the browser bundle.
export async function subscribeToNewsletter(email) {
  let response;
  try {
    response = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
  } catch {
    throw new Error("You seem to be offline. Check your connection and try again.");
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "We couldn't add you just now. Please try again in a minute.");
  }
  return response;
}
