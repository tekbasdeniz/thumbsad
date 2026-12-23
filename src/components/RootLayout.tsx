import { SITE_URL, safeJsonLd } from "@/lib/seo";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import Navbar from "@/components/navbar/navbar";
import Footer from "@/components/footer/footer";
import ContactSection from "@/components/sections/ContactSection";
import "@/app/globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "ThumbsAd | İleri Düzey Dijital Projeler İçin AI Growth Partner",
  description:
    "Büyüme stratejisi, yapay zeka sistemleri ve uygulamayı bir araya getiren proje odaklı yapı.",
  icons: {
    icon: "/images/thumbsad-logo.webp",
    shortcut: "/images/thumbsad-logo.webp",
    apple: "/images/thumbsad-logo.webp",
  },
};

export default function RootLayout({
  children, lang,
}: Readonly<{
  children: React.ReactNode;
  lang: "tr" | "en";
}>) {
  const useProductionAnalytics = process.env.VERCEL_ENV === "production";
  return (
    <html
      lang={lang}
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <head>
        {useProductionAnalytics && <Script
          id="google-tag-manager"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-WS2FTHVL');
            `,
          }}
        />}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd({
            "@context": "https://schema.org",
            "@type": "Organization",
            "@id": `${SITE_URL}/#organization`,
            name: "ThumbsAd",
            url: SITE_URL,
            email: "info@thumbsad.com",
            telephone: "+90 212 955 00 63",
            sameAs: ["https://www.linkedin.com/company/thumbsad/", "https://www.instagram.com/thumbsad/", "https://www.facebook.com/ThumbsAd/", "https://www.youtube.com/@thumbsad"],
            logo: `${SITE_URL}/images/thumbsad-logo.webp`,
            description: "AI Growth Partner for digital marketing, growth strategy and AI transformation.",
          }) }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd({
          "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE_URL}/#website`,
          name: "ThumbsAd", url: SITE_URL, inLanguage: ["tr", "en"],
          publisher: { "@id": `${SITE_URL}/#organization` },
        }) }} />
        <link
          rel="icon"
          href="/images/thumbsad-logo.webp"
          type="image/webp"
          sizes="any"
        />
        <link
          rel="shortcut icon"
          href="/images/thumbsad-logo.webp"
          type="image/webp"
        />
        <link
          rel="apple-touch-icon"
          href="/images/thumbsad-logo.webp"
        />

        {useProductionAnalytics && <>
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-MM1PQ30MY0"
        ></script>

        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-MM1PQ30MY0');
            `,
          }}
        />
        </>}
      </head>

      <body className="min-h-screen flex flex-col font-sans bg-white selection:bg-black selection:text-white">
        {useProductionAnalytics && <noscript>
          <iframe
            title="Google Tag Manager"
            src="https://www.googletagmanager.com/ns.html?id=GTM-WS2FTHVL"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>}
        <Navbar />
        <main className="flex-1 pt-24">{children}</main>
        <ContactSection />
        <Footer />
      </body>
    </html>
  );
}
