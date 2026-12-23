// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/pitch-deck-review/payment-status/route";
import { pitchDeckEventParams } from "@/lib/pitch-deck-analytics";

const origin = "https://thumbsad.example.com";
const reference = "29d04dd4-dd11-4e33-8db2-7f1c8262c91e";
const checkout = "https://www.paytr.com/link/Fictional";

function request(id = reference, from = origin) {
  const body = JSON.stringify({ reference: id });
  return new Request(`${origin}/api/pitch-deck-review/payment-status`, {
    method: "POST",
    headers: { origin: from, "content-type": "application/json", "content-length": String(body.length) },
    body,
  });
}

function configure(environment: "production" | "preview" = "production") {
  vi.stubEnv("VERCEL_ENV", environment);
  vi.stubEnv("PITCH_DECK_PUBLIC_PAGE", "true");
  vi.stubEnv("PITCH_DECK_INTAKE_URL", "https://script.google.com/macros/s/Fictional_Test_Only/exec");
  vi.stubEnv("PITCH_DECK_INTAKE_KEY", "f".repeat(64));
  vi.stubEnv("PITCH_DECK_PAYTR_URL", checkout);
  const approval = vi.fn(async (_url: URL, _init: RequestInit) => Response.json({ success: true, id: reference, approved: true }));
  vi.stubGlobal("fetch", approval);
  return approval;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("releases the PayTR URL only for an exactly matched, approved production reference", async () => {
  const approval = configure();
  approval.mockResolvedValueOnce(Response.json({ success: true, id: reference, approved: false }));
  expect(await (await POST(request())).json()).toEqual({ approved: false });
  approval.mockResolvedValueOnce(Response.json({ success: true, id: "other", approved: true }));
  expect((await POST(request())).status).toBe(502);

  const result = await POST(request());
  expect(result.headers.get("cache-control")).toBe("no-store");
  expect(await result.json()).toEqual({ approved: true, url: checkout });
  expect(JSON.parse(String(approval.mock.calls[2][1].body))).toEqual({
    id: reference, mode: "live", action: "payment_status", key: "f".repeat(64),
  });
});

it("uses the isolated QA folder and an in-page checkout in previews", async () => {
  const approval = configure("preview");
  expect(await (await POST(request())).json()).toEqual({ approved: true, url: "#payment" });
  expect(JSON.parse(String(approval.mock.calls[0][1].body)).mode).toBe("qa");
});

it("blocks other origins, malformed references and unconfigured destinations before looking up an approval", async () => {
  const approval = configure();
  expect((await POST(request(reference, "https://another.example"))).status).toBe(403);
  expect((await POST(request("not-a-reference"))).status).toBe(400);
  vi.stubEnv("PITCH_DECK_PAYTR_URL", "https://another.example/link/Fictional");
  expect((await POST(request())).status).toBe(503);
  expect(approval).not.toHaveBeenCalled();
});

it("reports checkout intent with one package and no application data", () => {
  expect(pitchDeckEventParams("begin_checkout", "tr", false)).toEqual({
    form_id: "pitch_deck_gtm_review", language: "tr", currency: "TRY", value: 4900,
    items: [{ item_id: "thumbsad_pitch_deck_gtm_review", item_name: "Pitch Deck & GTM Review", price: 4900, quantity: 1 }],
  });
});
