import { NextRequest, NextResponse } from "next/server";
import { requireAcceptedSubmission } from "@/lib/submission";

const DEFAULT_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbztAxAj9p27Af3twfxUYOapjhJ5HckRMmjTTV3sCzz0XM0APwDSD3ZQy7eNXMpqjjbD/exec";

function isValidForm(data: unknown, kind: string): data is Record<string, unknown> {
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  const input = data as Record<string, unknown>;
  const text = (key: string, max: number) => typeof input[key] === "string" &&
    (input[key] as string).trim().length > 0 && (input[key] as string).length <= max;
  if (!text("fullName", 200) || !text("email", 320) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email as string)) return false;
  if (kind === "webinar") return input.marketingConsent === true && text("program", 500) &&
    (input.language === "tr" || input.language === "en");
  return input.consent === true && (input.language === "TR" || input.language === "EN");
}

export async function POST(request: NextRequest, context: { params: Promise<{ kind: string }> }) {
  const { kind } = await context.params;
  if (kind !== "webinar" && kind !== "insights") {
    return NextResponse.json({ success: false }, { status: 404 });
  }
  let data: unknown;
  try { data = await request.json(); }
  catch { return NextResponse.json({ success: false }, { status: 400 }); }
  if (!isValidForm(data, kind)) return NextResponse.json({ success: false }, { status: 400 });
  const endpoint = kind === "webinar"
    ? process.env.NEXT_PUBLIC_WEBINAR_SCRIPT_URL || DEFAULT_SCRIPT_URL
    : process.env.NEXT_PUBLIC_INSIGHTS_SHEET_URL;
  if (!endpoint) return NextResponse.json({ success: false }, { status: 500 });
  try {
    // Keep existing field names. Consent is validated locally, not forwarded as a new field.
    const { consent: _consent, ...payload } = data;
    void _consent;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const acknowledgement = await requireAcceptedSubmission(response, "apps-script");
    return NextResponse.json({ success: true, ...acknowledgement }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ success: false }, { status: 502 });
  }
}
