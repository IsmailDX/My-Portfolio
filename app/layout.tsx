import "./globals.css";
import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { PreferencesProvider } from "@/lib/preferences";
import { elMessiri, garamond, mantinia, metropolis } from "./fonts";
import { OG_IMAGE, SITE_URL } from "@/lib/site";

const title = "Ismail Hussein — Software Engineer Portfolio";
const description =
  "Portfolio of Ismail Hussein, a software engineer in the UAE building fast, polished web apps with Next.js, React and TypeScript. Start the journey through his story, skills and projects.";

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
    siteName: "Ismail Hussein",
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
      </body>
      {process.env.NODE_ENV === "production" && <GoogleAnalytics gaId={GA_ID} />}
    </html>
  );
}
