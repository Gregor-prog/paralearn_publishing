/** The 2026 customer feedback form: its questions, rules and email. */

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

export const replyAddress = (f: Feedback) => (EMAIL.test(f.contact.trim()) ? f.contact.trim() : null);

/**
 * The message the team receives: every question, answered or not. Each answer starts with a dash, so it
 * stays readable if the email template runs the lines together.
 */
export function feedbackMessage(f: Feedback, reference: string) {
  const none = "(no answer)";
  const other = f.service === OTHER_SERVICE && f.otherService.trim();
  const review = f.review.trim();
  const rating = (v?: string) => {
    const r = RATINGS.find((x) => x.value === v);
    return !r ? none : r.value === "N/A" ? "N/A" : `${r.value} of 5, ${r.label.toLowerCase()}`;
  };
  return [
    `2026 CUSTOMER FEEDBACK, reference ${reference}`,
    "",
    "ABOUT THEIR EXPERIENCE",
    `- Service: ${other ? `${f.service} (${other})` : f.service}`,
    `- Responding for: ${f.respondent || none}`,
    `- Status of the service: ${f.status || none}`,
    "",
    "RATINGS",
    ...ASPECTS.map((a) => `- ${a.label}: ${rating(f.ratings[a.key])}`),
    `- How likely to recommend us (0 to 10): ${f.recommend || none}`,
    "",
    "COMMENTS",
    `- What worked well: ${f.workedWell.trim() || none}`,
    `- The one thing to improve in 2027: ${f.improve.trim() || none}`,
    "",
    "FOLLOW-UP",
    `- Wants us to contact them: ${f.contactMe ? "Yes" : "No"}`,
    `- Email or phone: ${f.contact.trim() || "(not given)"}`,
    "",
    "PUBLIC REVIEW",
    `- Review: ${review || "(none)"}`,
    ...(review ? [f.mayPublish ? "- PERMISSION: may be published without their name or organisation." : "- NO PERMISSION: do not publish this review."] : []),
  ].join("\n");
}
