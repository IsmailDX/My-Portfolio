import { PERSON, SITE_URL } from "@/lib/site";

// The email sent to Ismail when someone uses the contact form.
// Email HTML is its own world: tables for layout, inline styles, no web
// fonts in Gmail (Cinzel loads in Apple Mail, Georgia elsewhere), no CSS
// background images in Outlook. Keep it that way when editing.

type ContactEmail = {
  name: string;
  email: string;
  message: string;
  language: "en" | "ar";
  receivedAt?: Date;
};

const C = {
  page: "#07090a",
  card: "#0e1413",
  panel: "#121a18",
  line: "#3a3322",
  gold: "#c8a45c",
  goldLight: "#f0d898",
  text: "#e6dcc4",
  muted: "#948c78",
};

const SERIF = "Cinzel, 'Trajan Pro', Georgia, 'Times New Roman', serif";
const SANS = "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatReceived(date: Date) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Dubai",
    }).format(date) + " (UAE)";
  } catch {
    return date.toUTCString();
  }
}

/** A thin gold rule with a diamond in the middle. */
function divider() {
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td width="45%" style="border-bottom:1px solid ${C.line};font-size:0;line-height:0">&nbsp;</td>
      <td align="center" style="padding:0 10px;color:${C.gold};font-size:12px;line-height:12px;white-space:nowrap">&#9670;</td>
      <td width="45%" style="border-bottom:1px solid ${C.line};font-size:0;line-height:0">&nbsp;</td>
    </tr>
  </table>`;
}

function detailRow(label: string, value: string) {
  return `
    <tr>
      <td style="padding:7px 0;font-family:${SERIF};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${C.muted};width:110px;vertical-align:top">${label}</td>
      <td style="padding:7px 0;font-family:${SANS};font-size:14px;color:${C.text};vertical-align:top">${value}</td>
    </tr>`;
}

export function renderContactEmail({
  name,
  email,
  message,
  language,
  receivedAt = new Date(),
}: ContactEmail) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message);
  const languageLabel = language === "ar" ? "Arabic" : "English";
  const received = formatReceived(receivedAt);
  const site = SITE_URL.replace(/\/$/, "");
  const siteLabel = site.replace(/^https?:\/\//, "");
  const replyHref = `mailto:${email}?subject=${encodeURIComponent(
    `Re: Your message to ${PERSON.name}`
  )}`;
  const preview = message.replace(/\s+/g, " ").slice(0, 110);

  const subject = `A message from ${name.replace(/[\r\n]+/g, " ")}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${escapeHtml(subject)}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&display=swap');
  @media (max-width: 620px) {
    .px { padding-left: 22px !important; padding-right: 22px !important; }
    .title { font-size: 26px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${C.page}">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.page}">${escapeHtml(preview)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page}">
    <tr>
      <td align="center" style="padding:28px 12px">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:${C.card};border:1px solid ${C.line}">
          <tr>
            <td style="padding:0;font-size:0;line-height:0">
              <img src="${site}/email/banner.jpg" width="600" alt="" style="display:block;width:100%;max-width:600px;height:auto;border:0">
            </td>
          </tr>
          <tr>
            <td class="px" align="center" style="padding:6px 44px 0">
              <div style="font-family:${SERIF};font-size:11px;letter-spacing:5px;text-transform:uppercase;color:${C.gold}">A message has arrived</div>
              <div class="title" style="font-family:${SERIF};font-size:32px;line-height:1.25;font-weight:700;color:${C.goldLight};padding:10px 0 4px">${safeName}</div>
              <div style="font-family:${SANS};font-size:14px;color:${C.muted};padding-bottom:22px">
                <a href="mailto:${safeEmail}" style="color:${C.muted};text-decoration:none">${safeEmail}</a>
              </div>
              ${divider()}
            </td>
          </tr>
          <tr>
            <td class="px" style="padding:26px 44px 8px">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td dir="auto" style="background:${C.panel};border:1px solid ${C.line};border-left:3px solid ${C.gold};padding:20px 22px;font-family:${SANS};font-size:16px;line-height:1.65;color:${C.text};white-space:pre-wrap;word-break:break-word">${safeMessage}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="px" align="center" style="padding:26px 44px 6px">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" bgcolor="${C.gold}" style="background:${C.gold};border:1px solid ${C.goldLight}">
                    <a href="${escapeHtml(replyHref)}" style="display:inline-block;padding:14px 34px;font-family:${SERIF};font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#14100a;text-decoration:none">Reply to ${safeName}</a>
                  </td>
                </tr>
              </table>
              <div style="font-family:${SANS};font-size:12px;color:${C.muted};padding-top:10px">or just hit reply: it goes straight to ${safeName}.</div>
            </td>
          </tr>
          <tr>
            <td class="px" style="padding:26px 44px 8px">
              ${divider()}
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:14px">
                ${detailRow("From", safeName)}
                ${detailRow("Email", `<a href="mailto:${safeEmail}" style="color:${C.goldLight};text-decoration:none">${safeEmail}</a>`)}
                ${detailRow("Form", `${languageLabel} contact form`)}
                ${detailRow("Received", escapeHtml(received))}
              </table>
            </td>
          </tr>
          <tr>
            <td class="px" align="center" style="padding:22px 44px 30px">
              <div style="font-family:${SERIF};font-size:12px;letter-spacing:2px;color:${C.gold}">&#10022;&nbsp; ${escapeHtml(PERSON.name)} &nbsp;&#10022;</div>
              <div style="font-family:${SANS};font-size:12px;color:${C.muted};padding-top:6px">
                Sent from the contact form on <a href="${site}" style="color:${C.muted}">${escapeHtml(siteLabel)}</a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `A message has arrived from ${name} <${email}>`,
    "",
    message,
    "",
    "---",
    `Form: ${languageLabel} contact form`,
    `Received: ${received}`,
    `Reply to this email to answer ${name} directly.`,
  ].join("\n");

  return { subject, html, text };
}
