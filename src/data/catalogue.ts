/**
 * Static copy of the service catalogue, in the contract's `Service & { formSchema }` shape.
 * Public pages render from this when the API isn't reachable (and at build time), so the
 * catalogue is always crawlable. The API is the source of truth once it is live.
 */
import type { Division, FormField, FormSchema, ServiceWithForm } from "@/lib/api/types";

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
      "Books and monographs taken from manuscript to print: editing, typesetting, cover design, ISBN and barcode, printing and distribution.",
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
      "DOI registration for articles, books, chapters and datasets, with metadata prepared properly so your work is persistently citable.",
    body:
      "A DOI gives a piece of scholarly work a permanent, resolvable link. We prepare and check the metadata, register the DOI and confirm it resolves. A DOI makes work easier to cite and find; it does not by itself get a journal indexed in any database.",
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

// ---------- form building helpers ----------

const f = {
  text: (name: string, label: string, required = true, help?: string): FormField => ({ name, label, type: "text", required, help }),
  area: (name: string, label: string, required = true, help?: string): FormField => ({ name, label, type: "textarea", required, help }),
  num: (name: string, label: string, required = true, min?: number, max?: number, help?: string): FormField => ({
    name,
    label,
    type: "number",
    required,
    min,
    max,
    help,
  }),
  select: (name: string, label: string, options: [string, string][], required = true, help?: string): FormField => ({
    name,
    label,
    type: "select",
    required,
    help,
    options: options.map(([value, label]) => ({ value, label })),
  }),
  multi: (name: string, label: string, options: [string, string][], required = true, help?: string): FormField => ({
    name,
    label,
    type: "multiselect",
    required,
    help,
    options: options.map(([value, label]) => ({ value, label })),
  }),
  check: (name: string, label: string, required = false, help?: string): FormField => ({ name, label, type: "checkbox", required, help }),
  email: (name: string, label: string, required = true, help?: string): FormField => ({ name, label, type: "email", required, help }),
};

const LEVEL: [string, string][] = [
  ["undergraduate", "Undergraduate"],
  ["masters", "Master's"],
  ["phd", "PhD / doctoral"],
  ["faculty", "Faculty / staff research"],
  ["organisation", "Organisation or project"],
];

const CITATION: [string, string][] = [
  ["apa", "APA"],
  ["harvard", "Harvard"],
  ["mla", "MLA"],
  ["chicago", "Chicago"],
  ["vancouver", "Vancouver"],
  ["other", "Other / not sure"],
];

const SOFTWARE: [string, string][] = [
  ["spss", "SPSS"],
  ["stata", "Stata"],
  ["r", "R"],
  ["python", "Python"],
  ["excel", "Excel"],
  ["no_preference", "No preference"],
];

const contextStep = (description?: string): FormSchema["steps"][number] => ({
  id: "context",
  title: "Academic context",
  description,
  fields: [
    f.select("level", "Level of study or work", LEVEL),
    f.text("institution", "Institution or organisation", false),
    f.text("discipline", "Discipline or field", true, "For example: Social Work, Public Health, Accounting."),
  ],
});

// ---------- the catalogue ----------

export const CATALOGUE: ServiceWithForm[] = [
  // Research & academic support
  {
    slug: "proposal-development",
    name: "Research topic & proposal development",
    division: "research",
    summary: "Turn a broad interest into a researchable topic and a proposal your supervisor or funder can approve.",
    deliverables: ["Topic refinement session", "Structured proposal review with tracked comments", "Methodology and objectives check"],
    pricingModel: "quote",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Agreed in your quotation",
    formSchema: {
      steps: [
        contextStep(),
        {
          id: "brief",
          title: "Your proposal",
          fields: [
            f.select("stage", "Where are you now?", [
              ["idea", "I have an area of interest"],
              ["topic", "I have a topic"],
              ["draft", "I have a draft proposal"],
            ]),
            f.area("summary", "Describe your topic or research interest", true, "A few sentences is enough."),
            f.text("guidelines", "Required format or template", false, "For example: departmental template, funder call, word limit."),
          ],
        },
      ],
    },
  },
  {
    slug: "literature-review-support",
    name: "Literature review support",
    division: "research",
    summary: "Search strategy, source screening and structure for a literature review you write and own.",
    deliverables: ["Search strategy and keyword plan", "Screened reading list with notes", "Structural feedback on your draft"],
    pricingModel: "quote",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Agreed in your quotation",
    formSchema: {
      steps: [
        contextStep(),
        {
          id: "scope",
          title: "Scope",
          fields: [
            f.area("question", "Research question or review topic"),
            f.select("reviewType", "Type of review", [
              ["narrative", "Narrative / traditional"],
              ["systematic", "Systematic"],
              ["scoping", "Scoping"],
              ["not_sure", "Not sure"],
            ]),
            f.num("yearsBack", "How many years of literature should we cover?", false, 1, 50),
            f.select("citationStyle", "Citation style", CITATION, false),
          ],
        },
      ],
    },
  },
  {
    slug: "thesis-editing",
    name: "Thesis & dissertation editing",
    division: "research",
    summary: "Language, structure, consistency and referencing edits on a thesis or dissertation you have written.",
    deliverables: ["Tracked-changes edit of your document", "Referencing and formatting check", "Summary of recurring issues"],
    pricingModel: "quote",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Usually 5 to 15 business days, depending on length",
    formSchema: {
      steps: [
        contextStep(),
        {
          id: "document",
          title: "Your document",
          fields: [
            f.num("wordCount", "Approximate word count", true, 500, 200000),
            f.multi("editType", "What should we look at?", [
              ["language", "Grammar and language"],
              ["structure", "Structure and flow"],
              ["referencing", "Referencing and citations"],
              ["formatting", "Formatting to a template"],
            ]),
            f.select("citationStyle", "Citation style", CITATION),
            f.area("notes", "Anything your supervisor has flagged?", false),
          ],
        },
      ],
    },
  },

  // Data analysis
  {
    slug: "statistical-analysis",
    name: "Statistical data analysis",
    division: "data-analysis",
    summary: "Descriptive and inferential analysis of your data, with outputs, interpretation and the syntax to reproduce it.",
    deliverables: ["Cleaned analysis dataset", "Results tables and figures", "Interpretation write-up", "Syntax or script files"],
    pricingModel: "milestone",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Agreed in your quotation",
    formSchema: {
      steps: [
        contextStep(),
        {
          id: "data",
          title: "Your data",
          fields: [
            f.select("dataStatus", "Do you already have data?", [
              ["collected", "Yes, it's collected"],
              ["collecting", "Still collecting"],
              ["none", "Not yet"],
            ]),
            f.num("sampleSize", "Approximate sample size", false, 1, 10000000),
            f.multi("software", "Preferred software", SOFTWARE, false),
            f.area("objectives", "Research objectives or hypotheses", true, "Paste them as they appear in your proposal if you can."),
            f.check("needsInterpretation", "I'd like a written interpretation of the results"),
          ],
        },
      ],
    },
  },
  {
    slug: "survey-design",
    name: "Questionnaire & survey design",
    division: "data-analysis",
    summary: "Design or review a questionnaire so it measures what you need and produces data you can analyse.",
    deliverables: ["Questionnaire review or draft", "Coding frame", "Validity and reliability guidance"],
    pricingModel: "quote",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Agreed in your quotation",
    formSchema: {
      steps: [
        contextStep(),
        {
          id: "instrument",
          title: "Your instrument",
          fields: [
            f.select("start", "Starting point", [
              ["scratch", "Design from scratch"],
              ["review", "Review my draft questionnaire"],
              ["adapt", "Adapt an existing validated scale"],
            ]),
            f.select("mode", "How will it be administered?", [
              ["paper", "Paper"],
              ["online", "Online"],
              ["interview", "Interviewer-administered"],
              ["mixed", "Mixed"],
            ]),
            f.area("constructs", "What do you need to measure?"),
          ],
        },
      ],
    },
  },
  {
    slug: "data-cleaning",
    name: "Data cleaning & management",
    division: "data-analysis",
    summary: "Turn raw exports and spreadsheets into a documented, analysis-ready dataset.",
    deliverables: ["Cleaned dataset", "Codebook / data dictionary", "Log of every change made"],
    pricingModel: "quote",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Agreed in your quotation",
    formSchema: {
      steps: [
        {
          id: "dataset",
          title: "Your dataset",
          fields: [
            f.select("format", "Current format", [
              ["xlsx", "Excel / CSV"],
              ["spss", "SPSS (.sav)"],
              ["stata", "Stata (.dta)"],
              ["kobo", "KoboToolbox / ODK export"],
              ["other", "Other"],
            ]),
            f.num("rows", "Approximate number of rows (responses)", false, 1),
            f.num("columns", "Approximate number of variables (columns)", false, 1),
            f.area("issues", "Known problems with the data", false, "Missing values, duplicate entries, inconsistent coding…"),
          ],
        },
      ],
    },
  },

  // Scholarly publishing
  {
    slug: "book-publishing",
    name: "Book publishing: manuscript to print",
    division: "publishing",
    summary: "The full path for a book: editing, typesetting, cover, ISBN and barcode, printing and launch support.",
    deliverables: ["Edited manuscript", "Cover and interior design", "ISBN guidance and barcode", "Proof copy and print run", "Launch plan"],
    pricingModel: "milestone",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Typically 3 to 6 months, agreed at planning",
    formSchema: {
      steps: [
        {
          id: "book",
          title: "Your book",
          fields: [
            f.select("genre", "What kind of book is it?", [
              ["academic", "Academic text or monograph"],
              ["nonfiction", "Non-fiction"],
              ["fiction", "Fiction"],
              ["poetry", "Poetry"],
              ["children", "Children's"],
              ["other", "Other"],
            ]),
            f.select("stage", "Where is the book now?", [
              ["writing", "Still writing"],
              ["draft", "Draft finished"],
              ["edited", "Edited, needs design"],
              ["ready", "Ready to print"],
            ]),
            f.num("wordCount", "Approximate word count", false, 1000, 500000),
          ],
        },
        {
          id: "production",
          title: "Production",
          fields: [
            f.multi("needs", "What do you need?", [
              ["editing", "Editing & proofreading"],
              ["cover", "Cover design"],
              ["typesetting", "Typesetting"],
              ["isbn", "ISBN & barcode"],
              ["print", "Printing"],
              ["ebook", "Ebook"],
              ["marketing", "Marketing & distribution"],
            ]),
            f.num("copies", "How many printed copies, roughly?", false, 0, 100000),
            f.area("notes", "Anything else we should know?", false, "A launch date, a convocation, a conference…"),
          ],
        },
      ],
    },
  },
  {
    slug: "manuscript-editing",
    name: "Manuscript editing & proofreading",
    division: "publishing",
    summary: "Developmental, line and copy editing, then a final proofread of typeset pages.",
    deliverables: ["Editorial assessment", "Tracked-changes edit", "Final proofread"],
    pricingModel: "quote",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Agreed in your quotation",
    formSchema: {
      steps: [
        {
          id: "manuscript",
          title: "Your manuscript",
          fields: [
            f.num("wordCount", "Approximate word count", true, 500, 500000),
            f.select("level", "Level of edit", [
              ["developmental", "Developmental / structural"],
              ["line", "Line edit"],
              ["copy", "Copy edit"],
              ["proofread", "Proofread only"],
              ["not_sure", "Not sure, please advise"],
            ]),
            f.select("english", "Spelling convention", [
              ["british", "British English"],
              ["american", "American English"],
            ], false),
          ],
        },
      ],
    },
  },
  {
    slug: "typesetting-cover-design",
    name: "Typesetting & cover design",
    division: "publishing",
    summary: "Interior layout and a cover designed for the shelf, the phone screen and the thumbnail.",
    deliverables: ["Interior design and layout", "Front, spine and back cover", "Print-ready PDF and ebook files"],
    pricingModel: "quote",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Agreed in your quotation",
    formSchema: {
      steps: [
        {
          id: "design",
          title: "Design brief",
          fields: [
            f.multi("scope", "What should we design?", [
              ["cover", "Cover"],
              ["interior", "Interior / typesetting"],
              ["ebook", "Ebook formatting"],
            ]),
            f.select("trim", "Trim size", [
              ["a5", "A5 (148 × 210 mm)"],
              ["6x9", "6 × 9 in"],
              ["b5", "B5 (176 × 250 mm)"],
              ["not_sure", "Not sure, please advise"],
            ], false),
            f.num("pages", "Approximate page count", false, 1, 2000),
            f.area("look", "Describe the look you want", false, "Books you admire, colours, mood, anything to avoid."),
          ],
        },
      ],
    },
  },
  {
    slug: "isbn-barcode",
    name: "ISBN & barcode",
    division: "publishing",
    summary: "Guidance through ISBN application with the National Library of Nigeria, plus barcode artwork and copyright page.",
    deliverables: ["ISBN application guidance", "EAN-13 barcode artwork", "Copyright page and metadata"],
    pricingModel: "quote",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Depends on the National Library's processing time",
    formSchema: {
      steps: [
        {
          id: "isbn",
          title: "Your book",
          fields: [
            f.select("hasIsbn", "Do you already have an ISBN?", [
              ["yes", "Yes"],
              ["no", "No"],
            ]),
            f.multi("formats", "Which editions need one?", [
              ["paperback", "Paperback"],
              ["hardcover", "Hardcover"],
              ["ebook", "Ebook"],
            ]),
          ],
        },
      ],
    },
  },

  // DOI & identifiers
  {
    slug: "doi-registration",
    name: "DOI registration",
    division: "doi-identifiers",
    summary: "Register DOIs for articles, books, chapters, conference papers or datasets, with metadata prepared and checked.",
    deliverables: ["Metadata review and preparation", "DOI registration", "Resolution check and confirmation"],
    pricingModel: "fixed",
    basePriceKobo: 500000,
    currency: "NGN",
    turnaround: "2 business days after complete metadata",
    formSchema: {
      steps: [
        {
          id: "works",
          title: "What needs DOIs",
          fields: [
            f.select("contentType", "Type of work", [
              ["journal_article", "Journal articles"],
              ["book", "Books"],
              ["chapter", "Book chapters"],
              ["conference", "Conference papers"],
              ["dataset", "Datasets"],
            ]),
            f.num("count", "How many DOIs?", true, 1, 5000, "₦5,000 per DOI. Onboarding fees, taxes and discounts are confirmed in your quotation."),
            f.text("journalTitle", "Journal or series title", false),
            f.check("hasMetadata", "I have titles, authors, dates and URLs ready for every item"),
          ],
        },
      ],
    },
  },
  {
    slug: "researcher-identifiers",
    name: "ORCID & researcher profile setup",
    division: "doi-identifiers",
    summary: "Set up and tidy ORCID iDs and researcher profiles so your work is attributed to you correctly.",
    deliverables: ["ORCID setup or clean-up", "Publication list linked to your iD", "Profile checklist"],
    pricingModel: "quote",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Agreed in your quotation",
    formSchema: {
      steps: [
        {
          id: "profiles",
          title: "Profiles",
          fields: [
            f.num("people", "How many researchers?", true, 1, 1000),
            f.multi("profiles", "Which profiles?", [
              ["orcid", "ORCID"],
              ["scholar", "Google Scholar"],
              ["researchgate", "ResearchGate"],
              ["institutional", "Institutional repository"],
            ]),
          ],
        },
      ],
    },
  },

  // Journal infrastructure
  {
    slug: "journal-setup",
    name: "Journal platform setup",
    division: "journal-infrastructure",
    summary: "A journal website and submission system configured for your editorial workflow, with author guidelines and policies drafted.",
    deliverables: ["Journal website and submission system", "Editorial workflow configuration", "Author guidelines and policy pages", "Editor training session"],
    pricingModel: "milestone",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Agreed in your quotation",
    formSchema: {
      steps: [
        {
          id: "journal",
          title: "Your journal",
          fields: [
            f.text("journalTitle", "Journal title (or working title)"),
            f.select("status", "Is it already publishing?", [
              ["new", "New journal"],
              ["existing", "Existing journal moving platforms"],
            ]),
            f.text("owner", "Publisher or owning institution"),
            f.select("frequency", "Publication frequency", [
              ["annual", "Annual"],
              ["biannual", "Twice a year"],
              ["quarterly", "Quarterly"],
              ["continuous", "Continuous"],
              ["not_sure", "Not decided"],
            ], false),
            f.check("hasIssn", "The journal has an ISSN"),
          ],
        },
      ],
    },
  },
  {
    slug: "journal-production-support",
    name: "Journal production support",
    division: "journal-infrastructure",
    summary: "Issue-by-issue help with copyediting, typesetting, metadata and DOI deposit for accepted articles.",
    deliverables: ["Copyedited and typeset articles", "Article metadata", "DOI deposit (where registered)"],
    pricingModel: "quote",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Agreed per issue",
    formSchema: {
      steps: [
        {
          id: "issue",
          title: "The issue",
          fields: [
            f.text("journalTitle", "Journal title"),
            f.num("articles", "Articles per issue", true, 1, 500),
            f.multi("tasks", "What do you need?", [
              ["copyedit", "Copyediting"],
              ["typeset", "Typesetting"],
              ["metadata", "Metadata"],
              ["doi", "DOI deposit"],
            ]),
          ],
        },
      ],
    },
  },

  // Training
  {
    slug: "research-methods-training",
    name: "Research methods & data analysis training",
    division: "training",
    summary: "Hands-on workshops on research design, SPSS, Stata or R, and reporting results.",
    deliverables: ["Training plan agreed with you", "Facilitated sessions", "Materials and exercise files", "Certificates of attendance"],
    pricingModel: "quote",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Scheduled with you",
    formSchema: {
      steps: [
        {
          id: "training",
          title: "Training needs",
          fields: [
            f.select("audience", "Who is the training for?", [
              ["individual", "Just me"],
              ["group", "A group or cohort"],
              ["institution", "An institution or department"],
            ]),
            f.num("participants", "Number of participants", true, 1, 2000),
            f.select("delivery", "Delivery", [
              ["in_person", "In person (Port Harcourt)"],
              ["online", "Online"],
              ["on_site", "At our institution"],
            ]),
            f.multi("topics", "Topics", [
              ["design", "Research design"],
              ["spss", "SPSS"],
              ["stata", "Stata"],
              ["r", "R"],
              ["writing", "Academic writing"],
              ["publishing", "Publishing in journals"],
            ]),
          ],
        },
      ],
    },
  },
  {
    slug: "author-workshops",
    name: "Writing & publishing workshops",
    division: "training",
    summary: "Quarterly workshops on manuscript preparation, editing and marketing, plus peer writing groups.",
    deliverables: ["Workshop place(s)", "Session materials", "Access to a peer writing group"],
    pricingModel: "quote",
    basePriceKobo: null,
    currency: "NGN",
    turnaround: "Next scheduled workshop",
    formSchema: {
      steps: [
        {
          id: "workshop",
          title: "Workshop",
          fields: [
            f.num("seats", "How many places?", true, 1, 200),
            f.multi("interests", "What would help most?", [
              ["prep", "Manuscript preparation"],
              ["editing", "Self-editing"],
              ["marketing", "Marketing your book"],
              ["groups", "Joining a writing group"],
            ]),
          ],
        },
      ],
    },
  },
];

export function getCatalogueService(slug: string): ServiceWithForm | undefined {
  return CATALOGUE.find((s) => s.slug === slug);
}

export function servicesInDivision(division: Division): ServiceWithForm[] {
  return CATALOGUE.filter((s) => s.division === division);
}

/** Unit price for a DOI in kobo (₦5,000). The server quote is authoritative. */
export const DOI_UNIT_KOBO = 500000;
