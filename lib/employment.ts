// Employment types picked in the Studio, with their wording on each page.
export const EMPLOYMENT_TYPES = {
  fullTime: { en: "Full-time", ar: "دوام كامل" },
  partTime: { en: "Part-time", ar: "دوام جزئي" },
  contract: { en: "Contract", ar: "عقد" },
  freelance: { en: "Freelance", ar: "عمل حر" },
  internship: { en: "Internship", ar: "فترة تدريبية" },
} as const;

export type EmploymentType = keyof typeof EMPLOYMENT_TYPES;

export const employmentLabel = (type: string | undefined | null, language: "en" | "ar") =>
  type && type in EMPLOYMENT_TYPES ? EMPLOYMENT_TYPES[type as EmploymentType][language] : undefined;

// Countries shown as a flag on experience cards (public/images/<value>.png).
export const COUNTRIES = [
  { title: "United Arab Emirates", value: "uae" },
  { title: "Egypt", value: "egy" },
];
