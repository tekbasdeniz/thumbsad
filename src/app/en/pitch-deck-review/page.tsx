import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PitchDeckReview from "@/components/PitchDeckReview";
import { isPitchDeckPreview } from "@/lib/pitch-deck-preview";
import { previewMeasurementId } from "@/lib/pitch-deck-analytics";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Pitch Deck & GTM Review | ThumbsAd",
  description: "Written go-to-market review for technical founders preparing for investor meetings or Demo Day.",
  robots: { index: false, follow: false },
};

export default function Page() {
  if (!isPitchDeckPreview()) notFound();
  return <PitchDeckReview language="en" measurementId={previewMeasurementId(process.env.PITCH_DECK_PREVIEW_GA4_ID)} />;
}
