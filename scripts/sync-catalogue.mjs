#!/usr/bin/env node
/**
 * Copies the service catalogue from the backend seed into src/data/services.json, so the request
 * wizard and the static service pages offer exactly the services the API accepts.
 *
 *   node scripts/sync-catalogue.mjs [path-to-backend]          write src/data/services.json
 *   node scripts/sync-catalogue.mjs [path-to-backend] --check  exit 1 if it is out of date
 *
 * The backend must be built first (`npm run build` there): this reads dist/seed/catalogue.js.
 * Default backend path: ../parakletus-publishing-backend.
 */
import { createRequire } from "node:module";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const check = args.includes("--check");
const backend = resolve(root, args.find((a) => !a.startsWith("--")) ?? "../parakletus-publishing-backend");
const compiled = resolve(backend, "dist/seed/catalogue.js");
if (!existsSync(compiled)) {
  console.error(`Not found: ${compiled}\nBuild the backend first (npm run build in ${backend}).`);
  process.exit(2);
}

const { CATALOGUE } = createRequire(import.meta.url)(compiled);
const services = CATALOGUE.map((s) => ({
  slug: s.slug,
  name: s.name,
  // The API presents divisions with hyphens (doi_identifiers → doi-identifiers).
  division: s.division.replace(/_/g, "-"),
  summary: s.summary,
  deliverables: s.deliverables,
  pricingModel: s.pricingModel,
  basePriceKobo: s.basePriceKobo,
  currency: "NGN",
  turnaround: s.turnaround,
  formSchema: s.formSchema,
}));

const out = resolve(root, "src/data/services.json");
const next = JSON.stringify(services, null, 2) + "\n";
if (check) {
  const current = existsSync(out) ? readFileSync(out, "utf8") : "";
  if (current !== next) {
    console.error("src/data/services.json is out of date with the backend catalogue. Run: node scripts/sync-catalogue.mjs");
    process.exit(1);
  }
  console.log(`services.json matches the backend (${services.length} services).`);
} else {
  writeFileSync(out, next);
  console.log(`Wrote ${services.length} services to src/data/services.json`);
}
