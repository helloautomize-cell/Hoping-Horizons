import type { Metadata } from "next";
import {
  Figtree,
  Instrument_Serif,
  Noto_Sans_Devanagari,
} from "next/font/google";
import { Symbols } from "@/components/brand/Symbols";
import { TopStrip } from "@/components/chrome/TopStrip";
import { Header } from "@/components/chrome/Header";
import { Footer } from "@/components/chrome/Footer";
import { CookieBanner } from "@/components/chrome/CookieBanner";
import { GaLoader } from "@/components/chrome/GaLoader";
import { ActionBar } from "@/components/ui/ActionBar";
import { WaFloat } from "@/components/chrome/WaFloat";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";

// Self-hosted via next/font (downloaded at build, served locally).
// Figtree: UI and text. Instrument Serif italic: at most one accent word per
// heading.
const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

// Devanagari fallback for the Hindi names in "Also called" (self-hosted,
// devanagari subset only).
const devanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.tagline,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: siteConfig.name,
  },
  robots: siteConfig.siteIndexable
    ? {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-snippet": -1,
          "max-image-preview": "large",
          "max-video-preview": -1,
        },
      }
    : { index: false, follow: false },
  ...(siteConfig.verification.google || siteConfig.verification.bing
    ? {
        verification: {
          ...(siteConfig.verification.google
            ? { google: siteConfig.verification.google }
            : {}),
          ...(siteConfig.verification.bing
            ? { other: { "msvalidate.01": siteConfig.verification.bing } }
            : {}),
        },
      }
    : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`no-js ${figtree.variable} ${instrument.variable} ${devanagari.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {/* no-js -> js before paint: reveal animations only run with JS on */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.remove('no-js');document.documentElement.classList.add('js');try{if(localStorage.getItem('hh-ts')==='plus')document.documentElement.dataset.ts='plus'}catch(e){}",
          }}
        />
        <Symbols />
        <TopStrip />
        <Header />
        <main>{children}</main>
        <Footer />
        <ActionBar fixed />
        <WaFloat />
        <CookieBanner />
        <GaLoader />
      </body>
    </html>
  );
}
