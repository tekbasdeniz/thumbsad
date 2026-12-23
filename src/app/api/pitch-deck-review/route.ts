import { intakeConfig, savePitchDeckApplication } from "@/lib/pitch-deck-intake";
import { isPitchDeckPreview, isPitchDeckProduction, MAX_PITCH_DECK_BYTES, samplePitchDeckPdf } from "@/lib/pitch-deck-preview";

const MAX_REQUEST_BYTES = MAX_PITCH_DECK_BYTES + 32_000;
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const response = (status: number, preview: boolean, extra: Record<string, unknown> = {}) => Response.json(
  { success: status === 200, preview, ...extra },
  { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } },
);

export async function POST(request: Request) {
  const preview = isPitchDeckPreview();
  if (!preview && !isPitchDeckProduction()) return response(404, preview);
  const config = intakeConfig();
  if (!preview && !config) return response(503, preview, { code: "intake_unavailable" });
  if (request.headers.get("origin") !== new URL(request.url).origin) return response(403, preview);
  const length = Number(request.headers.get("content-length"));
  if (!Number.isSafeInteger(length) || length < 1) return response(411, preview, { code: "invalid_body" });
  if (length > MAX_REQUEST_BYTES || (preview && length > 64 * 1024)) {
    return response(413, preview, { code: "file_size" });
  }
  if (!request.headers.get("content-type")?.startsWith("multipart/form-data;")) {
    return response(415, preview, { code: "invalid_body" });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return response(400, preview, { code: "invalid_body" });
  }
  const text = (name: string, max: number): string => {
    const value = form.get(name);
    return typeof value === "string" && value.trim().length <= max ? value.trim() : "";
  };
  const brief = {
    name: text("name", 100), startup: text("startup", 100), email: text("email", 180),
    stage: text("stage", 20), audience: text("audience", 20), pitchDate: text("pitchDate", 10),
    demo: text("demo", 250), hypothesis: text("hypothesis", 500), language: text("language", 2),
  };
  if (!brief.name || !brief.startup || !brief.hypothesis ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(brief.email) ||
      !["pre-seed", "seed", "other"].includes(brief.stage) ||
      !["demo-day", "investor"].includes(brief.audience) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(brief.pitchDate)) {
    return response(400, preview, { code: "invalid_brief" });
  }

  let demo: URL;
  try {
    demo = new URL(brief.demo);
  } catch {
    return response(400, preview, { code: "invalid_brief" });
  }
  if (demo.protocol !== "https:" || demo.username || demo.password) {
    return response(400, preview, { code: "invalid_brief" });
  }

  const id = text("submissionId", 36);
  const deck = form.get("deck");
  if (!(deck instanceof File) || deck.type !== "application/pdf" || deck.size < 12 ||
      deck.size > MAX_PITCH_DECK_BYTES) return response(422, preview, { code: "invalid_file" });
  const bytes = Buffer.from(await deck.arrayBuffer());

  if (preview) {
    const expected = samplePitchDeckPdf();
    const sampleBrief = brief.email === "founder@example.com" && demo.hostname === "example.com";
    if (!sampleBrief || !bytes.equals(expected)) return response(422, preview, { code: "sample_only" });
    if (!config) return response(200, true);
  } else {
    if (form.get("privacyAcknowledged") !== "on" || form.get("deckLimit") !== "on" ||
        !["tr", "en"].includes(brief.language)) return response(400, false, { code: "invalid_brief" });
    if (bytes.subarray(0, 5).toString() !== "%PDF-" ||
        !bytes.subarray(-1024).toString().trimEnd().endsWith("%%EOF")) {
      return response(422, false, { code: "invalid_file" });
    }
  }

  if (!config || !UUID.test(id)) return response(400, preview, { code: "invalid_brief" });
  try {
    await savePitchDeckApplication(config, {
      id, mode: preview ? "qa" : "live", brief, pdf: bytes.toString("base64"),
    });
    return response(200, preview, { id, stored: true });
  } catch {
    return response(502, preview, { code: "storage_unavailable" });
  }
}
