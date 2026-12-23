import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PitchDeckReview from "@/components/PitchDeckReview";
import { configuredPaytrLink, intakeConfig } from "@/lib/pitch-deck-intake";
import { isPitchDeckPreview, isPitchDeckProduction } from "@/lib/pitch-deck-preview";
import { previewMeasurementId } from "@/lib/pitch-deck-analytics";

export const dynamic = "force-dynamic";
export function generateMetadata(): Metadata {
  return {
  title: "Pitch Deck & GTM Review | ThumbsAd",
  description: "Written go-to-market review for technical founders preparing for investor meetings or Demo Day.",
    robots: { index: false, follow: false },
  };
}

export default function Page() {
  const preview = isPitchDeckPreview();
  const storageReady = Boolean(intakeConfig());
  if (!preview && !isPitchDeckProduction()) notFound();
  return <PitchDeckReview language="en" preview={preview} storageReady={storageReady} paymentEnabled={storageReady && (preview || Boolean(configuredPaytrLink()))} measurementId={preview ? previewMeasurementId(process.env.PITCH_DECK_PREVIEW_GA4_ID) : undefined} />;
}
