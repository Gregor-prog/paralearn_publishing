/** The 2026 customer feedback form: its questions, rules and email. Shared by the page and /api/feedback. */

export const SERVICES = [
  "Academic project or research support",
  "Editing, proofreading or formatting",
  "Data analysis or statistical consulting",
  "DOI, ISBN or ISSN support",
  "Journal setup, website or management",
  "Publication production or indexing support",
  "Other service",
] as const;
export const OTHER_SERVICE = "Other service";
export const RESPONDENTS = ["Myself", "A journal or editorial team", "An institution or organisation"] as const;
export const STATUSES = ["Completed", "Ongoing", "Ended before completion"] as const;

export const ASPECTS = [
  { key: "overall", label: "Overall experience" },
  { key: "quality", label: "Quality of the work received" },
  { key: "timeliness", label: "Timeliness of delivery" },
  { key: "communication", label: "Communication from our team" },
  { key: "fees", label: "Clarity of fees" },
  { key: "value", label: "Value for money" },
  { key: "concerns", label: "How we handled any concerns" },
] as const;
export type AspectKey = (typeof ASPECTS)[number]["key"];

export const RATINGS = [
  { value: "1", label: "Very dissatisfied" },
  { value: "2", label: "Dissatisfied" },
  { value: "3", label: "Neutral" },
  { value: "4", label: "Satisfied" },
  { value: "5", label: "Very satisfied" },
  { value: "N/A", label: "I can't rate this" },
] as const;
export const LIKELIHOOD = Array.from({ length: 11 }, (_, i) => String(i));

export const TEXT_MAX = 3000;
export const SHORT_MAX = 200;

export interface Feedback {
  service: string;
  otherService: string;
  respondent: string;
  status: string;
  ratings: Partial<Record<AspectKey, string>>;
  recommend: string;
  workedWell: string;
  improve: string;
  contactMe: boolean;
  contact: string;
  review: string;
  mayPublish: boolean;
}

export const EMPTY_FEEDBACK: Feedback = {
  service: "",
  otherService: "",
  respondent: "",
  status: "",
  ratings: {},
  recommend: "",
  workedWell: "",
  improve: "",
  contactMe: false,
  contact: "",
  review: "",
  mayPublish: false,
};

export type FeedbackErrors = Partial<Record<"service" | "overall" | "contact", string>>;

const EMAIL = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;
const isPhone = (s: string) => /^\+?[\d\s().-]+$/.test(s) && s.replace(/\D/g, "").length >= 7;

/** Only the service and the overall rating are needed. Contact details matter only when a reply is asked for. */
export function checkFeedback(f: Feedback): FeedbackErrors {
  const e: FeedbackErrors = {};
  if (!f.service) e.service = "Choose the service you're reviewing.";
  if (!f.ratings.overall) e.overall = "Rate your overall experience, or choose N/A.";
  const contact = f.contact.trim();
  if (contact ? !EMAIL.test(contact) && !isPhone(contact) : f.contactMe)
    e.contact = contact ? "Check the email address or phone number." : "Add an email address or phone number so we can reach you.";
  return e;
}

/** Turns whatever was posted into a Feedback, dropping anything that isn't an answer the form offers. */
export function readFeedback(raw: unknown): Feedback {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const line = (v: unknown) => text(v, SHORT_MAX).replace(/\s+/g, " ");
  const oneOf = (v: unknown, list: readonly string[]) => (typeof v === "string" && list.includes(v) ? v : "");
  const given = (o.ratings && typeof o.ratings === "object" ? o.ratings : {}) as Record<string, unknown>;
  const service = oneOf(o.service, SERVICES);
  const review = text(o.review, TEXT_MAX);
  return {
    service,
    otherService: service === OTHER_SERVICE ? line(o.otherService) : "",
    respondent: oneOf(o.respondent, RESPONDENTS),
    status: oneOf(o.status, STATUSES),
    ratings: Object.fromEntries(ASPECTS.map((a) => [a.key, oneOf(given[a.key], RATINGS.map((r) => r.value))]).filter(([, v]) => v)),
    recommend: oneOf(o.recommend, LIKELIHOOD),
    workedWell: text(o.workedWell, TEXT_MAX),
    improve: text(o.improve, TEXT_MAX),
    contactMe: o.contactMe === true,
    contact: line(o.contact),
    review,
    mayPublish: o.mayPublish === true && review !== "",
  };
}

export const replyAddress = (f: Feedback) => (EMAIL.test(f.contact) ? f.contact : null);

/** The email the team receives: every question, answered or not. */
export function feedbackEmail(f: Feedback, reference: string, receivedAt: Date) {
  const none = "(no answer)";
  const service = f.otherService ? `${f.service}: ${f.otherService}` : f.service;
  const rating = (v?: string) => {
    const r = RATINGS.find((x) => x.value === v);
    return !r ? none : r.value === "N/A" ? "N/A" : `${r.value} of 5, ${r.label.toLowerCase()}`;
  };
  const when = new Intl.DateTimeFormat("en-NG", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Lagos" }).format(receivedAt);
  return {
    subject: `Customer feedback 2026: ${f.service}, overall ${f.ratings.overall}${f.contactMe ? " (wants a reply)" : ""} [${reference}]`,
    text: [
      `Reference: ${reference}`,
      `Received: ${when} (Lagos time)`,
      "",
      "ABOUT THEIR EXPERIENCE",
      `Service: ${service}`,
      `Responding for: ${f.respondent || none}`,
      `Status of the service: ${f.status || none}`,
      "",
      "RATINGS",
      ...ASPECTS.map((a) => `${a.label}: ${rating(f.ratings[a.key])}`),
      "",
      `How likely to recommend us (0 to 10): ${f.recommend || none}`,
      "",
      "WHAT WORKED WELL",
      f.workedWell || none,
      "",
      "THE ONE THING TO IMPROVE IN 2027",
      f.improve || none,
      "",
      "FOLLOW-UP",
      `Wants us to contact them: ${f.contactMe ? "Yes" : "No"}`,
      `Email or phone: ${f.contact || "(not given)"}`,
      "",
      "PUBLIC REVIEW",
      f.review || "(none)",
      ...(f.review
        ? ["", f.mayPublish ? "PERMISSION: may be published without their name or organisation." : "NO PERMISSION: do not publish this review."]
        : []),
    ].join("\n"),
  };
}
