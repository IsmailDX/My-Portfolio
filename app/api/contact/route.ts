import { type NextRequest, NextResponse } from "next/server";
import { CONTACT_EMAIL, PERSON } from "@/lib/site";
import { renderContactEmail } from "@/lib/contactEmail";

// The contact form posts here; the message is emailed with Resend
// (https://resend.com). The API key stays on the server, so nothing that can
// send mail is exposed in the browser. Setup: see README.md -> "Contact form".

export const dynamic = "force-dynamic";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITS = { name: 100, email: 200, message: 5000 };
// Until a domain is verified in Resend, its shared sender is the only one
// allowed, and it can deliver only to the Resend account's own address.
const FROM = process.env.CONTACT_FROM || `${PERSON.name} Portfolio <onboarding@resend.dev>`;
const TO = process.env.CONTACT_TO || CONTACT_EMAIL;

type RateLimiter = { limit: (options: { key: string }) => Promise<{ success: boolean }> };

// What getCloudflareContext() from @opennextjs/cloudflare returns, read
// directly: importing that package pulls in Workers types that need a newer
// TypeScript than this project's. The adapter is pinned (see README).
const CLOUDFLARE_CONTEXT = Symbol.for("__cloudflare-context__");
function workerEnv() {
  const context = (globalThis as Record<symbol, unknown>)[CLOUDFLARE_CONTEXT] as
    | { env?: { CONTACT_RATE_LIMITER?: RateLimiter } }
    | undefined;
  return context?.env;
}

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

/** Per-visitor limit from the Worker's rate-limit binding. Skipped where the
 * binding doesn't exist (next dev). */
async function isRateLimited(req: NextRequest) {
  const limiter = workerEnv()?.CONTACT_RATE_LIMITER;
  if (!limiter) return false;
  const ip = req.headers.get("cf-connecting-ip") || "unknown";
  const { success } = await limiter.limit({ key: ip });
  return !success;
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail("invalid_body", 400);
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const message = String(body.message ?? "").trim();
  const language = body.language === "ar" ? "ar" : "en";

  // Honeypot: a field real visitors never see. Bots that fill it get a fake
  // success, so they have no reason to retry.
  if (String(body.website ?? "").trim()) {
    return NextResponse.json({ sent: true });
  }

  if (
    name.length < 2 ||
    name.length > LIMITS.name ||
    !EMAIL_PATTERN.test(email) ||
    email.length > LIMITS.email ||
    message.length < 2 ||
    message.length > LIMITS.message
  ) {
    return fail("invalid_fields", 400);
  }

  if (await isRateLimited(req)) {
    return fail("rate_limited", 429);
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Contact form: RESEND_API_KEY is not set");
    return fail("not_configured", 503);
  }

  const { subject, html, text } = renderContactEmail({ name, email, message, language });

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email,
        subject,
        html,
        text,
      }),
    });
    if (!response.ok) {
      console.error("Contact form: Resend failed", response.status, await response.text());
      return fail("send_failed", 502);
    }
    return NextResponse.json({ sent: true });
  } catch (error) {
    console.error("Contact form: Resend request failed", error);
    return fail("send_failed", 502);
  }
}
