import type { Language } from "@/lib/preferences";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://ismaildx.com";

export const LANGUAGES = ["en", "ar"] as const;

/** Public path of the story page per language. English is the default. */
export const STORY_PATHS: Record<Language, string> = {
  en: "/story",
  ar: "/ar/story",
};

export const CONTACT_EMAIL = "ismaildxx@gmail.com";

export const PERSON = {
  name: "Ismail Hussein",
  /** The handle people search for. Google only shows the site for it if the
   * pages say it, so it is in the titles, descriptions and site data. */
  handle: "IsmailDX",
  jobTitle: "Software Engineer",
};

export const SOCIAL_PROFILES = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ismailadel/" },
  { label: "GitHub", href: "https://github.com/IsmailDX" },
  { label: "Instagram", href: "https://www.instagram.com/ismaildx/" },
] as const;

/** Share image (Open Graph / Twitter). Pages that set their own openGraph
 * must repeat it: Next.js replaces, not merges, nested metadata. */
export const OG_IMAGE = {
  url: "/og.jpg",
  width: 1200,
  height: 627,
  alt: "Ismail Hussein — Software Engineer",
};

// schema.org structured data, so search engines understand who the site is
// about (name, role, profiles) and can show a richer result.
const personId = `${SITE_URL}/#person`;
const websiteId = `${SITE_URL}/#website`;

export const siteGraph = () => [
  {
    "@type": "Person",
    "@id": personId,
    name: PERSON.name,
    alternateName: [PERSON.handle, "إسماعيل حسين"],
    jobTitle: PERSON.jobTitle,
    url: SITE_URL,
    image: `${SITE_URL}${OG_IMAGE.url}`,
    sameAs: SOCIAL_PROFILES.filter((p) => p.label !== "Instagram").map((p) => p.href),
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "University of Wollongong",
    },
    knowsAbout: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Python", "Data analysis"],
  },
  {
    "@type": "WebSite",
    "@id": websiteId,
    url: SITE_URL,
    name: PERSON.handle,
    alternateName: [`${PERSON.name} — Portfolio`, "ismaildx.com"],
    inLanguage: ["en", "ar"],
    author: { "@id": personId },
  },
];

export const profilePageGraph = (language: Language, name: string) => ({
  "@type": "ProfilePage",
  "@id": `${SITE_URL}${STORY_PATHS[language]}#page`,
  url: `${SITE_URL}${STORY_PATHS[language]}`,
  name,
  inLanguage: language,
  isPartOf: { "@id": websiteId },
  mainEntity: { "@id": personId },
});
