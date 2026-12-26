import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import SanityContent from "@/components/SanityContent";

afterEach(cleanup);

describe("insight article heading semantics", () => {
  it("keeps only the article title as H1 and preserves CMS heading styling", () => {
    const value = [
      { _type: "block", _key: "one", style: "h1", children: [{ _type: "span", _key: "s1", text: "Section", marks: [] }], markDefs: [] },
      { _type: "block", _key: "two", style: "h2", children: [{ _type: "span", _key: "s2", text: "Another section", marks: [] }], markDefs: [] },
    ];
    const view = render(<article><h1>Article title</h1><SanityContent value={value} /></article>);
    expect(view.container.querySelectorAll("h1")).toHaveLength(1);
    expect(view.getByRole("heading", { name: "Section", level: 2 }).className).toBe("text-3xl md:text-4xl font-bold text-gray-900 mt-10 mb-4");
    expect(view.getByRole("heading", { name: "Another section", level: 2 }).className).toBe("text-2xl md:text-3xl font-bold text-gray-900 mt-8 mb-4");
  });
});
