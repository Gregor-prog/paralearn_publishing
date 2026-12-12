import type { StaticImageData } from "next/image";
import { images } from "./content";

export interface Post {
  id: number;
  category: string;
  title: string;
  summary: string;
  image: StaticImageData;
  author: string;
  date: string;
  readTime: string;
}

export const BLOG_POSTS: Post[] = [
  {
    id: 1,
    category: "Writing Tips",
    title: "Manuscript to Market: 7 Steps Every First-Time Author Should Know",
    summary: "A clear look at what actually happens between finishing your draft and holding your printed book.",
    image: images.bookStatistics,
    author: "Akinwamide Favour",
    date: "June 2026",
    readTime: "6 min read",
  },
  {
    id: 2,
    category: "Publishing Trends",
    title: "How AI Tools Speed Up Editing, Without Replacing Your Voice",
    summary: "Where AI genuinely helps your manuscript, and where a human editor still matters most.",
    image: images.bookAiPr,
    author: "Evander Ikechukwu",
    date: "May 2026",
    readTime: "5 min read",
  },
  {
    id: 3,
    category: "Writing Tips",
    title: "Building a Reader Community Before Your Book Launches",
    summary: "Why the mastermind groups and writing circles you join now shape your launch later.",
    image: images.authorPortrait,
    author: "Faith Olowodunoye",
    date: "May 2026",
    readTime: "4 min read",
  },
  {
    id: 4,
    category: "Publishing Trends",
    title: "Pricing Your Book: A Beginner's Guide",
    summary: "A practical starting point for setting a price that respects your work and your reader.",
    image: images.bookDeviance,
    author: "Taiwo Ade-Onojobi",
    date: "April 2026",
    readTime: "7 min read",
  },
  {
    id: 5,
    category: "Author Spotlights",
    title: "Author Spotlight: From First Draft to First Print Run",
    summary: "One author's path through editing, design and marketing with the Parakletus team.",
    image: images.bookDisaster,
    author: "Faith Olowodunoye",
    date: "April 2026",
    readTime: "8 min read",
  },
  {
    id: 6,
    category: "Writing Tips",
    title: "SOP Letters vs. Book Manuscripts: Two Different Kinds of Writing",
    summary: "What changes, and what doesn't, when you move from personal statements to long-form writing.",
    image: images.bookStatistics,
    author: "Edwin Omorowa",
    date: "March 2026",
    readTime: "5 min read",
  },
];

export const CATEGORIES = ["All", "Writing Tips", "Publishing Trends", "Author Spotlights"];
