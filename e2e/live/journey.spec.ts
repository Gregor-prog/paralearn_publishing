/**
 * One client project from sign-up to completion, through the real screens and the real backend,
 * by six different people. The steps depend on each other, so they run in order and stop at the
 * first failure.
 */
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { authenticatorCode, fitsPhone, joinStaff, newPerson, noSurprises, signIn, signOut, waitForMail, type Person } from "../support/app";

test.describe.configure({ mode: "serial" });

const PASSWORD = "a-long-test-password";
const CLIENT = "client@e2e.test";
const TITLE = "Malaria prevention in Rivers State";
const STAFF = {
  ops: { first: "Olu", last: "Operations", role: "Operations manager" },
  finance: { first: "Funmi", last: "Finance", role: "Finance" },
  finance2: { first: "Femi", last: "Finance", role: "Finance" },
  consultant: { first: "Chidi", last: "Consultant", role: "Consultant" },
  qa: { first: "Quincy", last: "Quality", role: "QA reviewer" },
  legal: { first: "Lara", last: "Legal", role: "Legal" },
} as const;
type Who = keyof typeof STAFF;

const people = {} as Record<Who | "client" | "admin", Person>;
let opsSecret = "";
let opsRecovery: string[] = [];
let requestId = "";

const staffRequest = () => `/staff/requests/${requestId}`;
const clientRequest = () => `/portal/requests/${requestId}`;

const expectStatus = (page: Page, status: string) => expect(page.getByText(new RegExp(`^Currently ${status}`))).toBeVisible();

async function moveTo(who: "ops" | "consultant" | "qa", status: string) {
  const { page } = people[who];
  await page.goto(staffRequest());
  await page.getByRole("radio", { name: status, exact: true }).check();
  await page.getByRole("button", { name: `Move to ${status}` }).click();
  await expectStatus(page, status);
}

test.beforeAll(async ({ browser }) => {
  for (const who of ["client", "admin", ...Object.keys(STAFF)] as (keyof typeof people)[]) people[who] = await newPerson(browser);
});
test.afterAll(async () => {
  for (const p of Object.values(people)) await p.page.context().close();
});

test("the first admin joins and invites the team", async () => {
  test.setTimeout(120_000);
  const admin = people.admin.page;
  await joinStaff(admin, process.env.E2E_ADMIN_LINK!, "admin@e2e.test", PASSWORD);
  await admin.goto("/staff/team");
  for (const [who, s] of Object.entries(STAFF)) {
    const email = `${who}@e2e.test`;
    await admin.getByRole("button", { name: "Invite a staff member" }).click();
    await admin.getByLabel("First name").fill(s.first);
    await admin.getByLabel("Last name").fill(s.last);
    await admin.getByLabel("Work email").fill(email);
    await admin.getByRole("checkbox", { name: new RegExp(`^${s.role}`) }).check();
    await admin.getByRole("button", { name: "Send invitation" }).click();
    await expect(admin.getByText(`Invitation sent to ${email}.`)).toBeVisible();
  }
  // Everyone accepts at once, each in their own browser session.
  await Promise.all(Object.keys(STAFF).map(async (who) => {
    const email = `${who}@e2e.test`;
    const link = await waitForMail(email, /http:\/\/localhost:\d+\/reset-password\?token=\S+&invite=1/);
    const joined = await joinStaff(people[who as Who].page, link[0], email, PASSWORD);
    if (who === "ops") [opsSecret, opsRecovery] = [joined.secret, joined.recoveryCodes];
  }));
  await admin.reload();
  await expect(admin.getByText("Two-factor on")).toHaveCount(1 + Object.keys(STAFF).length);
  for (const p of Object.values(people)) noSurprises(p);
});

test("staff sign in with a password and a code", async ({ browser }) => {
  const again = await newPerson(browser);
  await signIn(again.page, "ops@e2e.test", PASSWORD);
  await expect(again.page.getByRole("heading", { name: "Enter your code" })).toBeVisible();
  await again.page.getByLabel("Code").fill("ABCDE-ABCDE");
  await again.page.getByRole("button", { name: "Continue" }).click();
  await expect(again.page.getByText(/That code isn't right/)).toBeVisible();
  await again.page.getByLabel("Code").fill(authenticatorCode(opsSecret, 1));
  await again.page.getByRole("button", { name: "Continue" }).click();
  await again.page.waitForURL(/\/staff/);
  noSurprises(again, [/^400 POST \/api\/v1\/auth\/login\/mfa$/]);

  // Phone lost: a recovery code gets in.
  await signOut(again.page);
  await signIn(again.page, "ops@e2e.test", PASSWORD);
  await again.page.getByLabel("Code").fill(opsRecovery[0]);
  await again.page.getByRole("button", { name: "Continue" }).click();
  await again.page.waitForURL(/\/staff/);
  await again.page.context().close();
});

/** The request form, from choosing a service to the optional documents step. */
async function fillRequest(page: Page, title: string) {
  await page.goto("/request");
  await page.getByRole("radio", { name: /Dissertation support/i }).check();
  await nextStep(page, "Title & deadline");
  await page.getByLabel("Project title").fill(title);
  await nextStep(page, "About your study");
  await page.getByLabel("Academic level").selectOption("masters");
  await page.getByLabel("Discipline / field of study").fill("Public health");
  await page.getByLabel("Institution").fill("University of Port Harcourt");
  await nextStep(page, "Your project");
  await page.getByLabel("Topic or working title").fill("Malaria prevention practices among pregnant women");
  await page.getByLabel("Methodology", { exact: true }).first().selectOption("quantitative");
  await page.getByLabel("Referencing style").selectOption("apa7");
  await page.getByRole("checkbox", { name: "Results / analysis" }).check();
  await nextStep(page, "Timeline and files");
  await nextStep(page, "Declarations");
  for (const box of await page.getByRole("group", { name: "Required" }).getByRole("checkbox").all()) await box.check();
  await nextStep(page, "Documents");
}

async function nextStep(page: Page, step: string) {
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator("#step-title")).toHaveText(step);
}

/** The server handles the next matching call, but its answer never reaches the browser. */
async function loseReplyTo(page: Page, url: string) {
  let lost = false;
  await page.route(url, async (route) => {
    if (lost || route.request().method() !== "POST") return route.continue();
    lost = true;
    expect((await route.fetch()).ok()).toBe(true);
    await route.abort("connectionreset");
  });
}

async function submitTwiceOverABadConnection(page: Page) {
  await page.getByRole("button", { name: "Submit request" }).click();
  await expect(page.getByText(/couldn't reach the server/)).toBeVisible();
  await page.getByRole("button", { name: "Submit request" }).click();
  await expect(page.getByRole("heading", { name: /Your reference is PP-\d{4}-\d{6}/ })).toBeVisible();
}

test("a client registers, confirms their email and submits a request", async () => {
  const { page } = people.client;
  await page.goto("/register");
  await page.getByLabel("First name").fill("Ada");
  await page.getByLabel("Last name").fill("Okafor");
  await page.getByLabel("Email", { exact: true }).fill(CLIENT);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Confirm password").fill(PASSWORD);
  await page.getByRole("checkbox").first().check();
  await page.locator("form button[type=submit]").click();
  await page.goto((await waitForMail(CLIENT, /http:\/\/localhost:\d+\/verify-email\?token=\S+/))[0]);
  await expect(page.getByText(/verified/i).first()).toBeVisible();
  await signIn(page, CLIENT, PASSWORD);
  await page.waitForURL(/\/portal/);

  await fillRequest(page, TITLE);
  await page.getByLabel("Add documents").setInputFiles({ name: "brief.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%%EOF\n") });
  await expect(page.getByRole("list", { name: "Uploaded documents" }).getByText("brief.pdf")).toBeVisible();
  await nextStep(page, "Review & submit");
  await loseReplyTo(page, "**/api/v1/requests/*/submit");
  await submitTwiceOverABadConnection(page);
  await expect(page.getByText("We had already received this request.")).toBeVisible();
  noSurprises(people.client, [/^409 PATCH \/api\/v1\/requests\//]);

  // Again without a saved draft: still one request, not two.
  await fillRequest(page, "Sent once, honestly");
  await nextStep(page, "Review & submit");
  await loseReplyTo(page, "**/api/v1/requests");
  await submitTwiceOverABadConnection(page);

  await page.goto("/portal/requests");
  await expect(page.getByRole("link", { name: /Sent once, honestly/ })).toHaveCount(1);
  await page.getByRole("link", { name: new RegExp(TITLE) }).first().click();
  await page.waitForURL(/\/portal\/requests\/[\w-]+$/);
  requestId = page.url().split("/").pop()!;
  noSurprises(people.client);
});

test("operations review it and send a quotation", async () => {
  const { page } = people.ops;
  await page.goto("/staff/requests");
  await expect(page.getByRole("link", { name: new RegExp(TITLE) }).first()).toBeVisible();
  const olderTab = await page.context().newPage();
  await olderTab.goto(staffRequest());
  await olderTab.getByRole("radio", { name: "Under review", exact: true }).check();
  await moveTo("ops", "Under review");
  await olderTab.getByRole("button", { name: "Move to Under review" }).click();
  await expect(olderTab.getByText(/changed since you opened it/)).toBeVisible();
  await olderTab.close();
  await page.getByRole("button", { name: "Create quotation" }).click();
  await page.getByLabel("Description").first().fill("Chapter 4 support");
  await page.getByLabel("Amount (₦)").first().fill("200,000");
  await page.getByRole("button", { name: "50 / 50" }).click();
  await page.getByRole("button", { name: /^Send quotation · ₦200,000/ }).click();
  await expect(page.getByText("Awaiting your decision").or(page.getByText(/^Version 1/)).first()).toBeVisible();
  noSurprises(people.ops);
});

test("the client accepts, signs with an emailed code and gets the signed PDF", async () => {
  const { page } = people.client;
  await page.goto(clientRequest());
  await page.getByRole("button", { name: /^Accept quotation/ }).click();
  await page.getByRole("button", { name: "Read the agreement" }).click();
  await expect(page.getByRole("document", { name: "Agreement text" })).toContainText("₦200,000.00");
  await page.getByLabel("Your full legal name").fill("Ada Okafor");
  await page.getByRole("checkbox", { name: /I have read this agreement/ }).check();
  await page.getByRole("button", { name: "Email me a code to sign" }).click();
  const [, code] = await waitForMail(CLIENT, /(\d{6}) is your code to sign/);
  await page.getByLabel("Code from the email").fill(code === "000000" ? "000001" : "000000");
  await page.getByRole("button", { name: "Sign agreement" }).click();
  await expect(page.getByText(/That code isn't right/)).toBeVisible();
  await page.getByLabel("Code from the email").fill(code);
  await page.getByRole("button", { name: "Sign agreement" }).click();

  const pdf = page.getByRole("link", { name: "Download PDF" });
  await expect(pdf).toBeVisible({ timeout: 25_000 });
  const [download] = await Promise.all([page.waitForEvent("download"), pdf.click()]);
  expect(download.suggestedFilename()).toMatch(/^PP-SLA-\d{4}-\d{6}\.pdf$/);
  noSurprises(people.client, [/^400 POST \/api\/v1\/agreements\/[\w-]+\/sign$/]);
});

test("the client pays the deposit and the project is confirmed", async () => {
  const { page } = people.client;
  await page.goto(clientRequest());
  await page.getByRole("button", { name: /^Pay ₦100,000/ }).click();
  await page.getByRole("button", { name: "Pay (test)" }).click();
  await page.waitForURL(/\/portal\/payments\/callback/);
  await expect(page.getByText(/₦100,000 has been paid/)).toBeVisible();
  await people.ops.page.goto(staffRequest());
  await expectStatus(people.ops.page, "Confirmed");
  noSurprises(people.client);
});

test("the team delivers, and quality review can't be skipped", async () => {
  const ops = people.ops.page;
  const { page: consultant } = people.consultant;

  // Not on the project yet: the consultant can't see it.
  const refused = consultant.waitForResponse((r) => r.url().endsWith(`/api/v1/requests/${requestId}`));
  await consultant.goto(staffRequest());
  expect((await refused).status()).toBe(404);
  await expect(consultant.getByRole("alert").filter({ hasText: /\S/ }).first()).toBeVisible();
  await expect(consultant.getByText(TITLE)).toHaveCount(0);
  noSurprises(people.consultant, [/^404 GET \/api\/v1\/requests\//]);

  await ops.goto(staffRequest());
  for (const who of ["consultant", "qa"] as const) {
    const s = STAFF[who];
    await ops.getByRole("radio", { name: s.role, exact: true }).check();
    await ops.getByLabel("Person", { exact: true }).selectOption({ label: `${s.first} ${s.last} · ${who}@e2e.test` });
    await ops.getByRole("button", { name: `Add ${s.role.toLowerCase()}` }).click();
    await expect(ops.getByRole("list", { name: "Assigned team" }).getByText(`${s.first} ${s.last}`)).toBeVisible();
  }

  await moveTo("consultant", "In progress");
  await consultant.getByLabel("Upload a file").setInputFiles({ name: "chapter-4.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%%EOF\n") });
  await expect(consultant.getByText("chapter-4.pdf").first()).toBeVisible();
  await moveTo("consultant", "QA review");
  // The consultant has no way to release their own work.
  await expect(consultant.getByText(/Waiting for the assigned QA reviewer/)).toBeVisible();

  const client = people.client.page;
  await client.goto(clientRequest());
  await expect(client.getByText("brief.pdf").first()).toBeVisible();
  await expect(client.getByText("chapter-4.pdf")).toHaveCount(0);
  await moveTo("qa", "Awaiting client feedback");
  await client.reload();
  await expect(client.getByText("chapter-4.pdf").first()).toBeVisible();
  for (const p of [people.ops, people.consultant, people.qa, people.client]) noSurprises(p);
});

test("finance raise the last invoice, and a refund takes two people", async () => {
  const finance = people.finance.page;
  await finance.goto(staffRequest());
  await finance.getByRole("button", { name: /Issue next invoice/ }).click();
  await expect(finance.getByText(/PP-INV-/).nth(1)).toBeVisible();

  const refunds = finance.getByRole("region", { name: "Refunds" });
  await refunds.getByRole("button", { name: "Ask for a refund" }).click();
  await refunds.getByLabel("Amount to refund (₦)").fill("15,000");
  await refunds.getByLabel("Reason").fill("Scope was reduced");
  await refunds.getByRole("button", { name: "Send for approval" }).click();
  await expect(refunds.getByText("Needs approval")).toBeVisible();
  await expect(refunds.getByRole("button", { name: "Approve" })).toHaveCount(0);

  const second = people.finance2.page;
  await second.goto("/staff/refunds");
  await second.getByRole("listitem").filter({ hasText: "Scope was reduced" }).getByRole("button", { name: "Approve" }).click();
  await expect(second.getByText("Approved, not yet refunded")).toBeVisible();
  await finance.reload();
  await refunds.getByRole("button", { name: "Record Paystack refund" }).click();
  await refunds.getByLabel("Paystack refund ID").fill("RF_E2E_1");
  await refunds.getByRole("button", { name: "Mark as refunded" }).click();
  await expect(refunds.getByText("Refunded", { exact: true })).toBeVisible();

  const client = people.client.page;
  await client.goto(clientRequest());
  await expect(client.getByText("Refunded ₦15,000").first()).toBeVisible();
  await expect(client.getByText("Scope was reduced")).toHaveCount(0);
  for (const p of [people.finance, people.finance2, people.client]) noSurprises(p);
});

test("finance check the records against Paystack and download the ledger", async () => {
  const { page } = people.finance;
  await page.goto("/staff/finance");
  await page.getByRole("button", { name: "Check now" }).click();
  await expect(page.getByText("Totals agree").first()).toBeVisible({ timeout: 20_000 });
  // The refund ID recorded above was never made at Paystack, and the check says so.
  const item = page.getByRole("list", { name: "Needs attention" }).getByRole("listitem");
  await expect(item).toHaveCount(1);
  await expect(item).toContainText("RF_E2E_1");
  await item.getByRole("button", { name: "Mark as resolved" }).click();
  await item.getByLabel("What was done").fill("Test refund, confirmed by hand");
  await item.getByRole("button", { name: "Resolve", exact: true }).click();
  await expect(page.getByText("Everything adds up.")).toBeVisible();

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download CSV" }).click()]);
  expect(download.suggestedFilename()).toMatch(/^parakletus-ledger-\d{4}-\d{2}-01-to-\d{4}-\d{2}-\d{2}\.csv$/);
  const csv = readFileSync(await download.path(), "utf8");
  expect(csv).toContain("payment_received,,100000.00,NGN");
  expect(csv).toContain("refund_issued,15000.00,,NGN");
  noSurprises(people.finance);
});

test("operations complete the project", async () => {
  await moveTo("ops", "Completed");
  await people.client.page.reload();
  await expect(people.client.page.getByText("Completed").first()).toBeVisible();
  noSurprises(people.ops);
});

test("legal can stop a request being deleted", async () => {
  const { page } = people.legal;
  await page.goto(staffRequest());
  await page.getByRole("button", { name: "Place a hold" }).click();
  await page.getByLabel("Reason for the hold").fill("Fee dispute");
  await page.getByRole("button", { name: "Place hold" }).click();
  await expect(page.getByText(/Fee dispute\. Nothing about this request will be deleted/)).toBeVisible();
  await people.ops.page.goto(staffRequest());
  await expect(people.ops.page.getByText(/Fee dispute/)).toBeVisible();
  await expect(people.ops.page.getByRole("button", { name: "Lift hold" })).toHaveCount(0);
  await people.client.page.goto(clientRequest());
  await expect(people.client.page.getByText(TITLE).first()).toBeVisible();
  await expect(people.client.page.getByText(/Fee dispute/)).toHaveCount(0);
  await page.getByRole("button", { name: "Lift hold" }).click();
  await expect(page.getByRole("button", { name: "Place a hold" })).toBeVisible();
  for (const p of [people.legal, people.ops, people.client]) noSurprises(p);
});

test("every portal and staff page fits a small phone", async () => {
  const sweep = async (page: Page, paths: string[]) => {
    for (const path of paths) await fitsPhone(page, path);
  };
  await Promise.all([
    sweep(people.client.page, ["/portal", "/portal/requests", clientRequest(), "/portal/invoices", "/portal/journals", "/portal/profile"]),
    sweep(people.ops.page, ["/staff", "/staff/requests", staffRequest(), "/staff/clients", "/staff/finance", "/staff/refunds", "/staff/profile"]),
    sweep(people.admin.page, ["/staff/team"]),
  ]);
  noSurprises(people.client);
});

test("clients and signed-out visitors are kept out of the staff desk", async ({ browser }) => {
  const client = people.client.page;
  await client.goto("/staff/requests");
  await expect(client.getByText(/only for Parakletus team members/)).toBeVisible();
  const visitor = await newPerson(browser);
  await visitor.page.goto(staffRequest());
  await visitor.page.waitForURL(/\/login\?next=/);
  await visitor.page.context().close();
});
