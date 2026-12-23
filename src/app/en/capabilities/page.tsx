import { localizedMetadata } from "@/lib/seo";
import type { Metadata } from 'next';
import Capabilities from "@/components/sections/Capabilities";
import { isPitchDeckPreview, isPitchDeckProduction } from "@/lib/pitch-deck-preview";

export const metadata = localizedMetadata("capabilities", "en", "Capabilities | ThumbsAd - AI Growth Partner", "We design and implement advanced AI-powered digital and hybrid capabilities.");

export default function CapabilitiesPageEn() {
  return (
    <div className="pt-16 md:pt-20">
      <Capabilities lang="en" isHome={false} showPitchReview={isPitchDeckPreview() || isPitchDeckProduction()} />
    </div>
  );
}
