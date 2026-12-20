/**
 * Static copy of the service catalogue, in the contract's `Service & { formSchema }` shape.
 * Public pages render from this when the API isn't reachable (and at build time), so the
 * catalogue is always crawlable. The API is the source of truth once it is live; the services
 * themselves are copied from the backend seed (see CATALOGUE below).
 */
import type { Division, ServiceWithForm } from "@/lib/api/types";
import SERVICES from "./services.json";

export interface DivisionInfo {
  slug: Division;
  name: string;
  /** Short name for spines and chips. */
  spine: string;
  summary: string;
  /** A longer paragraph for the division page. */
  body: string;
  forWhom: string[];
  tone: "cloth" | "brand" | "bright" | "muted" | "tint" | "ink" | "paper" | "proof";
  h: number;
  w: number;
}

export const DIVISIONS: DivisionInfo[] = [
  {
    slug: "research",
    name: "Research & academic support",
    spine: "Research Support",
    summary:
      "Help at the hard parts of a research project: shaping a topic, building a proposal, reviewing literature and editing the final write-up.",
    body:
      "We work alongside students, early-career researchers and faculty on the parts of a project that stall it. A consultant reads your brief, agrees the scope with you in writing, and stays your point of contact. Everything we do follows our academic integrity policy: we support, review and edit your work; we do not write assessed work for you to submit as your own.",
    forWhom: ["Postgraduate students", "Early-career researchers", "Faculty and research teams"],
    tone: "cloth",
    h: 92,
    w: 70,
  },
  {
    slug: "data-analysis",
    name: "Data analysis",
    spine: "Data Analysis",
    summary:
      "Survey design, data cleaning and statistical analysis in SPSS, Stata, R or Python, with results tables and a plain-language write-up of what they mean.",
    body:
      "Bring a dataset, a questionnaire or just a research question. We help choose methods that fit your design, run the analysis, and hand back reproducible outputs: syntax or scripts, results tables and an interpretation you can defend in front of a panel.",
    forWhom: ["Thesis and dissertation candidates", "NGOs and project teams", "Journal authors responding to reviewers"],
    tone: "brand",
    h: 100,
    w: 74,
  },
  {
    slug: "publishing",
    name: "Scholarly publishing",
    spine: "Publishing",
    summary:
      "Books, journals and proceedings taken from manuscript to print: editing, typesetting, cover design, ISBN guidance, printing and distribution.",
    body:
      "The house's original craft. Academic texts, professional guides and first books are edited, designed and printed with their authors, on a schedule agreed at the planning stage. The book stays in your name and your voice.",
    forWhom: ["Academic authors", "First-time authors", "Departments publishing proceedings or textbooks"],
    tone: "proof",
    h: 84,
    w: 62,
  },
  {
    slug: "doi-identifiers",
    name: "DOI & identifiers",
    spine: "DOI & Identifiers",
    summary:
      "Advice on DOIs, ISBNs and ISSNs: metadata prepared and checked, and help applying through the right route, so your work is persistently citable.",
    body:
      "A DOI gives a piece of scholarly work a permanent, resolvable link. It is registered by the publisher, under its own prefix, through an agency such as Crossref. We advise on the right route, prepare and check the metadata, and help journals apply for their own Crossref membership or find a sponsor. We don't register DOIs ourselves. A DOI makes work easier to cite and find; it does not by itself get a journal indexed in any database.",
    forWhom: ["Journal editors", "Authors self-publishing research", "Libraries and repositories"],
    tone: "tint",
    h: 78,
    w: 58,
  },
  {
    slug: "journal-infrastructure",
    name: "Journal infrastructure",
    spine: "Journal Infrastructure",
    summary:
      "Set up and run a credible journal: website and submission system, editorial workflows, author guidelines and production support.",
    body:
      "For departments, societies and independent editors who want their journal to look and run like the established ones. We set up the platform, document the editorial workflow and support production issue by issue.",
    forWhom: ["University departments and faculties", "Professional societies", "Independent editorial boards"],
    tone: "ink",
    h: 96,
    w: 68,
  },
  {
    slug: "training",
    name: "Training & capacity building",
    spine: "Training (TRCA)",
    summary:
      "Workshops and courses on research methods, data analysis, academic writing and publishing, delivered with TRCA.",
    body:
      "Practical training for individuals and institutions, run in person in Port Harcourt or online. Sessions are hands-on, built around participants' own projects where possible, and delivered together with TRCA.",
    forWhom: ["Postgraduate cohorts", "Faculty development programmes", "Authors and writing groups"],
    tone: "bright",
    h: 88,
    w: 66,
  },
];

export function getDivision(slug: string): DivisionInfo | undefined {
  return DIVISIONS.find((d) => d.slug === slug);
}

// ---------- services ----------

/**
 * Generated from the backend seed (the PRD catalogue) by scripts/sync-catalogue.mjs, so the wizard
 * only offers services the API accepts. Don't edit services.json by hand: change the backend seed,
 * build it, then run `node scripts/sync-catalogue.mjs`.
 */
export const CATALOGUE = SERVICES as unknown as ServiceWithForm[];

export function getCatalogueService(slug: string): ServiceWithForm | undefined {
  return CATALOGUE.find((s) => s.slug === slug);
}

export function servicesInDivision(division: Division): ServiceWithForm[] {
  return CATALOGUE.filter((s) => s.division === division);
}

/** Unit price the API's GET /doi/quote still returns (mirrored by the mock). Nothing in the UI shows it: DOI work is advice only. */
export const DOI_UNIT_KOBO = 500000;
