import { SERVICES } from "@/data/content";
import { DIVISIONS } from "@/data/catalogue";
import type { ShelfItem } from "./Shelf";

/** Lower case, keeping initials. */
const lower = (name: string) => name.toLowerCase().replace(/\b(isbn|doi|ai)\b/g, (x) => x.toUpperCase());

/** The nine author services, as on the original site. */
export const AUTHOR_SHELF: ShelfItem[] = SERVICES.map((s) => ({
  ...s,
  href: `/services#${s.slug}`,
  linkLabel: `More on ${lower(s.spine)}`,
}));

/** The six divisions of the platform. */
export const DIVISION_SHELF: ShelfItem[] = DIVISIONS.map((d) => ({
  slug: d.slug,
  spine: d.spine,
  name: d.name,
  summary: d.summary,
  includes: d.forWhom,
  tone: d.tone,
  h: d.h,
  w: d.w,
  href: `/services/${d.slug}`,
  linkLabel: `Explore ${lower(d.name)}`,
}));
