export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.parakletuspublishing.com.ng").replace(/\/+$/, "");
export const SITE_NAME = "Parakletus Publishing";
export const CONTACT_EMAIL = "parakletuspublishing@gmail.com";
export const DEFAULT_DESCRIPTION =
  "Editing, cover design, ISBN, printing and marketing for first-time authors, academics and storytellers. A Port Harcourt publishing house that takes books from manuscript to market in 3 to 6 months.";
export const DEFAULT_KEYWORDS = [
  "publishing",
  "book editing",
  "cover design",
  "ISBN Nigeria",
  "African authors",
  "Parakletus",
  "Nigeria writers",
  "manuscript editing",
  "self publishing Port Harcourt",
  "Rivers State",
  "DOI registration Nigeria",
  "research support",
  "data analysis",
];

/** Paths that must never be indexed or listed in the sitemap. */
export const PRIVATE_PATHS = [
  "/portal",
  "/staff",
  "/login",
  "/register",
  "/verify-email",
  "/resend-verification",
  "/forgot-password",
  "/reset-password",
  "/api/",
];
