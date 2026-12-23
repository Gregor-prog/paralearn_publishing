import type { Policy, PolicyKey } from "@/lib/api/types";

/**
 * Placeholder policy text. Every page built from this is marked "Draft — pending legal review".
 * Replace with the approved text (served by GET /policies/:key) before launch.
 */
export const POLICY_KEYS: PolicyKey[] = ["terms", "privacy", "refund", "integrity", "ai-use", "cookies"];

export const PLACEHOLDER_VERSION = "0.1-draft";

const intro = (what: string) =>
  `This is placeholder text for the ${what}. It describes the intended approach so the platform can be built and tested. It is not the final policy and has not been reviewed by a lawyer.`;

export const PLACEHOLDER_POLICIES: Record<PolicyKey, Policy> = {
  terms: {
    key: "terms",
    title: "Platform terms of use",
    version: PLACEHOLDER_VERSION,
    publishedAt: "2026-12-10T00:00:00.000Z",
    content: `${intro("platform terms of use")}

## Who we are
Parakletus Publishing is a publishing and research services company based in Port Harcourt, Nigeria.

## Your account
You are responsible for keeping your sign-in details private and for activity on your account. Institution administrators are responsible for the members they invite.

## Requests, quotations and agreements
Submitting a request does not create a contract. Work begins only after you accept a quotation, sign the project agreement and pay the first invoice. The signed agreement sets out the scope, deliverables, schedule and payment plan for that project.

## Payments
Prices are in Nigerian naira. Card and bank payments are processed by Paystack. An invoice is marked paid only after we verify the payment with Paystack.

## Your content
You keep ownership of the material you upload. You give us permission to use it only to deliver the services you request.

## Changes
We will tell you about material changes to these terms before they take effect.`,
  },
  privacy: {
    key: "privacy",
    title: "Privacy notice",
    version: PLACEHOLDER_VERSION,
    publishedAt: "2026-12-10T00:00:00.000Z",
    content: `${intro("privacy notice")}

## What we collect
Your name, email address, phone number, country, organisation, the details you give us about your project, the documents you upload, messages you send us and records of payments.

## Why we collect it
To create your account, scope and deliver the services you request, invoice you, keep records we are required to keep, and keep the platform secure.

## Who we share it with
Staff working on your project, and service providers that help us run the platform (hosting, email delivery, and Paystack for payments). We do not sell personal data.

## Marketing
We only send marketing emails if you opt in, and you can unsubscribe at any time. Opting out does not affect your projects.

## Your rights
Under the Nigeria Data Protection Act 2023 you can ask to access, correct or delete your personal data, or object to how we use it. Contact us at the email address on our contact page.

## Retention
We keep project records for as long as needed to deliver the service and meet legal and accounting requirements.`,
  },
  refund: {
    key: "refund",
    title: "Refund and cancellation policy",
    version: PLACEHOLDER_VERSION,
    publishedAt: "2026-12-10T00:00:00.000Z",
    content: `${intro("refund and cancellation policy")}

## Before work starts
If you cancel after paying but before work begins, we intend to refund the amount paid less any non-refundable costs stated in your quotation.

## After work starts
Payments for milestones already delivered are not refundable. For work in progress, any refund is assessed against the milestones completed.

## Third-party fees
Fees paid to third parties on your behalf (for example identifier registration or printing) may not be recoverable once incurred.

## How to ask
Message us from the project page in your portal. We will reply with a decision and, where a refund applies, the expected timeline.`,
  },
  integrity: {
    key: "integrity",
    title: "Academic integrity policy",
    version: PLACEHOLDER_VERSION,
    publishedAt: "2026-12-10T00:00:00.000Z",
    content: `${intro("academic integrity policy")}

## What we do
We advise, review, edit, analyse data you provide, train, and publish work you have written.

## What we do not do
We do not write theses, dissertations, assignments or examinations for submission as your own work, fabricate or falsify data, or help anyone misrepresent authorship.

## Your responsibility
You confirm that work you submit for assessment follows your institution's rules, and that you have the right to share any data or documents you upload.

## When we decline
We may decline or stop a project that we believe breaches this policy.`,
  },
  "ai-use": {
    key: "ai-use",
    title: "AI use policy",
    version: PLACEHOLDER_VERSION,
    publishedAt: "2026-12-10T00:00:00.000Z",
    content: `${intro("AI use policy")}

## How we use AI tools
We may use AI-assisted tools for repetitive tasks such as formatting checks, reference checks and first-pass language suggestions. A person on our team reviews every output before it reaches you.

## What AI does not do
AI tools do not write your manuscript, thesis or research for you, and we do not present AI output as human expert judgement.

## Your documents
We do not use your documents to train AI models. We only use tools that meet our confidentiality requirements.`,
  },
  cookies: {
    key: "cookies",
    title: "Cookie notice",
    version: PLACEHOLDER_VERSION,
    publishedAt: "2026-12-10T00:00:00.000Z",
    content: `${intro("cookie notice")}

## Essential cookies
When you sign in we set two cookies that keep you signed in securely. They cannot be read by scripts on the page and are not used for advertising.

## Preferences
We may store small pieces of information in your browser, such as a draft request you have not submitted yet, so you don't lose your answers.

## Analytics
If we add analytics, this notice will list the provider and what is collected before it is switched on.`,
  },
};
