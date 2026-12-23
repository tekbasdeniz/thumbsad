import { isPitchDeckPreview, isPitchDeckProduction, PITCH_DECK_SAMPLE_NAME, samplePitchDeckPdf } from "@/lib/pitch-deck-preview";

export const dynamic = "force-dynamic";

export function GET() {
  if (!isPitchDeckPreview() && !isPitchDeckProduction()) return new Response(null, { status: 404 });
  return new Response(samplePitchDeckPdf(), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${PITCH_DECK_SAMPLE_NAME}"`,
      "Cache-Control": isPitchDeckProduction() ? "public, max-age=3600" : "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
