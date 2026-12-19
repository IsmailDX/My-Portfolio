import type { Metadata, Viewport } from "next";
import Studio from "./Studio";

// The Studio runs entirely in the browser. Keeping it out of the server
// bundle is what lets the site fit in a Cloudflare Worker.
export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Content Studio",
  robots: { index: false, follow: false },
  referrer: "same-origin",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function StudioPage() {
  return <Studio />;
}
