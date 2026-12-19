import { NextResponse, type NextRequest } from "next/server";
import { getCvFile } from "@/sanity/lib/fetch";

// Stable link to the latest CV: /cv redirects to the PDF uploaded in the
// Studio ("CV & site settings"), or to the bundled copy if none is uploaded.
export const dynamic = "force-dynamic";

const DOWNLOAD_NAME = "Ismail-Hussein-CV.pdf";
const FALLBACK_PATH = `/${DOWNLOAD_NAME}`;

export async function GET(request: NextRequest) {
  let target = new URL(FALLBACK_PATH, request.url).toString();

  try {
    const file = await getCvFile();
    if (file?.url) {
      // `dl` makes Sanity's CDN serve it as a download with a friendly name.
      target = `${file.url}?dl=${encodeURIComponent(DOWNLOAD_NAME)}`;
    }
  } catch (error) {
    console.error("Could not load the CV from Sanity; using the bundled copy", error);
  }

  return NextResponse.redirect(target, {
    status: 307,
    headers: { "Cache-Control": "no-store" },
  });
}
