import type { MetadataRoute } from "next";
import { allEducations } from "@/data/educations";
import { client } from "@/sanity/lib/client";
import { getAllPostPathsQuery } from "@/sanity/lib/queries";
import { articlePath, articleLanguages, languageAlternates, localizedUrls, POLICY_SLUGS } from "@/lib/seo";

export const revalidate = 3600;
type PostPath = { slug?: string; publishedAt?: string; _createdAt?: string; _updatedAt?: string; hasTR?: boolean; hasEN?: boolean };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["", "about", "capabilities", "insights", "educations", "contact", "experiences",
    ...POLICY_SLUGS.map(slug => `policies/${slug}`),
    ...allEducations.map(education => `educations/${education.slug}`)];
  const entries: MetadataRoute.Sitemap = [...new Set(paths)].flatMap(path => {
    const urls = localizedUrls(path);
    const alternates = { languages: languageAlternates(path) };
    return [{ url: urls.tr, alternates }, { url: urls.en, alternates }];
  });
  try {
    const posts = await client.fetch<PostPath[]>(getAllPostPathsQuery);
    for (const post of posts || []) {
      const path = articlePath(post);
      if (!path) continue;
      const languages = articleLanguages(post);
      const urls = localizedUrls(path);
      const alternates = { languages: languageAlternates(path, languages) };
      const date = new Date(post._updatedAt || post.publishedAt || post._createdAt || "");
      for (const lang of languages) entries.push({ url: urls[lang], alternates, ...(Number.isNaN(date.getTime()) ? {} : { lastModified: date }) });
    }
  } catch (error) {
    console.error("Could not fetch Sanity posts for sitemap:", error);
  }
  return [...new Map(entries.map(entry => [entry.url, entry])).values()];
}
