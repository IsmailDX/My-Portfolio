import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { SANITY_CACHE_TAG } from "@/sanity/lib/fetch";

// Called by a Sanity GROQ-powered webhook on publish so content changes go
// live immediately instead of waiting for the time-based revalidation.
// Setup: see README.md -> "Instant content updates".
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { message: "SANITY_REVALIDATE_SECRET is not set" },
      { status: 500 }
    );
  }

  try {
    const { isValidSignature, body } = await parseBody<{ _type?: string }>(
      req,
      secret,
      true
    );

    if (!isValidSignature) {
      return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
    }

    revalidateTag(SANITY_CACHE_TAG);
    return NextResponse.json({ revalidated: true, type: body?._type });
  } catch (error) {
    console.error("Revalidation failed", error);
    return NextResponse.json({ message: "Error revalidating" }, { status: 500 });
  }
}
