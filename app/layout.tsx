import "./globals.css";
import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { PreferencesProvider } from "@/lib/preferences";
import { elMessiri, mantinia, metropolis } from "./fonts";
import { SITE_URL } from "@/lib/site";

const description =
  "A website dedicated to Ismail, showcasing his accomplishments and endeavors. Ismail is renowned for his remarkable achievements and ability to overcome challenges. However, in truth, he humbly acknowledges himself as an ordinary individual.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ismail's Portfolio",
    template: "%s | Ismail Hussein",
  },
  description,
  applicationName: "Ismail's Portfolio",
  authors: [{ name: "Ismail Hussein", url: SITE_URL }],
  openGraph: {
    type: "website",
    siteName: "Ismail's Portfolio",
    title: "Ismail's Portfolio",
    description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ismail's Portfolio",
    description,
  },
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
      className={`${metropolis.variable} ${mantinia.variable} ${elMessiri.variable}`}
    >
      <body className="bg-black">
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
      {process.env.NODE_ENV === "production" && <GoogleAnalytics gaId={GA_ID} />}
    </html>
  );
}
