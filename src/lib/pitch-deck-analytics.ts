import { PITCH_DECK_PRICE, PITCH_DECK_SKU } from "./pitch-deck-preview";

export const PRODUCTION_ID = "G-MM1PQ30MY0";

export type PitchDeckEvent =
  | "view_item"
  | "pitch_review_cta_click"
  | "sample_report_view"
  | "application_start"
  | "generate_lead"
  | "begin_checkout"
  | "application_error";

export function previewMeasurementId(value: string | undefined): string | undefined {
  return value && /^G-[A-Z0-9]{6,20}$/.test(value) && value !== PRODUCTION_ID
    ? value
    : undefined;
}

export function pitchDeckEventParams(event: PitchDeckEvent, language: "tr" | "en", debug = true) {
  const base = { form_id: "pitch_deck_gtm_review", language, ...(debug ? { debug_mode: true } : {}) };
  if (event === "view_item" || event === "begin_checkout") {
    return {
      ...base,
      currency: "TRY",
      value: PITCH_DECK_PRICE,
      items: [{ item_id: PITCH_DECK_SKU, item_name: "Pitch Deck & GTM Review", price: PITCH_DECK_PRICE, quantity: 1 }],
    };
  }
  return base;
}
