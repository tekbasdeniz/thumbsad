import { describe, expect, it } from "vitest";
import { articleLanguages, articlePath, breadcrumbSchema, languageAlternates, localizedMetadata, localizedUrls, safeJsonLd } from "../src/lib/seo";

describe("technical SEO contracts", () => {
  it("keeps canonical URLs and hreflang reciprocal", () => {
    expect(localizedUrls("")).toEqual({ tr: "https://www.thumbsad.com/", en: "https://www.thumbsad.com/en" });
    expect(localizedMetadata("experiences", "en", "Experiences", "Descriptions").alternates).toEqual({
      canonical: "https://www.thumbsad.com/en/experiences",
      languages: languageAlternates("experiences"),
    });
  });
  it("canonicalizes blog paths using the authored date and escaped slug", () => {
    expect(articlePath({ slug: "my article ", publishedAt: "2026-12-21T00:00:00Z" })).toBe("insights/2026/12/21/my%20article");
    expect(articlePath({ slug: "missing-date" })).toBeNull();
  });
  it("does not advertise or index a missing translation", () => {
    const available = articleLanguages({ hasTR: true, hasEN: false });
    expect(languageAlternates("insights/post", available)).toEqual({
      "tr-TR": "https://www.thumbsad.com/insights/post",
      "x-default": "https://www.thumbsad.com/insights/post",
    });
    const meta = localizedMetadata("insights/post", "en", "Fallback", "Fallback", { available });
    expect(meta.robots).toEqual({ index: false, follow: true });
    expect(meta.alternates?.languages).toBeUndefined();
  });
  it("uses actual page hierarchy and escapes JSON-LD", () => {
    expect(breadcrumbSchema("en", [{ name: "Insights", path: "insights" }]).itemListElement[1].item).toBe("https://www.thumbsad.com/en/insights");
    expect(safeJsonLd({ title: "</script>" })).not.toContain("<");
  });
});
