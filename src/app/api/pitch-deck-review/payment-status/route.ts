import { configuredPaytrLink, intakeConfig, lookupPitchDeckApproval } from "@/lib/pitch-deck-intake";
import { isPitchDeckPreview, isPitchDeckProduction } from "@/lib/pitch-deck-preview";

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const respond = (status: number, body: Record<string, unknown>) => Response.json(body, {
  status,
  headers: {
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
    "X-Robots-Tag": "noindex, nofollow",
  },
});

export async function POST(request: Request) {
  const preview = isPitchDeckPreview();
  if (!preview && !isPitchDeckProduction()) return respond(404, { approved: false });
  if (request.headers.get("origin") !== new URL(request.url).origin) return respond(403, { approved: false });
  const length = Number(request.headers.get("content-length"));
  if (!Number.isSafeInteger(length) || length < 1 || length > 512 ||
      !request.headers.get("content-type")?.startsWith("application/json")) {
    return respond(400, { approved: false });
  }
  const config = intakeConfig();
  const url = preview ? "#payment" : configuredPaytrLink();
  if (!config || !url) return respond(503, { approved: false });

  let id: unknown;
  try {
    const body: unknown = await request.json();
    id = body && typeof body === "object" && "reference" in body ? body.reference : null;
  } catch {
    return respond(400, { approved: false });
  }
  if (typeof id !== "string" || !UUID.test(id)) return respond(400, { approved: false });

  try {
    const approved = await lookupPitchDeckApproval(config, id, preview ? "qa" : "live");
    return respond(200, approved ? { approved: true, url } : { approved: false });
  } catch {
    return respond(502, { approved: false });
  }
}
