import { notFound, permanentRedirect } from "next/navigation";
import { articlePath } from "@/lib/seo";
import { client } from "@/sanity/lib/client";
import { getLocalizedPostBySlugQuery } from "@/sanity/lib/queries";

export const revalidate = 60;

// Old /news/:slug URLs redirect here via next.config.ts.
export default async function LegacyInsight({ params }: { params: Promise<{ year: string }> }) {
  const { year: slug } = await params;
  const post = await client.fetch(getLocalizedPostBySlugQuery, { lang: "en", slug });
  const path = post && articlePath(post);
  if (!path) notFound();
  permanentRedirect(`/en/${path}`);
}
