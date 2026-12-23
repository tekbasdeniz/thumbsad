export const PITCH_DECK_PRICE = 4900;
export const PITCH_DECK_SKU = "thumbsad_pitch_deck_gtm_review";
export const PITCH_DECK_SAMPLE_NAME = "SlotFill_Ornek_Rapor.pdf";
export const PITCH_DECK_SAMPLE_URL = "/api/pitch-deck-review/sample";

export function isPitchDeckPreview(): boolean {
  return process.env.VERCEL_ENV === "preview";
}

export function samplePitchDeckPdf(): Uint8Array<ArrayBuffer> {
  const stream = [
    "BT /F1 23 Tf 54 742 Td (SlotFill - Pitch Deck & GTM Review) Tj ET",
    "BT /F1 12 Tf 54 710 Td (Fictional example / Kurgusal ornek) Tj ET",
    "BT /F1 14 Tf 54 670 Td (52.5 / 100 - Priority revision) Tj ET",
    "BT /F1 12 Tf 54 628 Td (Slide 7: Six demo requests. Paid conversions: not evidenced.) Tj ET",
    "BT /F1 12 Tf 54 606 Td (Next test: Offer the same paid pilot to five qualified salons.) Tj ET",
    "BT /F1 12 Tf 54 584 Td (Track real payments and setup time separately.) Tj ET",
  ].join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const offset = pdf.length;
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const xref = pdf.length;
  pdf += "xref\n0 6\n0000000000 65535 f \n";
  for (const offset of offsets) pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(pdf);
}

export const MAX_PITCH_DECK_BYTES = 3_500_000;

export function isPitchDeckProduction() {
  return process.env.VERCEL_ENV === "production" && process.env.PITCH_DECK_PUBLIC_PAGE === "true";
}
