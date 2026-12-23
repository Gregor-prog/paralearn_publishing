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
  for (const path of ["/", "/services", "/institutions", "/doi", "/about", "/contact", "/request", "/login", "/register", "/policies/privacy"]) await fitsPhone(page, path);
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
