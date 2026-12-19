import type { Metadata } from "next";
import { buildAbsoluteUrl, SITE_CONFIG } from "@/data/site";

export interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  image: string;
  imageAlt: string;
  absoluteTitle?: boolean;
  noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
  absoluteTitle = false,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const canonicalUrl = buildAbsoluteUrl(path);
  const ogImageUrl = buildAbsoluteUrl(image);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.wordmark,
      type: "website",
      images: [
        {
          url: ogImageUrl,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}
