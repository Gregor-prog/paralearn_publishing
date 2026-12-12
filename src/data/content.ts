import type { StaticImageData } from "next/image";
import bookAiPr from "@/assets/press/book-ai-pr.webp";
import bookStatistics from "@/assets/press/book-statistics.webp";
import bookDeviance from "@/assets/press/book-social-deviance.webp";
import bookDisaster from "@/assets/press/book-disaster-victims.webp";
import authorPortrait from "@/assets/press/author-portrait.webp";

export const images = { bookAiPr, bookStatistics, bookDeviance, bookDisaster, authorPortrait };

export type SpineTone = "cloth" | "brand" | "bright" | "muted" | "tint" | "ink" | "paper" | "proof";

export interface AuthorService {
  slug: string;
  spine: string;
  name: string;
  summary: string;
  includes: string[];
  tone: SpineTone;
  h: number;
  w: number;
}

export interface Book {
  img: StaticImageData;
  title: string;
  meta: string;
  alt: string;
}

export { CONTACT_EMAIL } from "@/lib/site";

/** Services, in the order an author meets them. Each one is a spine on the shelf. */
export const SERVICES: AuthorService[] = [
  {
    slug: "coaching",
    spine: "Author Coaching",
    name: "One-on-one author coaching",
    summary: "A named person on our team who knows your book, your goals and your deadline, and stays with you from the first call to launch day.",
    includes: ["Manuscript and goals consultation", "A publishing plan with clear milestones", "Direct line to your editor"],
    tone: "cloth", h: 92, w: 66,
  },
  {
    slug: "editing",
    spine: "Editing & Proofreading",
    name: "Editing & proofreading",
    summary: "Structure first, sentences second. We fix pacing, argument and flow before polishing every line, then proofread the final pages.",
    includes: ["Developmental and structural edit", "Line and copy edit", "Final proofread of typeset pages"],
    tone: "brand", h: 100, w: 74,
  },
  {
    slug: "cover-design",
    spine: "Cover Design",
    name: "Cover design",
    summary: "A cover signals genre and quality before anyone reads a word. Ours are designed for the shelf, the phone screen and the thumbnail.",
    includes: ["Front, spine and back cover", "Concepts and revisions", "Print and ebook files"],
    tone: "proof", h: 80, w: 58,
  },
  {
    slug: "typesetting",
    spine: "Typesetting",
    name: "Typesetting & interior layout",
    summary: "Fonts, margins, chapter openings and tables set so the book is comfortable to read, from novels to data-heavy academic texts.",
    includes: ["Interior design and layout", "Tables, figures and references", "Print-ready PDF and ebook"],
    tone: "tint", h: 86, w: 60,
  },
  {
    slug: "isbn",
    spine: "ISBN & Barcode",
    name: "ISBN & barcode",
    summary: "We guide you through getting ISBNs from the National Library of Nigeria and produce the barcode for your back cover.",
    includes: ["ISBN application guidance", "EAN-13 barcode artwork", "Copyright page and metadata"],
    tone: "paper", h: 74, w: 54,
  },
  {
    slug: "print",
    spine: "Print & Publish",
    name: "Printing & publishing",
    summary: "Physical and digital editions produced and checked, from a short first run to ebook files ready for online stores.",
    includes: ["Paperback and hardcover printing", "Ebook conversion", "Proof copy before the full run"],
    tone: "ink", h: 96, w: 70,
  },
  {
    slug: "marketing",
    spine: "Marketing & Distribution",
    name: "Marketing & distribution",
    summary: "A launch plan that starts before your book is out, and channels that put it in front of the readers it was written for.",
    includes: ["Launch plan and campaign", "Online and bookstore distribution", "Press, events and social media"],
    tone: "bright", h: 90, w: 72,
  },
  {
    slug: "workshops",
    spine: "Workshops",
    name: "Workshops & writing communities",
    summary: "Quarterly training on manuscript prep, editing and marketing, plus peer groups and mastermind sessions that keep you writing.",
    includes: ["Quarterly workshops", "Peer writing groups", "Mastermind sessions"],
    tone: "muted", h: 82, w: 60,
  },
  {
    slug: "ai-tools",
    spine: "AI-Assisted Tools",
    name: "AI-assisted publishing tools",
    summary: "Technology that speeds up the slow parts of publishing, like formatting checks and research, without writing your manuscript for you.",
    includes: ["Faster formatting and checks", "Research and outline support", "Your words stay yours"],
    tone: "cloth", h: 76, w: 56,
  },
];

/** How a book moves through the press. */
export const STEPS = [
  { ch: "I", title: "Plan", out: "A plan", desc: "We talk through your goals, your readers and the scope of the manuscript, then agree on a schedule." },
  { ch: "II", title: "Write & edit", out: "A clean manuscript", desc: "Our editors work through structure, then sentences, with you approving every change." },
  { ch: "III", title: "Design", out: "Cover & interior", desc: "Cover, layout and typesetting that fit your book's voice and its genre." },
  { ch: "IV", title: "Print & publish", out: "Finished copies", desc: "Physical and digital editions produced, proofed and ready for readers." },
  { ch: "V", title: "Market & distribute", out: "Readers", desc: "We promote the book and put it in the channels where its readers already are." },
];

/** Recent books (real mockups supplied by the press). */
export const BOOKS: Book[] = [
  { img: bookAiPr, title: "AI-Powered PR", meta: "Non-fiction · Business", alt: "Two copies of AI-Powered PR, a violet cover with a glowing ring, on a violet backdrop" },
  { img: bookStatistics, title: "Advanced Statistical Methods in Social Work", meta: "Academic · Paperback", alt: "Advanced Statistical Methods in Social Work standing on a white table beside lavender" },
  { img: bookDeviance, title: "Social Deviance and Social Organisations", meta: "Academic · Paperback", alt: "Social Deviance and Social Organisations lying on linen next to a white calla lily" },
  { img: bookDisaster, title: "Social Work with Disaster Victims", meta: "Academic · Paperback", alt: "Social Work with Disaster Victims on a kitchen counter with oranges and a cactus" },
];

export const GENRES = ["Fiction", "Non-fiction", "Academic texts", "Research papers", "Statements of purpose", "First books"];
