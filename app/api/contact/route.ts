import { type NextRequest, NextResponse } from "next/server";
import { CONTACT_EMAIL, PERSON } from "@/lib/site";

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

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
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
  const language = body.language === "ar" ? "Arabic" : "English";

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

  const html = `
    <div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#1a1a1a">
      <p style="margin:0 0 4px"><strong>${escapeHtml(name)}</strong> &lt;${escapeHtml(email)}&gt;</p>
      <p style="margin:0 0 16px;color:#666;font-size:13px">Sent from the ${language} contact form</p>
      <div style="white-space:pre-wrap;border-left:3px solid #c9a227;padding-left:12px">${escapeHtml(message)}</div>
      <p style="margin:16px 0 0;color:#666;font-size:13px">Reply to this email to answer ${escapeHtml(name)} directly.</p>
    </div>`;
  const text = `${name} <${email}>\nSent from the ${language} contact form\n\n${message}\n\nReply to this email to answer ${name} directly.`;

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
        subject: `New message from ${name.replace(/[\r\n]+/g, " ")}`,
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
