import { localizedMetadata } from "@/lib/seo";
import ContactSection from "@/components/sections/ContactSection";

export const metadata = localizedMetadata("contact", "en", "Contact | ThumbsAd", "Contact ThumbsAd for AI, growth strategy and digital transformation.");

export default function ContactPageEn() {
  return (
    <div className="w-full min-h-[70vh] flex flex-col justify-center bg-white pt-16 md:pt-20 pb-8 md:pb-12">
      <ContactSection isPage={true} />
    </div>
  );
}
