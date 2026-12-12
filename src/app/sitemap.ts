import type { MetadataRoute } from "next";
import { CATALOGUE, DIVISIONS } from "@/data/catalogue";
import { POLICY_KEYS } from "@/data/policies";
import { BLOG_POSTS } from "@/data/posts";
import { SITE_URL } from "@/lib/site";

/** Public pages only. Portal, staff and auth routes are never listed (and are disallowed in robots.txt). */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${SITE_URL}${path}`;
  const page = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly") => ({
    url: url(path),
    priority,
    changeFrequency,
  });
  return [
    page("/", 1.0, "weekly"),
    page("/services", 0.9, "weekly"),
    ...DIVISIONS.map((d) => page(`/services/${d.slug}`, 0.8)),
    ...CATALOGUE.map((s) => page(`/services/${s.slug}`, 0.7)),
    page("/doi", 0.8),
    page("/institutions", 0.8),
    page("/request", 0.7),
    page("/about", 0.7),
    page("/contact", 0.7),
    page("/blog", 0.6, "weekly"),
    ...BLOG_POSTS.map((p) => page(`/article?id=${p.id}`, 0.5)),
    page("/barcode-gen", 0.6),
    ...POLICY_KEYS.map((k) => page(`/policies/${k}`, 0.3, "yearly")),
  ];
}
