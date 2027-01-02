/** The clickable demo (no backend) must follow the same rules as the real thing. */
import { expect, test, type Page } from "@playwright/test";
import { fitsPhone, signIn, signOut } from "../support/app";

const PASSWORD = "parakletus-demo";
const as = async (page: Page, who: "client" | "staff" | "qa" | "admin") => {
  if (await page.getByRole("banner").getByRole("button", { name: "Sign out" }).count()) await signOut(page);
  await signIn(page, `${who}@demo.parakletus.test`, PASSWORD);
  await page.waitForURL(who === "client" ? /\/portal/ : /\/staff/);
};

let errors: string[];
test.beforeEach(({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("dialog", (d) => void d.accept());
});
test.afterEach(() => expect(errors).toEqual([]));

test("each demo account opens its pages", async ({ page }) => {
  test.setTimeout(90_000);
  await as(page, "client");
  for (const path of ["/portal", "/portal/requests", "/portal/invoices", "/portal/journals", "/portal/profile"]) await fitsPhone(page, path);
  await as(page, "staff");
  for (const path of ["/staff", "/staff/requests", "/staff/clients", "/staff/finance", "/staff/refunds", "/staff/profile"]) await fitsPhone(page, path);
  await as(page, "qa");
  // A role without the business figures still gets a working home, and no tab it can't use.
  await expect(page.getByRole("heading", { name: "Recently updated" })).toBeVisible();
  await expect(page.getByRole("banner").getByRole("link", { name: "Clients" })).toHaveCount(0);
  for (const path of ["/staff", "/staff/requests", "/staff/clients", "/staff/finance", "/staff/refunds"]) await fitsPhone(page, path);
  await as(page, "admin");
  await fitsPhone(page, "/staff/team");
});

test("two-factor sign-in", async ({ page }) => {
  await as(page, "staff");
  await page.goto("/staff/profile");
  await page.getByRole("button", { name: "Set up two-factor sign-in" }).click();
  await page.getByLabel("Your password").fill(PASSWORD);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Code from the app").fill("123456");
  await page.getByRole("button", { name: "Turn on" }).click();
  await page.getByLabel("I've saved these somewhere safe").check();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page.getByText(/^On\. You enter a code/)).toBeVisible();
  await signOut(page);
  await signIn(page, "staff@demo.parakletus.test", PASSWORD);
  await page.getByLabel("Code").fill("123456");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL(/\/staff/);
});

test("a refund needs a second person", async ({ page }) => {
  await as(page, "staff");
  const id = await page.evaluate(() => {
    for (const raw of Object.values(localStorage)) {
      try {
        const db = JSON.parse(raw) as { requests?: { id: string; invoices: { paidKobo: number }[] }[] };
        const paid = db.requests?.find((r) => r.invoices.some((i) => i.paidKobo > 0));
        if (paid) return paid.id;
      } catch {
        /* not the demo store */
      }
    }
    return null;
  });
  expect(id).toBeTruthy();
  await page.goto(`/staff/requests/${id}`);
  const refunds = page.getByRole("region", { name: "Refunds" });
  await refunds.getByRole("button", { name: "Ask for a refund" }).click();
  await refunds.getByLabel("Amount to refund (₦)").fill("5,000");
  await refunds.getByLabel("Reason").fill("Demo refund");
  await refunds.getByRole("button", { name: "Send for approval" }).click();
  await expect(refunds.getByText("Needs approval")).toBeVisible();
  await expect(refunds.getByRole("button", { name: "Approve" })).toHaveCount(0);
  await as(page, "admin");
  await page.goto("/staff/refunds");
  await page.getByRole("listitem").filter({ hasText: "Demo refund" }).getByRole("button", { name: "Approve" }).click();
  await expect(page.getByText("Approved, not yet refunded")).toBeVisible();
});

test("finance work through a payment that doesn't add up", async ({ page }) => {
  await as(page, "staff");
  await page.goto("/staff/finance");
  await page.getByRole("button", { name: "Mark as resolved" }).click();
  await page.getByRole("button", { name: "Resolve", exact: true }).click();
  await expect(page.getByText("Say what was done, in a few words.")).toBeVisible();
  await page.getByLabel("What was done").fill("Refunded in Paystack");
  await page.getByRole("button", { name: "Resolve", exact: true }).click();
  await expect(page.getByText("Everything adds up.")).toBeVisible();
  await page.getByRole("button", { name: "Check now" }).click();
  await expect(page.getByText("Running", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Check now" })).toBeEnabled();
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download CSV" }).click()]);
  expect(download.suggestedFilename()).toMatch(/\.csv$/);
});

test("public pages fit a phone and pass the accessibility checks", async ({ page }) => {
  test.setTimeout(90_000);
  for (const path of ["/", "/services", "/institutions", "/doi", "/about", "/contact", "/feedback", "/request", "/login", "/register", "/policies/privacy"]) await fitsPhone(page, path);
});

test("signing in needs no mouse", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Reset demo data" }).focus(); // the demo banner comes first
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeInViewport();
  await page.getByLabel("Email").focus();
  await page.keyboard.type("client@demo.parakletus.test");
  await page.keyboard.press("Tab");
  // The password box may be preceded by its "forgot password" link.
  for (let i = 0; i < 3 && !(await page.getByLabel("Password", { exact: true }).evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press("Tab");
  await page.keyboard.type(PASSWORD);
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/portal/);
});

test("anyone can send feedback on a phone, without signing in", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("link", { name: "Give feedback" }).click();
  await page.waitForURL(/\/feedback$/);
  const send = page.getByRole("button", { name: "Send feedback" });

  await send.click();
  await expect(page.getByText("Choose the service you're reviewing.")).toBeVisible();
  await expect(page.getByText("Rate your overall experience, or choose N/A.")).toBeVisible();

  await page.getByRole("radio", { name: "Other service" }).check();
  await page.getByLabel("Which service was it?").fill("Cover design");
  await page.getByRole("group", { name: "Overall experience" }).getByRole("radio", { name: /^5\s+Very satisfied$/ }).check();
  await page.getByRole("group", { name: "Clarity of fees" }).getByRole("radio", { name: /^N\/A/ }).check();
  await page.getByRole("radio", { name: "10", exact: true }).check();
  await page.getByLabel("What worked well for you?").fill("Quick replies");

  // Contact details are needed only by someone who asks for a reply.
  await page.getByLabel("Please contact me about my feedback.").check();
  await send.click();
  await expect(page.getByText("Add an email address or phone number so we can reach you.")).toBeVisible();
  await page.getByLabel("Please contact me about my feedback.").uncheck();

  // A failed send keeps the answers, and the retry carries the same reference.
  const sent: { template_params: { Email: string; message: string } }[] = [];
  await page.route("https://api.emailjs.com/**", async (route) => {
    sent.push(route.request().postDataJSON());
    await (sent.length === 1 ? route.abort() : route.fulfill({ body: "OK", headers: { "access-control-allow-origin": "*" } }));
  });
  await send.click();
  await expect(page.getByText("Your answers are still here")).toBeVisible();
  await expect(page.getByLabel("What worked well for you?")).toHaveValue("Quick replies");
  await send.click();
  await expect(page.getByRole("heading", { name: "Thank you for your feedback." })).toBeFocused();
  expect(sent[1].template_params).toEqual(sent[0].template_params);
  const { Email, message } = sent[1].template_params;
  expect(Email).toBe("parakletuspublishing@gmail.com"); // nobody to reply to
  for (const line of ["Service: Other service (Cover design)", "Overall experience: 5 of 5, very satisfied", "Clarity of fees: N/A", "(0 to 10): 10", "What worked well: Quick replies", "Wants us to contact them: No"]) expect(message).toContain(line);
  errors = errors.filter((e) => !e.includes("ERR_FAILED")); // the reply lost on purpose
});

test("the team hears about a new sign-up, and the visitor never waits for that", async ({ page }) => {
  const sent: Record<string, string>[] = [];
  let working = true;
  await page.route("https://api.emailjs.com/**", async (route) => {
    sent.push((route.request().postDataJSON() as { template_params: Record<string, string> }).template_params);
    await route.fulfill(working ? { status: 200, body: "OK" } : { status: 412, body: "Gmail_API: Invalid grant" });
  });
  const register = async (email: string) => {
    await page.goto("/register");
    await page.getByLabel("First name").fill("Ada");
    await page.getByLabel("Last name").fill("Okafor");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByLabel("Confirm password").fill(PASSWORD);
    await page.getByRole("checkbox").first().check();
    await page.getByRole("button", { name: "Create account" }).click();
  };
  await register("ada@new.test");
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0]).toMatchObject({ username: "New sign-up: Ada Okafor", Email: "ada@new.test" });
  expect(sent[0].message).toContain("/staff/clients");
  expect(JSON.stringify(sent)).not.toContain(PASSWORD);

  // The same address again: no second email, and the visitor is told what to do.
  await register("ada@new.test");
  await expect(page.getByText(/already exists\. Sign in, or reset your password/)).toBeVisible();
  expect(sent).toHaveLength(1);

  // EmailJS down: signing up still works.
  working = false;
  await register("ben@new.test");
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
  await expect.poll(() => sent.length).toBe(2);
  // The browser's own note of the refused email, and nothing else.
  await expect.poll(() => errors).toEqual([expect.stringContaining("412")]);
  errors = [];
});

test("the team hears about a new request, without the client's project details", async ({ page }) => {
  const sent: Record<string, string>[] = [];
  await page.route("https://api.emailjs.com/**", async (route) => {
    sent.push((route.request().postDataJSON() as { template_params: Record<string, string> }).template_params);
    await route.fulfill({ status: 200, body: "OK" });
  });
  const next = async (step: string) => {
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.locator("#step-title")).toHaveText(step);
  };
  await as(page, "client");
  await page.goto("/request");
  await page.getByRole("radio", { name: /Dissertation support/i }).check();
  await next("Title & deadline");
  await page.getByLabel("Project title").fill("A private working title");
  await next("About your study");
  await page.getByLabel("Academic level").selectOption("masters");
  await page.getByLabel("Discipline / field of study").fill("Public health");
  await page.getByLabel("Institution").fill("University of Port Harcourt");
  await next("Your project");
  await page.getByLabel("Topic or working title").fill("A private topic");
  await page.getByLabel("Methodology", { exact: true }).first().selectOption("quantitative");
  await page.getByLabel("Referencing style").selectOption("apa7");
  await page.getByRole("checkbox", { name: "Results / analysis" }).check();
  await next("Timeline and files");
  await next("Declarations");
  for (const box of await page.getByRole("group", { name: "Required" }).getByRole("checkbox").all()) await box.check();
  await next("Documents");
  await next("Review & submit");
  await page.getByRole("button", { name: "Submit request" }).click();
  const heading = page.getByRole("heading", { name: /Your reference is PP-\d{4}-\d{6}/ });
  await expect(heading).toBeVisible();
  const reference = (await heading.innerText()).match(/PP-\d{4}-\d{6}/)![0];
  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0].username).toBe(`New request ${reference}`);
  expect(sent[0].message).toContain("Dissertation support");
  expect(sent[0].message).toMatch(/\/staff\/requests\/\S+/);
  expect(JSON.stringify(sent)).not.toMatch(/private/i);
});
