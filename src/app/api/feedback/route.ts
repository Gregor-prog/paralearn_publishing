// Customer feedback: checks a response and emails it to the team inbox. Nothing is stored on the site,
// so we only say "received" once Brevo has accepted the email. Env var: BREVO_API_KEY.
import { checkFeedback, feedbackEmail, readFeedback, replyAddress } from "@/lib/feedback";
import { brevo, brevoKey, TEAM_SENDER } from "@/lib/server/brevo";
import { CONTACT_EMAIL } from "@/lib/site";

const MAX_BODY = 60_000;
const fail = (status: number, error: string) => Response.json({ error }, { status });
const TRY_AGAIN = `We couldn't send your feedback just now. Your answers are still here, so please try again, or email ${CONTACT_EMAIL}.`;

export async function POST(req: Request) {
  // Other websites can't post to this form.
  const origin = req.headers.get("origin");
  if (origin && origin.replace(/^https?:\/\//, "") !== req.headers.get("host")) return fail(403, "Please send your feedback from our website.");

  const raw = await req.text();
  if (raw.length > MAX_BODY) return fail(413, "That's too long to send. Please shorten your comments.");
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) ?? {};
  } catch {
    return fail(400, "We couldn't read that. Please try again.");
  }

  // The page makes the reference, so a repeat after a lost reply can be recognised in the inbox.
  const reference = typeof body.reference === "string" && /^FB-[A-Z0-9]{8}$/.test(body.reference) ? body.reference : null;
  if (!reference) return fail(400, "We couldn't read that. Please reload the page and try again.");
  // A field people can't see. Only bots fill it in; let them think it worked.
  if (body.website) return Response.json({ ok: true });

  const feedback = readFeedback(body);
  const problem = Object.values(checkFeedback(feedback))[0];
  if (problem) return fail(400, problem);

  const apiKey = brevoKey();
  if (!apiKey) {
    console.error("Feedback: BREVO_API_KEY is not set");
    return fail(503, TRY_AGAIN);
  }

  const { subject, text } = feedbackEmail(feedback, reference, new Date());
  const replyTo = replyAddress(feedback);
  try {
    const sent = await brevo("smtp/email", apiKey, {
      sender: { ...TEAM_SENDER, name: "Website feedback" },
      to: [{ email: CONTACT_EMAIL, name: "Parakletus Publishing" }],
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
      subject,
      textContent: text,
      tags: ["customer-feedback-2026"],
    });
    if (!sent.ok) {
      console.error("Feedback email refused", reference, sent.status, await sent.text().catch(() => ""));
      return fail(502, TRY_AGAIN);
    }
  } catch (err) {
    console.error("Feedback email failed", reference, err);
    return fail(502, TRY_AGAIN);
  }
  return Response.json({ ok: true });
}
