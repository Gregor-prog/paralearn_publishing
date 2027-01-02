import { sendContactEmail } from "./emailjs";
import { SITE_URL } from "./site";

/**
 * Emails to the team about new accounts and requests, sent from the visitor's browser through EmailJS
 * until the API has its own email provider. Then the API should send these and this file can go.
 *
 * They are a prompt to look at the staff desk, not a record: a blocked script or a used-up EmailJS
 * allowance loses one silently. EmailJS is a third party, so the project itself (title, answers,
 * files) stays out of them.
 */
function tellTeam(subject: string, replyTo: string, lines: string[]) {
  if (!process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY) return;
  // The visitor's own task has already succeeded: never make them wait for this, or see it fail.
  void Promise.resolve()
    .then(() => sendContactEmail(subject, replyTo, lines.join("\n")))
    .catch(() => undefined);
}

export function tellTeamAboutSignUp(a: { name: string; email: string; country?: string; organisation?: string }) {
  tellTeam(`New sign-up: ${a.name}`, a.email, [
    "NEW ACCOUNT ON THE WEBSITE",
    `- Name: ${a.name}`,
    `- Email: ${a.email} (not confirmed yet)`,
    `- Account: ${a.organisation ? `Institution, ${a.organisation}` : "Individual"}`,
    `- Country: ${a.country || "(not given)"}`,
    `- See clients: ${SITE_URL}/staff/clients`,
  ]);
}

export function tellTeamAboutRequest(r: { id: string; reference: string; service: string; name: string; email: string }) {
  tellTeam(`New request ${r.reference}`, r.email, [
    "NEW REQUEST ON THE WEBSITE",
    `- Reference: ${r.reference}`,
    `- Service: ${r.service}`,
    `- From: ${r.name} (${r.email})`,
    `- Open it: ${SITE_URL}/staff/requests/${r.id}`,
  ]);
}
