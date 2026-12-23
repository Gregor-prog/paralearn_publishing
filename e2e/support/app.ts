import AxeBuilder from "@axe-core/playwright";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, type Browser, type Page } from "@playwright/test";

export interface Person {
  page: Page;
  /** Failed API calls and browser errors a test did not expect. Checked by `noSurprises`. */
  surprises: string[];
}

/** A separate browser profile for each person, with the hosted checkout sent to the stand-in. */
export async function newPerson(browser: Browser): Promise<Person> {
  const context = await browser.newContext();
  await context.route("https://checkout.paystack.com/__local_mock__/**", async (route) => {
    const ref = new URL(route.request().url()).pathname.split("/").pop();
    await route.fulfill({ response: await route.fetch({ url: `${process.env.E2E_PAYSTACK_URL}/checkout/${ref}`, maxRedirects: 0 }) });
  });
  const page = await context.newPage();
  const surprises: string[] = [];
  page.on("pageerror", (e) => surprises.push(`page error: ${e.message}`));
  page.on("console", (m) => {
    // The browser logs every 4xx; the response listener reports those with more detail.
    if (m.type() === "error" && !m.text().startsWith("Failed to load resource")) surprises.push(`console: ${m.text()}`);
  });
  page.on("response", (r) => {
    if (r.status() >= 400 && r.url().includes("/api/v1/")) surprises.push(`${r.status()} ${r.request().method()} ${new URL(r.url()).pathname}`);
  });
  page.on("dialog", (d) => void d.accept());
  return { page, surprises };
}

/** Assert only the listed API failures happened since the last check, then start again. */
export function noSurprises(p: Person, expected: RegExp[] = []) {
  const left = p.surprises.filter((s) => !expected.some((e) => e.test(s)));
  p.surprises.length = 0;
  expect(left).toEqual([]);
}

/** The newest email to `to` matching `pattern`. The console email driver writes them to the backend's log. */
export async function waitForMail(to: string, pattern: RegExp): Promise<RegExpMatchArray> {
  const find = () =>
    readFileSync(process.env.E2E_MAIL_LOG!, "utf8")
      .split("── email to ")
      .filter((m) => m.startsWith(`${to} `))
      .map((m) => m.match(pattern))
      .filter((m) => m !== null)
      .at(-1);
  await expect.poll(() => !!find(), { message: `email to ${to} matching ${pattern}`, timeout: 15_000 }).toBe(true);
  return find()!;
}

/** What an authenticator app shows. `ahead` = 1 gives the next code, for when this one is spent. */
export function authenticatorCode(secret: string, ahead = 0): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = [...secret].map((c) => alphabet.indexOf(c).toString(2).padStart(5, "0")).join("");
  const key = Buffer.from((bits.match(/.{8}/g) ?? []).map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000) + ahead));
  const h = createHmac("sha1", key).update(counter).digest();
  return String((h.readUInt32BE(h[19] & 15) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

export async function signIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

export async function signOut(page: Page) {
  await page.getByRole("banner").getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL(/\/login\?signedOut=1/);
}

/** Finish the setup a new staff member is held at. Returns the secret and recovery codes. */
export async function setUpTwoFactor(page: Page, password: string) {
  await expect(page.getByRole("heading", { name: "Set up two-factor sign-in" })).toBeVisible();
  await page.getByLabel("Your password").fill(password);
  await page.getByRole("button", { name: "Continue" }).click();
  const secret = (await page.locator(".qr__key").innerText()).replace(/\s/g, "");
  await page.getByLabel("Code from the app").fill(authenticatorCode(secret));
  await page.getByRole("button", { name: "Turn on" }).click();
  const list = page.getByRole("list", { name: "Recovery codes" });
  await expect(list.getByRole("listitem")).toHaveCount(10);
  const recoveryCodes = await list.getByRole("listitem").allInnerTexts();
  await page.getByLabel("I've saved these somewhere safe").check();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page.getByRole("heading", { name: "Set up two-factor sign-in" })).toHaveCount(0);
  return { secret, recoveryCodes };
}

/** Follow an invitation (or first-admin) link, choose a password, sign in and set up two-factor. */
export async function joinStaff(page: Page, link: string, email: string, password: string) {
  await page.goto(link);
  await expect(page.getByRole("heading", { name: "Welcome to the staff desk" })).toBeVisible();
  await page.getByLabel("New password", { exact: true }).fill(password);
  await page.getByLabel("Confirm new password").fill(password);
  await page.locator("form button[type=submit]").click();
  await page.waitForURL(/\/login/);
  await signIn(page, email, password);
  await page.waitForURL(/\/staff/);
  return setUpTwoFactor(page, password);
}

/** Nothing may scroll sideways on a small phone, and everyone must be able to use the page. */
export async function fitsPhone(page: Page, path: string, width = 360) {
  await page.setViewportSize({ width, height: 760 });
  await page.goto(path);
  // Loaded means a heading and no placeholder left. Not "networkidle": cancelled link prefetches can keep it from ever coming.
  await expect(page.locator("main").getByRole("heading").first()).toBeVisible();
  await expect(page.locator("main .skeleton")).toHaveCount(0);
  expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), `${path} at ${width}px`).toBeLessThanOrEqual(width);
  await accessible(page, path);
}

/** Labels, contrast, structure and target size on the current page, against WCAG 2.2 AA. */
export async function accessible(page: Page, name: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  const found = violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(" ")} (${n.any[0]?.message ?? v.help})`));
  expect.soft(found, `accessibility of ${name}`).toEqual([]);
}
