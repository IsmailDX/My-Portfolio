import groq from "groq";

// Image projection shared by every query: the CDN url, the blur placeholder
// (LQIP) Sanity generates on upload, and the real size (prevents layout shift).
const image = groq`
  "image": image.asset->url,
  "lqip": image.asset->metadata.lqip,
  "dimensions": image.asset->metadata.dimensions{width, height}
`;

// Everything the story page needs, in a single request. Sorting and language
// filtering happen here instead of in the browser.
export const storyPageQuery = groq`{
  "media": *[_type == "myStoryPage" && type == "media"]{
    _id, name, colorMode, language, ${image},
    "video": video.asset->url
  },
  "content": *[_type == "myStoryPage" && type == "content"]
    | order(coalesce(order, 999) asc, lower(name) asc){
    _id, name, language, header, content, description, descriptionAr, order, ${image}
  },
  "colorImages": *[_type == "myStoryPage" && type == "ColorImage"]{
    _id, name, colorMode, ${image}
  },
  "education": *[_type == "education" && type != "certificate" && language == $language]
    | order(coalesce(order, 999) asc, _id asc){
      _id, name, schoolName, graduateDate, graduateLocation, ${image}
    },
  "certificates": *[_type == "education" && type == "certificate"]
    | order(coalesce(order, 999) asc, _id asc){
      _id, name, ${image}
    },
  "experience": *[_type == "experience" && language == $language]
    | order(coalesce(order, 999) asc, _id asc){
      _id, jobTitle, company, country, employment_status, employment_period,
      responsibilities, language, order
    },
  // Projects fall back to English when there are none in the requested
  // language (all projects are currently English only).
  "projects": select(
    count(*[_type == "projects" && language == $language]) > 0 =>
      *[_type == "projects" && language == $language],
    *[_type == "projects" && (language == "en" || !defined(language))]
  ) | order(coalesce(order, 999) asc, _id asc){
    _id, projectTitle, ${image}, description, technologies, webLink, language,
    "stack": stack[]->{ _id, name, tagColor }
  },
  "intro": *[_id == "siteSettings"][0]{
    "videoDark": introVideoDark.asset->url,
    "videoLight": introVideoLight.asset->url
  },
  "contact": *[_id == "siteSettings"][0]{
    "videoDark": contactVideoDark.asset->url,
    "videoLight": contactVideoLight.asset->url
  }
}`;
