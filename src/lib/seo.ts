import type { Metadata } from "next";

export const SITE_URL = "https://www.thumbsad.com";
export const POLICY_SLUGS = ["cookie-policy", "privacy-policy", "terms-of-use", "data-protection-privacy", "distance-sales-and-refund", "disclaimer", "copyright-trademark-notice"] as const;
export type Lang = "tr" | "en";

export function localizedUrls(path: string) {
  const suffix = path ? `/${path.replace(/^\/+|\/+$/g, "")}` : "";
  return { tr: `${SITE_URL}${suffix || "/"}`, en: `${SITE_URL}/en${suffix}` };
}

export function languageAlternates(path: string, available: Lang[] = ["tr", "en"]) {
  const urls = localizedUrls(path);
  return {
    ...(available.includes("tr") ? { "tr-TR": urls.tr } : {}),
    ...(available.includes("en") ? { "en": urls.en } : {}),
    "x-default": available.includes("tr") ? urls.tr : urls.en,
  };
}

export function localizedMetadata(path: string, lang: Lang, title: string, description: string, options: { available?: Lang[]; image?: string | null; article?: boolean; publishedAt?: string; updatedAt?: string; index?: boolean } = {}): Metadata {
  const canonical = localizedUrls(path)[lang];
  const image = options.image || `${SITE_URL}/images/thumbsad-logo.webp`;
  const available = options.available || ["tr", "en"];
  const index = options.index ?? available.includes(lang);
  return {
    title, description,
    alternates: { canonical, ...(index ? { languages: languageAlternates(path, available) } : {}) },
    ...(!index ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title, description, url: canonical, siteName: "ThumbsAd", locale: lang === "tr" ? "tr_TR" : "en_US",
      images: [{ url: image }], ...(options.article ? { type: "article", publishedTime: options.publishedAt, modifiedTime: options.updatedAt } : { type: "website" }),
    },
    twitter: { card: options.image ? "summary_large_image" : "summary", title, description, images: [image] },
  };
}

export function articlePath(post: { slug?: string; publishedAt?: string; _createdAt?: string }): string | null {
  const slug = post.slug?.trim();
  const date = new Date(post.publishedAt || post._createdAt || "");
  if (!slug || Number.isNaN(date.getTime())) return null;
  return `insights/${date.toISOString().slice(0,10).replaceAll("-", "/")}/${encodeURIComponent(slug)}`;
}

export function articleLanguages(post: { hasTR?: boolean; hasEN?: boolean }): Lang[] {
  const langs: Lang[] = [];
  if (post.hasTR) langs.push("tr");
  if (post.hasEN) langs.push("en");
  return langs;
}

export function safeJsonLd(data: Record<string, unknown>) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function breadcrumbSchema(lang: Lang, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [{ name: lang === "tr" ? "Ana Sayfa" : "Home", path: "" }, ...items].map((item, i) => ({
      "@type": "ListItem", position: i + 1, name: item.name, item: localizedUrls(item.path)[lang],
    })),
  };
}
