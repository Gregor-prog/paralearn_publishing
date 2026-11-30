/* global process */
// Vercel serverless function: adds a newsletter subscriber to Brevo and sends
// the welcome email. Runs server-side, so the Brevo API key stays private.
//
// Env vars (set in Vercel). The VITE_* names are accepted as a fallback so the
// existing project settings keep working, but they should be renamed and the
// key rotated, since earlier builds shipped it to the browser.
//   BREVO_API_KEY   (or VITE_BREVO_API_KEY)
//   BREVO_LIST_ID   (or VITE_BREVO_LIST_ID)

const WELCOME_HTML = `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>Welcome to Parakletus Publishing</title></head>
<body style="margin:0;padding:0;background:#f7f5fb;font-family:Georgia,'Times New Roman',serif;color:#1d1726;">
  <div style="max-width:600px;margin:40px auto;background:#fdfcff;border:1px solid #e6e0ee;border-radius:6px;overflow:hidden;">
    <div style="background:#2a0d5c;color:#f5f1fb;padding:28px 32px;">
      <p style="margin:0;font-family:Arial,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#ad8ed6;">Notes from the press</p>
      <h1 style="margin:10px 0 0;font-size:26px;font-weight:600;line-height:1.2;">Your journey as a writer just got better.</h1>
    </div>
    <div style="padding:28px 32px;font-size:16px;line-height:1.65;">
      <p>Welcome to <strong>Parakletus Publishing</strong>, and thank you for subscribing.</p>
      <p>A few times a year you'll hear from us with:</p>
      <ul style="padding-left:20px;">
        <li style="margin-bottom:8px;"><strong>Practical advice</strong> on writing, editing and publishing</li>
        <li style="margin-bottom:8px;"><strong>Resources</strong> to help you grow as an author</li>
        <li style="margin-bottom:8px;"><strong>Workshop dates</strong>, new services and tools</li>
        <li style="margin-bottom:8px;"><strong>Encouragement</strong> to keep you writing</li>
      </ul>
      <p>Whether you're brainstorming a first draft or preparing to launch, you're in the right place. If you ever have a question, just reply to this email.</p>
      <p style="margin-bottom:0;">Warm regards,<br><strong>The Parakletus Publishing team</strong></p>
    </div>
    <div style="padding:18px 32px;border-top:1px solid #e6e0ee;font-family:Arial,sans-serif;font-size:12px;color:#6e6880;">
      You're receiving this because you subscribed at parakletuspublishing.com.ng.
    </div>
  </div>
</body>
</html>`;

async function brevo(path, apiKey, body) {
  return fetch(`https://api.brevo.com/v3/${path}`, {
    method: "POST",
    headers: { accept: "application/json", "api-key": apiKey, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.BREVO_API_KEY || process.env.VITE_BREVO_API_KEY;
  const listId = parseInt(process.env.BREVO_LIST_ID || process.env.VITE_BREVO_LIST_ID, 10);
  if (!apiKey || !listId) {
    return res.status(500).json({ error: "Newsletter signup isn't configured yet. Please email us instead." });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const email = String(body.email || "").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254) {
    return res.status(400).json({ error: "That email address doesn't look right." });
  }

  try {
    const contact = await brevo("contacts", apiKey, { email, listIds: [listId], updateEnabled: true });
    if (!contact.ok) {
      const data = await contact.json().catch(() => ({}));
      console.error("Brevo contact error", contact.status, data);
      return res.status(502).json({ error: "We couldn't add you just now. Please try again in a minute." });
    }

    const welcome = await brevo("smtp/email", apiKey, {
      sender: { email: "parakletuspublishing@gmail.com", name: "Parakletus Publishing" },
      to: [{ email }],
      subject: "Welcome to Notes from the Press",
      htmlContent: WELCOME_HTML,
      textContent:
        "Welcome to Parakletus Publishing, and thank you for subscribing. A few times a year you'll hear from us with practical writing and publishing advice, resources, workshop dates and encouragement. Reply to this email any time.",
    });
    if (!welcome.ok) {
      // The subscription itself succeeded; don't fail the request over the welcome email.
      console.error("Brevo welcome email error", welcome.status, await welcome.text().catch(() => ""));
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Subscribe failed", err);
    return res.status(502).json({ error: "We couldn't add you just now. Please try again in a minute." });
  }
}
