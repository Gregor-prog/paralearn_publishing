/**
 * Demo data for mock mode. Everything here is fictional and follows docs/api-contract.md.
 * Dates are relative to the moment the demo database is first created in this browser.
 */
import { CATALOGUE } from "@/data/catalogue";
import { DEMO_ADMIN_EMAIL, DEMO_CLIENT_EMAIL, DEMO_PASSWORD, DEMO_QA_EMAIL, DEMO_STAFF_EMAIL } from "./demo";
import type {
  Agreement,
  Attachment,
  Invoice,
  Journal,
  Message,
  Milestone,
  Quotation,
  RequestDetail,
  RequestStatus,
  StatusHistoryEntry,
  User,
  PaymentException,
  ReconciliationRun,
  Refund,
} from "../types";

export { DEMO_CLIENT_EMAIL, DEMO_PASSWORD, DEMO_STAFF_EMAIL };

export interface MockDb {
  version: number;
  users: User[];
  passwords: Record<string, string>; // userId -> password
  requests: RequestDetail[];
  agreementContent: Record<string, string>; // agreementId -> text
  attachmentOwners: Record<string, string>; // attachmentId -> requestId
  journals: (Journal & { ownerId: string })[];
  payments: Record<string, string>; // paystack reference -> invoiceId
  refunds: Refund[];
  reconciliationRuns: ReconciliationRun[]; // newest first
  paymentExceptions: PaymentException[];
  /** Unused recovery codes by user (demo two-factor sign-in). */
  recoveryCodes: Record<string, string[]>;
  tokens: Record<string, { userId: string; kind: "verify" | "reset" }>;
  counters: { client: number; request: number; staff: number };
  /** Staff account state (the User type has no status). */
  staffMeta: Record<string, { status: "active" | "suspended"; lastLoginAt: string | null }>;
}

export const MOCK_DB_VERSION = 10;


const DAY = 86_400_000;
const at = (days: number, hours = 10) => {
  const d = new Date(Date.now() + days * DAY);
  d.setUTCHours(hours - 1, 0, 0, 0); // hh:00 in Lagos (UTC+1)
  return d.toISOString();
};

let seq = 0;
export function mockId(prefix = "c"): string {
  seq += 1;
  return `${prefix}${Date.now().toString(36)}${seq.toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** Deterministic 64-hex "SHA-256" lookalike for the demo (the real server hashes the agreement text). */
export function fakeHash(text: string): string {
  let h1 = 0x811c9dc5;
  let out = "";
  for (let round = 0; round < 8; round++) {
    for (let i = 0; i < text.length; i++) {
      h1 ^= text.charCodeAt(i) + round;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
    }
    out += h1.toString(16).padStart(8, "0");
  }
  return out;
}

function svc(slug: string) {
  const s = CATALOGUE.find((x) => x.slug === slug);
  if (!s) throw new Error(`Unknown service ${slug}`);
  return { slug: s.slug, name: s.name, division: s.division };
}

export function agreementText(req: Pick<RequestDetail, "reference" | "title" | "client">, q: Quotation, agreementRef: string): string {
  const lines = q.items.map((i) => `  - ${i.description}: NGN ${(i.amountKobo / 100).toLocaleString("en-GB")}`).join("\n");
  const plan = q.paymentPlan.map((p) => `  - ${p.label}: ${p.percent}%`).join("\n");
  return `PROJECT SERVICE AGREEMENT ${agreementRef}

Between Parakletus Publishing, Port Harcourt, Nigeria ("the Company")
and ${req.client.name} ("the Client").

Project: ${req.title} (${req.reference})
Quotation: version ${q.version}

1. Scope. The Company will provide the services and deliverables described in the quotation:
${lines}

2. Fees. The total fee is NGN ${(q.totalKobo / 100).toLocaleString("en-GB")}, payable in instalments:
${plan}
Work begins once the first instalment is paid and verified.

3. Client responsibilities. The Client will supply accurate information and documents they have the right to share, and will respond to queries within a reasonable time.

4. Academic integrity. The Company does not produce work for submission as the Client's own assessed work. The Client confirms that use of the deliverables complies with their institution's rules.

5. Confidentiality. Each party will keep the other's confidential information private, except as needed to deliver the services.

6. Revisions and acceptance. Deliverables are reviewed by the Client, who may request revisions within the agreed scope.

7. Cancellation and refunds are governed by the Refund and Cancellation Policy in force on the date of signature.

[DEMO TEXT. This agreement was generated in mock mode and has no legal effect.]`;
}

export function createSeed(): MockDb {
  const client: User = {
    id: "usr_client_demo",
    reference: "PP-CL-000128",
    email: DEMO_CLIENT_EMAIL,
    firstName: "Amaka",
    lastName: "Obi",
    phone: "+234 803 000 0000",
    country: "Nigeria",
    emailVerified: true,
    mfa: { enabled: false, required: false },
    roles: ["client"],
    organisation: null,
    createdAt: at(-60),
  };
  const client2: User = {
    id: "usr_client_inst",
    reference: "PP-CL-000131",
    email: "library@demo.parakletus.test",
    firstName: "Ngozi",
    lastName: "Eze",
    phone: null,
    country: "Nigeria",
    emailVerified: true,
    mfa: { enabled: false, required: false },
    roles: ["institution_admin"],
    organisation: { id: "org_demo_lib", name: "Demo Polytechnic Library", role: "admin" },
    createdAt: at(-40),
  };
  const staff: User = {
    id: "usr_staff_demo",
    reference: "PP-ST-000007",
    email: DEMO_STAFF_EMAIL,
    firstName: "Chidi",
    lastName: "Okafor",
    phone: null,
    country: "Nigeria",
    emailVerified: true,
    mfa: { enabled: false, required: false },
    roles: ["consultant", "operations_manager", "finance_officer"],
    organisation: null,
    createdAt: at(-200),
  };
  const staffUser = (id: string, reference: string, email: string, firstName: string, lastName: string, roles: User["roles"], days: number): User => ({
    id,
    reference,
    email,
    firstName,
    lastName,
    phone: null,
    country: "Nigeria",
    emailVerified: true,
    mfa: { enabled: false, required: false },
    roles,
    organisation: null,
    createdAt: at(days),
  });
  const qa = staffUser("usr_qa_demo", "PP-ST-000009", DEMO_QA_EMAIL, "Funmi", "Adeyemi", ["qa_reviewer"], -150);
  const consultant = staffUser("usr_consultant_demo", "PP-ST-000011", "consultant@demo.parakletus.test", "Tunde", "Bello", ["consultant"], -90);
  const admin = staffUser("usr_admin_demo", "PP-ST-000001", DEMO_ADMIN_EMAIL, "Ada", "Nwosu", ["system_admin", "executive"], -300);

  const amaka = { id: client.id, name: "Amaka Obi", email: client.email };
  const ngozi = { id: client2.id, name: "Ngozi Eze", email: client2.email };
  const staffName = "Chidi Okafor";

  const hist = (...entries: [RequestStatus, number, string | null, string?][]): StatusHistoryEntry[] =>
    entries.map(([status, day, note, by]) => ({ status, at: at(day), note, by: by ?? staffName }));

  const msg = (body: string, day: number, staffMsg: boolean, hour = 10): Message => ({
    id: mockId("msg"),
    body,
    author: staffMsg ? { id: staff.id, name: staffName, staff: true } : { id: client.id, name: "Amaka Obi", staff: false },
    createdAt: at(day, hour),
  });

  const file = (fileName: string, sizeBytes: number, contentType: string, day: number, kind: Attachment["kind"] = "brief", by = "Amaka Obi"): Attachment => ({
    id: mockId("att"),
    fileName,
    sizeBytes,
    contentType,
    scanStatus: "clean",
    uploadedBy: by,
    createdAt: at(day),
    kind,
  });

  const quote = (version: number, items: [string, number][], plan: [string, number][], day: number, status: Quotation["status"], notes: string | null = null): Quotation => {
    const qi = items.map(([description, naira]) => ({ description, amountKobo: naira * 100 }));
    return {
      id: mockId("quo"),
      version,
      status,
      items: qi,
      totalKobo: qi.reduce((s, i) => s + i.amountKobo, 0),
      currency: "NGN",
      paymentPlan: plan.map(([label, percent]) => ({ label, percent })),
      validUntil: at(day + 14),
      notes,
      createdAt: at(day),
    };
  };

  const ms = (title: string, weight: number, due: number | null, status: Milestone["status"]): Milestone => ({
    id: mockId("ms"),
    title,
    weight,
    dueDate: due === null ? null : at(due, 17),
    status,
  });

  const inv = (ref: string, label: string, naira: number, paidNaira: number, status: Invoice["status"], issued: number, due: number | null): Invoice => ({
    id: mockId("inv"),
    reference: ref,
    status,
    label,
    amountKobo: naira * 100,
    paidKobo: paidNaira * 100,
    refundedKobo: 0,
    currency: "NGN",
    dueDate: due === null ? null : at(due, 17),
    issuedAt: at(issued),
  });

  const agreementContent: Record<string, string> = {};
  const makeAgreement = (req: RequestDetail, q: Quotation, signed: { day: number; name: string } | null): Agreement => {
    const ref = req.reference.replace("PP-", "PP-SLA-");
    const content = agreementText(req, q, ref);
    const a: Agreement = {
      id: mockId("agr"),
      reference: ref,
      status: signed ? "signed" : "pending_signature",
      title: `Project service agreement: ${req.title}`,
      version: "SLA-2026.1",
      contentHash: fakeHash(content),
      signedAt: signed ? at(signed.day) : null,
      signedName: signed ? signed.name : null,
      downloadUrl: null,
    };
    agreementContent[a.id] = content;
    return a;
  };

  const progress = (milestones: Milestone[]) => {
    if (!milestones.length) return null;
    const done = milestones.filter((m) => m.status === "done");
    return {
      completedMilestones: done.length,
      totalMilestones: milestones.length,
      percent: done.reduce((s, m) => s + m.weight, 0),
    };
  };

  const base = (
    n: number,
    title: string,
    service: string,
    status: RequestStatus,
    created: number,
    who = amaka,
    deadline: number | null = null,
  ): RequestDetail => ({
    id: `req_${n}`,
    reference: `PP-2026-000${n}`,
    title,
    service: svc(service),
    status,
    deadline: deadline === null ? null : at(deadline, 17),
    createdAt: at(created),
    updatedAt: at(created),
    client: who,
    progress: null,
    version: 1,
    contentErasedAt: null,
    answers: {},
    statusHistory: [],
    attachments: [],
    quotations: [],
    agreement: null,
    invoices: [],
    milestones: [],
    messages: [],
  });

  // 1. In progress, deposit paid, second instalment due.
  const r1 = base(341, "Statistical analysis for MSc thesis on maternal health outcomes", "quantitative-analysis", "in_progress", -34, amaka, 30);
  r1.answers = {
    academicLevel: "masters",
    discipline: "Public Health",
    topic: "Antenatal care use and facility delivery among women in Rivers State",
    objectives: "1. Describe utilisation of antenatal care among respondents.\n2. Test association between education level and facility delivery.\n3. Identify predictors of facility delivery using logistic regression.",
    tests: ["descriptive", "chi_square", "regression"],
    datasetFormat: "sav",
    sampleSize: 412,
    software: "spss",
    dataAuthorisation: true,
  };
  r1.statusHistory = hist(
    ["submitted", -34, null, "Amaka Obi"],
    ["under_review", -33, "Assigned to Chidi Okafor."],
    ["quotation_available", -31, null],
    ["awaiting_agreement", -30, null, "Amaka Obi"],
    ["awaiting_payment", -30, null, "Amaka Obi"],
    ["confirmed", -29, "Deposit received via Paystack.", "System"],
    ["in_progress", -28, "Data cleaning started."],
  );
  const q1 = quote(1, [["Data cleaning and coding (412 responses)", 45000], ["Descriptive and inferential analysis in SPSS", 90000], ["Interpretation write-up (Chapter 4 support)", 45000]], [["Deposit", 50], ["After analysis", 30], ["On completion", 20]], -31, "accepted");
  r1.quotations = [q1];
  r1.agreement = makeAgreement(r1, q1, { day: -30, name: "Amaka Chinwe Obi" });
  r1.invoices = [
    inv("PP-INV-2026-000341", "Deposit (50%)", 90000, 90000, "paid", -30, -23),
    inv("PP-INV-2026-000341-2", "After analysis (30%)", 54000, 0, "issued", -2, 5),
  ];
  r1.milestones = [
    ms("Data cleaning and codebook", 20, -20, "done"),
    ms("Descriptive statistics and tables", 40, -8, "done"),
    ms("Inferential analysis and models", 25, 6, "in_progress"),
    ms("Interpretation write-up", 15, 16, "pending"),
  ];
  r1.progress = progress(r1.milestones);
  r1.attachments = [
    file("maternal-health-survey-data.sav", 1_842_112, "application/octet-stream", -34),
    file("questionnaire-final.pdf", 312_448, "application/pdf", -34),
    file("descriptive-tables-v1.docx", 88_064, "application/vnd.openxmlformats-officedocument.wordprocessingml.document", -9, "deliverable", staffName),
  ];
  r1.messages = [
    msg("Thanks for the dataset. Two variables (Q14 and Q22) have values outside the codebook range. Were 9s used for 'no response'?", -27, true),
    msg("Yes, 9 means no response for both. Sorry, I should have said.", -27, false, 15),
    msg("Perfect, recoded as missing. Descriptive tables are uploaded for you to look at.", -9, true),
  ];
  r1.updatedAt = at(-2);

  // 2. Quotation waiting for the client.
  const r2 = base(352, "Publishing my book: Social Work Practice in Nigeria", "book-publishing", "quotation_available", -6, amaka, 120);
  r2.answers = {
    manuscriptTitle: "Social Work Practice in Nigeria",
    authors: "Amaka Obi",
    bookType: "academic",
    wordCount: 68000,
    manuscriptStatus: "nearly",
    servicesNeeded: ["editing", "typesetting", "cover", "isbn", "print"],
    printRun: 300,
    notes: "I'd like copies ready before the department's book launch in April.",
  };
  r2.statusHistory = hist(["submitted", -6, null, "Amaka Obi"], ["under_review", -5, null], ["quotation_available", -1, "Quotation v1 sent."]);
  r2.quotations = [
    quote(1, [["Structural and copy edit (68,000 words)", 340000], ["Cover design: front, spine, back", 120000], ["Typesetting and interior layout", 150000], ["ISBN guidance and EAN-13 barcode", 25000], ["Printing: 300 paperback copies, proof copy first", 900000]], [["Deposit", 50], ["After design approval", 30], ["Before print run", 20]], -1, "sent", "Printing price assumes A5, 280 pages, black interior and a full-colour cover. We'll confirm after typesetting."),
  ];
  r2.attachments = [file("social-work-practice-full-draft.docx", 2_406_400, "application/vnd.openxmlformats-officedocument.wordprocessingml.document", -6)];
  r2.messages = [msg("Your quotation is ready. The print cost is an estimate until we know the final page count.", -1, true)];
  r2.updatedAt = at(-1);

  // 3. Agreement waiting for signature.
  const r3 = base(358, "PhD thesis editing: chapters one to five", "academic-editing", "awaiting_agreement", -9, amaka, 21);
  r3.answers = { academicLevel: "phd", discipline: "Sociology", wordCount: 54000, editLevel: "copyedit", englishVariant: "uk", notes: "My supervisor says the referencing is inconsistent." };
  r3.statusHistory = hist(["submitted", -9, null, "Amaka Obi"], ["under_review", -8, null], ["quotation_available", -4, null], ["awaiting_agreement", -2, null, "Amaka Obi"]);
  const q3 = quote(1, [["Language and referencing edit (54,000 words)", 162000]], [["Deposit", 50], ["On delivery", 50]], -4, "accepted");
  r3.quotations = [q3];
  r3.agreement = makeAgreement(r3, q3, null);
  r3.updatedAt = at(-2);

  // 4. Signed, invoice unpaid.
  const r4 = base(363, "DOI advice for twelve conference papers", "doi-advice", "awaiting_payment", -5, amaka);
  r4.answers = { contentType: "proceedings", itemCount: 12, venue: "Proceedings of the Demo Social Sciences Conference", hasPrefix: "no", metadataReady: true };
  r4.statusHistory = hist(["submitted", -5, null, "Amaka Obi"], ["under_review", -5, null], ["quotation_available", -4, null], ["awaiting_agreement", -3, null, "Amaka Obi"], ["awaiting_payment", -3, null, "Amaka Obi"]);
  const q4 = quote(1, [["Metadata preparation and checks, 12 papers", 45000], ["Advice on Crossref membership or a sponsor", 15000]], [["Full payment", 100]], -4, "accepted", "Excludes Crossref's own membership and registration fees, which the publisher pays directly.");
  r4.quotations = [q4];
  r4.agreement = makeAgreement(r4, q4, { day: -3, name: "Amaka Chinwe Obi" });
  r4.invoices = [inv("PP-INV-2026-000363", "Full payment", 60000, 0, "issued", -3, 4)];
  r4.updatedAt = at(-3);

  // 5. Newly submitted (another client, institution).
  const r5 = base(370, "Journal platform for the Demo Journal of Library Studies", "ojs-deployment", "submitted", -1, ngozi, 90);
  r5.answers = { journalTitle: "Demo Journal of Library Studies", publisher: "Demo Polytechnic Library", journalUrl: "https://journals.demo-polytechnic.example/jls", frequency: "biannual", hosting: "managed", journalCount: 1, migration: false };
  r5.statusHistory = hist(["submitted", -1, null, "Ngozi Eze"]);

  // 6. Draft.
  const r6 = base(374, "Literature review on community health worker retention", "systematic-review", "draft", 0, amaka);
  r6.answers = { academicLevel: "masters", discipline: "Public Health", topic: "What factors influence the retention of community health workers in sub-Saharan Africa?", reviewType: "scoping" };
  r6.statusHistory = hist(["draft", 0, null, "Amaka Obi"]);

  // 7. Completed.
  const r7 = base(298, "Questionnaire review for undergraduate project", "questionnaire-design", "completed", -80, amaka);
  r7.answers = { academicLevel: "undergraduate", discipline: "Social Work", topic: "Family support for elderly care in Port Harcourt", objectives: "Review an existing draft questionnaire.", constructs: "Attitudes to elderly care; family support.", targetPopulation: "Households in Obio/Akpor", administration: "paper", software: "spss" };
  r7.statusHistory = hist(["submitted", -80, null, "Amaka Obi"], ["under_review", -79, null], ["quotation_available", -78, null], ["awaiting_agreement", -78, null, "Amaka Obi"], ["awaiting_payment", -78, null, "Amaka Obi"], ["confirmed", -77, null, "System"], ["in_progress", -77, null], ["quality_review", -72, null], ["awaiting_feedback", -71, null], ["completed", -68, "Client approved the final questionnaire."]);
  const q7 = quote(1, [["Questionnaire review and coding frame", 35000]], [["Full payment", 100]], -78, "accepted");
  r7.quotations = [q7];
  r7.agreement = makeAgreement(r7, q7, { day: -78, name: "Amaka Chinwe Obi" });
  r7.invoices = [inv("PP-INV-2026-000298", "Full payment", 35000, 35000, "paid", -78, -71)];
  r7.milestones = [ms("Review and annotated questionnaire", 70, -73, "done"), ms("Coding frame", 30, -71, "done")];
  r7.progress = progress(r7.milestones);
  r7.attachments = [file("questionnaire-final-reviewed.pdf", 204_800, "application/pdf", -71, "deliverable", staffName)];

  // 8. Awaiting clarification (institution client).
  const r8 = base(366, "Research methods training for 40 final-year students", "custom-training", "awaiting_clarification", -4, ngozi, 45);
  r8.answers = { organisation: "Demo Polytechnic, Department of Library Science", participants: 40, format: "onsite", goals: "Research design and SPSS basics for final-year projects." };
  r8.statusHistory = hist(["submitted", -4, null, "Ngozi Eze"], ["under_review", -3, null], ["awaiting_clarification", -2, "Asked about dates and computer lab access."]);
  r8.messages = [{ id: mockId("msg"), body: "Could you share two or three possible dates, and confirm whether participants will have computers with SPSS installed?", author: { id: staff.id, name: staffName, staff: true }, createdAt: at(-2) }];

  const journals: MockDb["journals"] = [
    {
      id: "jnl_demo_1",
      ownerId: client2.id,
      title: "Demo Journal of Library Studies",
      issnPrint: null,
      issnOnline: null,
      publisher: "Demo Polytechnic Library",
      url: "https://journal.example.org",
      contactEmail: "library@demo.parakletus.test",
      frequency: "Twice a year",
      status: "pending_verification",
      createdAt: at(-1),
    },
  ];

  return {
    version: MOCK_DB_VERSION,
    users: [client, client2, staff, qa, consultant, admin],
    passwords: Object.fromEntries([client, client2, staff, qa, consultant, admin].map((u) => [u.id, DEMO_PASSWORD])),
    requests: [r1, r2, r3, r4, r5, r6, r7, r8],
    agreementContent,
    attachmentOwners: Object.fromEntries([r1, r2, r3, r4, r5, r6, r7, r8].flatMap((r) => r.attachments.map((a) => [a.id, r.id]))),
    journals,
    payments: {},
    refunds: [],
    reconciliationRuns: [
      {
        id: "demo-run-1",
        status: "completed",
        startedBy: null,
        startedAt: at(0, 5),
        finishedAt: at(0, 5),
        periodFrom: at(-7, 5),
        periodTo: at(0, 5),
        paystack: { count: 3, amountKobo: 62_500_00 },
        platform: { count: 2, amountKobo: 55_000_00 },
        other: { count: 0, amountKobo: 0 },
        recoveredCount: 1,
        error: null,
      },
    ],
    paymentExceptions: [
      {
        id: "demo-exception-1",
        kind: "not_on_platform",
        reference: "PP-INV-DEMO-7Q2K",
        status: "open",
        expectedKobo: null,
        actualKobo: 7_500_00,
        currency: "NGN",
        detail: "Paystack has this payment, but the platform has no record of it.",
        request: null,
        occurredAt: at(-1, 14),
        firstSeenAt: at(0, 5),
        lastSeenAt: at(0, 5),
        resolvedAt: null,
        resolvedBy: null,
        resolutionNote: null,
      },
    ],
    recoveryCodes: {},
    tokens: {},
    counters: { client: 131, request: 374, staff: 11 },
    staffMeta: Object.fromEntries([staff, qa, consultant, admin].map((u) => [u.id, { status: "active" as const, lastLoginAt: at(-1) }])),
  };
}
