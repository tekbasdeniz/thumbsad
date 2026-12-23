// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/pitch-deck-review/route";
import { GET } from "@/app/api/pitch-deck-review/sample/route";
import { pitchDeckEventParams, previewMeasurementId } from "@/lib/pitch-deck-analytics";
import { samplePitchDeckPdf } from "@/lib/pitch-deck-preview";

const origin = "https://preview.example.com";
const submissionId = "29d04dd4-dd11-4e33-8db2-7f1c8262c91e";

function application(email = "founder@example.com", sample = samplePitchDeckPdf()) {
  const data = new FormData();
  const fields = {
    name: "Example Founder", startup: "SlotFill", email, stage: "pre-seed",
    audience: "demo-day", pitchDate: "2027-01-22", demo: "https://example.com/demo",
    submissionId, language: "tr", privacyAcknowledged: "on", deckLimit: "on",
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

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Pitch Deck preview requests", () => {
  it("serves and accepts the fictional PDF without returning submitted data", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(GET().headers.get("content-type")).toBe("application/pdf");
    const result = await POST(await request());
    expect(result.status).toBe(200);
    expect(await result.json()).toEqual({ success: true, preview: true });
  });

  it("fails closed for production submissions without a storage destination", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("PITCH_DECK_PUBLIC_PAGE", "true");
    vi.stubEnv("PITCH_DECK_INTAKE_URL", undefined);
    vi.stubEnv("PITCH_DECK_INTAKE_KEY", undefined);
    expect((await POST(await request())).status).toBe(503);
    expect(GET().status).toBe(200);
  });

  it("requires an exact storage acknowledgement and keeps the QA destination separate", async () => {
    vi.stubEnv("PITCH_DECK_INTAKE_URL", "https://script.google.com/macros/s/Fictional_Test_Only/exec");
    vi.stubEnv("PITCH_DECK_INTAKE_KEY", "f".repeat(64));
    const save = vi.fn(async (_url: URL, init: RequestInit) => {
      void init;
      return Response.json({ success: true, id: submissionId });
    });
    vi.stubGlobal("fetch", save);
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("PITCH_DECK_PUBLIC_PAGE", "true");
    expect(await (await POST(await request())).json()).toEqual({
      success: true, preview: false, id: submissionId, stored: true,
    });
    expect(JSON.parse(String(save.mock.calls[0][1].body)).mode).toBe("live");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect((await POST(await request())).status).toBe(200);
    expect(JSON.parse(String(save.mock.calls[1][1].body)).mode).toBe("qa");
    save.mockResolvedValueOnce(Response.json({ success: true, id: "unrelated" }));
    expect((await POST(await request())).status).toBe(502);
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
    expect(pitchDeckEventParams("generate_lead", "tr", false)).not.toHaveProperty("debug_mode");
  });
});
