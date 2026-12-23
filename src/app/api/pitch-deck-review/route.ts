import { isPitchDeckPreview, samplePitchDeckPdf } from "@/lib/pitch-deck-preview";

const MAX_BYTES = 64 * 1024;
const response = (status: number, code?: string) => Response.json(
  { success: status === 200, preview: true, ...(code ? { code } : {}) },
  { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } },
);

export async function POST(request: Request) {
  if (!isPitchDeckPreview()) return response(404);
  if (request.headers.get("origin") !== new URL(request.url).origin) return response(403);
  const length = Number(request.headers.get("content-length"));
  if (!Number.isSafeInteger(length) || length < 1) return response(411, "invalid_body");
  if (length > MAX_BYTES) return response(413, "sample_only");
  if (!request.headers.get("content-type")?.startsWith("multipart/form-data;")) {
    return response(415, "invalid_body");
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return response(400, "invalid_body");
  }
  const required = (key: string, max: number): string => {
    const value = form.get(key);
    return typeof value === "string" && value.trim().length <= max ? value.trim() : "";
  };
  if (!required("name", 100) || !required("startup", 100) || !required("hypothesis", 500) ||
      !["pre-seed", "seed", "other"].includes(required("stage", 20)) ||
      !["demo-day", "investor"].includes(required("audience", 20)) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(required("pitchDate", 10))) {
    return response(400, "invalid_brief");
  }
  if (!/^[a-z0-9._+-]+@example\.(com|org|net)$/i.test(required("email", 180))) {
    return response(422, "sample_only");
  }
  let demo: URL;
  try {
    demo = new URL(required("demo", 250));
  } catch {
    return response(400, "invalid_brief");
  }
  if (demo.protocol !== "https:" || demo.hostname !== "example.com" || demo.username || demo.password) {
    return response(422, "sample_only");
  }
  const deck = form.get("deck");
  const expected = samplePitchDeckPdf();
  if (!(deck instanceof File) || deck.type !== "application/pdf" || deck.size !== expected.byteLength) {
    return response(422, "sample_only");
  }
  const bytes = new Uint8Array(await deck.arrayBuffer());
  if (!expected.every((value, index) => bytes[index] === value)) return response(422, "sample_only");

  // Preview acknowledgement. No applicant, file, recipient or payment data is persisted.
  return response(200);
}
