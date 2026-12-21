import type { Metadata } from "next";
import { LanguageProvider } from "@/lib/i18n";
import "./globals.css";

const SITE_URL = "https://ikshwakfoods.com";
const SITE_TITLE =
  "Ikshwak Foods | Homemade Pickles & Kitchen Pastes in Hyderabad";
const SITE_DESCRIPTION =
  "Shop authentic homemade Telugu non-veg pickles and pure ginger garlic paste from Ikshwak Foods (Ikshwak Pickles). Fresh batches, zero preservatives, easy WhatsApp ordering.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "https://ikshwakfoods.com",
  },
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: "Ikshwak Foods",
    type: "website",
    images: [
      {
        url: "/logo.png",
        width: 1254,
        height: 1254,
        alt: "Ikshwak Foods Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/logo.png"],
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Ikshwak Foods",
  alternateName: "Ikshwak Pickles",
  url: "https://ikshwakfoods.com/",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* Intentionally loaded via <link> in the App Router root layout so offline builds avoid next/font/google */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,600&family=Noto+Sans+Telugu:wght@400;500;600;700&family=Noto+Serif+Telugu:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#0F0C0A] text-[#F7F2E9] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
