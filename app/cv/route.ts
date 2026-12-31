import { NextResponse, type NextRequest } from "next/server";
import { getCvFile } from "@/sanity/lib/fetch";

// Stable link to the latest CV: /cv shows the PDF uploaded in the Studio
// ("Contact & CV") in the browser's own viewer, where visitors can read,
// print or download it. Falls back to the bundled copy if none is uploaded.
export const dynamic = "force-dynamic";

const FILE_NAME = "Ismail-Hussein-CV.pdf";
const FALLBACK_PATH = `/${FILE_NAME}`;

export async function GET(request: NextRequest) {
  try {
    const file = await getCvFile();
    if (file?.url) {
      const pdf = await fetch(file.url, { cache: "no-store" });
      if (pdf.ok && pdf.body) {
        const headers = new Headers({
          "Content-Type": "application/pdf",
          // Open it, don't download it; the name is used when it is saved.
          "Content-Disposition": `inline; filename="${FILE_NAME}"`,
          // A new CV replaces this one at the same address.
          "Cache-Control": "no-cache",
          // It holds personal contact details: keep it out of search results.
          "X-Robots-Tag": "noindex",
        });
        return new Response(pdf.body, { headers });
      }
      console.error("Could not load the CV file; using the bundled copy", pdf.status);
    }
  } catch (error) {
    console.error("Could not load the CV from Sanity; using the bundled copy", error);
  }

  return NextResponse.redirect(new URL(FALLBACK_PATH, request.url), {
    status: 307,
    headers: { "Cache-Control": "no-store" },
  });
}
