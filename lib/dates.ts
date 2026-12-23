// Month-and-year dates ("September 2024" / "سبتمبر 2024") from the Studio's
// date fields (YYYY-MM-DD). Arabic keeps Western digits, as the site did.
type Lang = "en" | "ar";

const LOCALES: Record<Lang, string> = { en: "en-GB", ar: "ar-u-nu-latn" };

export function formatMonthYear(date: string | undefined | null, language: Lang, short = false) {
  if (!date) return undefined;
  const [year, month] = date.split("-").map(Number);
  if (!year || !month) return undefined;
  return new Intl.DateTimeFormat(LOCALES[language], {
    month: short ? "short" : "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

const PRESENT: Record<Lang, string> = { en: "Present", ar: "حتى الآن" };

// "September 2024 – Present" / "سبتمبر 2024 – حتى الآن".
export function formatPeriod(
  start: string | undefined | null,
  end: string | undefined | null,
  current: boolean | undefined | null,
  language: Lang,
  short = false
) {
  const from = formatMonthYear(start, language, short);
  const to = current ? PRESENT[language] : formatMonthYear(end, language, short);
  return [from, to].filter(Boolean).join(" – ") || undefined;
}
