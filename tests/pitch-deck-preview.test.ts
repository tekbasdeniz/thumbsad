// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/pitch-deck-review/route";
import { GET } from "@/app/api/pitch-deck-review/sample/route";
import { pitchDeckEventParams, previewMeasurementId } from "@/lib/pitch-deck-analytics";
import { samplePitchDeckPdf } from "@/lib/pitch-deck-preview";

const origin = "https://preview.example.com";

function application(email = "founder@example.com", sample = samplePitchDeckPdf()) {
  const data = new FormData();
  const fields = {
    name: "Example Founder", startup: "SlotFill", email, stage: "pre-seed",
    audience: "demo-day", pitchDate: "2027-01-22", demo: "https://example.com/demo",
    hypothesis: "A fictional test hypothesis",
  };
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  data.set("deck", new File([sample], "sample.pdf", { type: "application/pdf" }));
  return data;
}

async function request(body = application(), from = origin) {
  const resource = `${origin}/api/pitch-deck-review`;
  const serialized = new Request(resource, { method: "POST", body });
  const bytes = await serialized.arrayBuffer();
  const headers = new Headers(serialized.headers);
  headers.set("content-length", String(bytes.byteLength));
  headers.set("origin", from);
  return new Request(resource, { method: "POST", headers, body: bytes });
}

afterEach(() => vi.unstubAllEnvs());

describe("Pitch Deck preview requests", () => {
  it("serves and accepts the fictional PDF without returning submitted data", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(GET().headers.get("content-type")).toBe("application/pdf");
    const result = await POST(await request());
    expect(result.status).toBe(200);
    expect(await result.json()).toEqual({ success: true, preview: true });
  });

  it("keeps the route and sample disabled in production", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    expect((await POST(await request())).status).toBe(404);
    expect(GET().status).toBe(404);
  });

  it("rejects non-example addresses, a modified PDF and cross-origin submission", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect((await POST(await request(application("founder@business.test")))).status).toBe(422);
    const altered = samplePitchDeckPdf();
    altered[20] ^= 1;
    expect((await POST(await request(application(undefined, altered)))).status).toBe(422);
    expect((await POST(await request(application(), "https://another.example"))).status).toBe(403);
  });

  it("rejects a missing brief before acknowledging an application", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    const body = application();
    body.delete("hypothesis");
    expect((await POST(await request(body))).status).toBe(400);
  });
});

describe("Pitch Deck preview Google Analytics", () => {
  it("packages the view event with the fixed item and excludes submitted fields", () => {
    expect(pitchDeckEventParams("view_item", "tr")).toMatchObject({
      currency: "TRY",
      value: 4900,
      debug_mode: true,
      items: [{ item_id: "thumbsad_pitch_deck_gtm_review", price: 4900, quantity: 1 }],
    });
    expect(pitchDeckEventParams("generate_lead", "en")).toEqual({
      form_id: "pitch_deck_gtm_review", language: "en", debug_mode: true,
    });
  });

  it("rejects the production stream and malformed test IDs", () => {
    expect(previewMeasurementId("G-MM1PQ30MY0")).toBeUndefined();
    expect(previewMeasurementId(undefined)).toBeUndefined();
    expect(previewMeasurementId("G-example<script>")).toBeUndefined();
    expect(previewMeasurementId("G-TEST1234")).toBe("G-TEST1234");
  });
});
