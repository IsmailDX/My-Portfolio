import groq from "groq";

// The CDN url, the blur placeholder (LQIP) Sanity generates on upload, and
// the real size (prevents layout shift) of an image field.
const imageFields = (field: string) => groq`
  "image": ${field}.asset->url,
  "lqip": ${field}.asset->metadata.lqip,
  "dimensions": ${field}.asset->metadata.dimensions{width, height}`;
const image = (field: string) => groq`{${imageFields(field)}}`;

// Text in the page's language, falling back to English when the Arabic
// translation is still empty.
const t = (field: string) => groq`coalesce(${field}[$language], ${field}.en)`;

// The page shows this many projects: the first ones in the Studio's list.
export const MAX_PROJECTS = 8;

// Everything the story page needs, in a single request, already in the
// requested language. Dates are formatted afterwards (see fetch.ts).
export const storyPageQuery = groq`{
  "hero": *[_id == "storyHero"][0]{
    "dark": {${imageFields("photo.dark")}, "video": video.dark.asset->url},
    "light": {${imageFields("photo.light")}, "video": video.light.asset->url},
    "titleArt": ${image(`coalesce(titleArt[$language], titleArt.en)`)}
  },
  "intro": *[_id == "introduction"][0]{
    "heading": ${t("heading")},
    "body": ${t("body")},
    "artwork": { "dark": ${image("artwork.dark")}, "light": ${image("artwork.light")} },
    "videoDark": video.dark.asset->url,
    "videoLight": video.light.asset->url
  },
  "education": *[_type == "education" && defined(title)] | order(graduated asc){
    _id,
    "name": ${t("title")},
    "schoolName": ${t("school")},
    "graduateLocation": ${t("location")},
    graduated,
    ${imageFields("image")}
  },
  "skills": *[_type == "myStoryPage" && defined(header)] | order(orderRank asc, lower(name) asc){
    _id, name, header,
    "description": lore[$language],
    ${imageFields("image")}
  },
  "skillsBackground": *[_id == "skillsSection"][0]{
    "dark": ${image("background.dark")},
    "light": ${image("background.light")}
  },
  "experience": *[_type == "experience" && defined(title)] | order(current desc, startDate desc){
    _id,
    "jobTitle": ${t("title")},
    "company": ${t("organization")},
    country, employmentType, startDate, endDate, current,
    "responsibilities": ${t("duties")}
  },
  "certificates": *[_type == "certificate"] | order(orderRank asc){
    _id,
    "name": ${t("title")},
    ${imageFields("image")}
  },
  "projects": *[_type == "projects" && defined(title)] | order(orderRank asc)[0...${MAX_PROJECTS}]{
    _id,
    "projectTitle": ${t("title")},
    "description": ${t("summary")},
    // The card's text direction: Arabic only when it has an Arabic title.
    "language": select($language == "ar" && defined(title.ar) => "ar", "en"),
    technologies, webLink,
    "stack": stack[]->{ _id, name, tagColor },
    ${imageFields("image")}
  },
  "contact": *[_id == "contactSection"][0]{
    "videoDark": video.dark.asset->url,
    "videoLight": video.light.asset->url
  }
}`;

// The CV behind "Download CV", "Skip to CV" and /cv.
export const cvQuery = groq`*[_id == "contactSection"][0].cv.asset->{url, originalFilename}`;
