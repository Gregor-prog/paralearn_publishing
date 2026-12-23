import type { Metadata } from "next";
import { DEFAULT_DESCRIPTION, SITE_NAME } from "./site";

/** Per-page metadata with canonical URL and Open Graph, relative to metadataBase. */
export function pageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  image = "/favicon.jpg",
}: {
  title?: string;
  description?: string;
  path: string;
  image?: string;
}): Metadata {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | Book publishing in Port Harcourt, Nigeria`;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: { title: fullTitle, description, url: path, images: [image], type: "website", siteName: SITE_NAME, locale: "en_NG" },
  };
}

export const PRIVATE_METADATA: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};
