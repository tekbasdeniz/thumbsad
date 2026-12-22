import { localizedMetadata } from "@/lib/seo";
import ExperiencesMarquee from "@/components/sections/ExperiencesMarquee";

export const metadata = localizedMetadata("experiences", "tr", 'Deneyimler | ThumbsAd - AI Growth Partner', 'ThumbsAd’in yetkinliklerini ve etki alanını yansıtan seçili sektörler, istatistikler ve marka ortaklıkları.');

export default function ExperiencesPageTr() {
  return (
    <div className="w-full min-h-screen bg-gray-50 pt-16 md:pt-20 pb-12">
      <ExperiencesMarquee lang="tr" hideHeader={false} hideButton={true} />
    </div>
  );
}
