import "./globals.css";
import type { Metadata, Viewport } from "next";
import { PreferencesProvider } from "@/lib/preferences";
import { elMessiri, garamond, mantinia, metropolis } from "./fonts";
import { OG_IMAGE, SITE_URL } from "@/lib/site";
import Analytics from "@/components/shared/Analytics";
import SoundSetup from "@/components/shared/SoundSetup";

const title = "IsmailDX — Ismail Hussein, Software Engineer Portfolio";
const description =
  "IsmailDX is the portfolio of Ismail Hussein, a software engineer in the UAE building fast, polished web apps with Next.js, React and TypeScript. Start the journey through his story, skills and projects.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: title,
    template: "%s | Ismail Hussein",
  },
  description,
  applicationName: "Ismail Hussein — Portfolio",
  authors: [{ name: "Ismail Hussein", url: SITE_URL }],
  creator: "Ismail Hussein",
  keywords: [
    "IsmailDX",
    "ismaildx",
    "Ismail Hussein",
    "software engineer",
    "web developer",
    "Next.js developer",
    "React developer",
    "UAE",
    "Dubai",
    "portfolio",
  ],
  openGraph: {
    type: "website",
    siteName: "IsmailDX",
    title,
    description,
    url: "/",
    locale: "en_US",
    alternateLocale: "ar_AE",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [OG_IMAGE.url],
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark light",
};

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-TED0MEJN8P";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${metropolis.variable} ${mantinia.variable} ${elMessiri.variable} ${garamond.variable}`}
    >
      <body className="bg-black">
        <PreferencesProvider>{children}</PreferencesProvider>
        <SoundSetup />
        {process.env.NODE_ENV === "production" && <Analytics gaId={GA_ID} />}
      </body>
    </html>
  );
}
