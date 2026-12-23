import { defineField, defineType, type Rule } from "sanity";
import { RtlInput } from "../components/RtlInput";

// Reusable field types, so every section edits English and Arabic side by
// side in one place, and dark- and light-mode media side by side.
//
//   localeString / localeText / localeBlockContent  →  { en, ar }
//   localeImage                                      →  { en, ar } images
//   themedImage / themedVideo                        →  { dark, light }

type Locale<T> = { en?: T; ar?: T } | undefined;

const isEmpty = (value: unknown) =>
  value == null ||
  (typeof value === "string" && value.trim() === "") ||
  (Array.isArray(value) && value.length === 0);

// For fields that must exist on the site: English is required; a missing
// Arabic translation is only a warning (the Arabic page shows the English).
export const requireEnglish = (rule: Rule) => [
  rule.custom((value: Locale<unknown>) => (isEmpty(value?.en) ? "Add the English text." : true)),
  rule
    .custom((value: Locale<unknown>) =>
      !isEmpty(value?.en) && isEmpty(value?.ar)
        ? "No Arabic yet: the Arabic page shows the English."
        : true
    )
    .warning(),
];

const english = { name: "en", title: "English" };
const arabic = { name: "ar", title: "العربية · Arabic", components: { input: RtlInput } };

export const localeString = defineType({
  name: "localeString",
  title: "Text in both languages",
  type: "object",
  options: { columns: 2 },
  fields: [
    defineField({ ...english, type: "string" }),
    defineField({ ...arabic, type: "string" }),
  ],
});

export const localeText = defineType({
  name: "localeText",
  title: "Longer text in both languages",
  type: "object",
  options: { columns: 2 },
  fields: [
    defineField({ ...english, type: "text", rows: 3 }),
    defineField({ ...arabic, type: "text", rows: 3 }),
  ],
});

// Rich text is too cramped side by side: English above Arabic.
export const localeBlockContent = defineType({
  name: "localeBlockContent",
  title: "Rich text in both languages",
  type: "object",
  fields: [
    defineField({ ...english, type: "array", of: [{ type: "block" }] }),
    defineField({ ...arabic, type: "array", of: [{ type: "block" }] }),
  ],
});

export const localeImage = defineType({
  name: "localeImage",
  title: "Image per language",
  type: "object",
  options: { columns: 2 },
  fields: [
    defineField({ name: "en", title: "English page", type: "image", options: { hotspot: true } }),
    defineField({ name: "ar", title: "Arabic page", type: "image", options: { hotspot: true } }),
  ],
});

export const themedImage = defineType({
  name: "themedImage",
  title: "Image per theme",
  type: "object",
  options: { columns: 2 },
  fields: [
    defineField({ name: "dark", title: "Dark mode", type: "image", options: { hotspot: true } }),
    defineField({ name: "light", title: "Light mode", type: "image", options: { hotspot: true } }),
  ],
});

const assetRef = (value: unknown) =>
  (value as { asset?: { _ref?: string } } | undefined)?.asset?._ref;

// Large videos slow the page for visitors on mobile data; past this the
// Studio warns, but still lets you publish.
const VIDEO_WARN_BYTES = 15 * 1024 * 1024;

const videoField = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "file",
    options: { accept: "video/mp4,video/webm" },
    validation: (rule) => [
      rule.custom((value) => {
        const ref = assetRef(value);
        return !ref || /-(mp4|webm)$/.test(ref) ? true : "Please upload an MP4 or WebM video.";
      }),
      rule
        .custom(async (value, context) => {
          const ref = assetRef(value);
          if (!ref) return true;
          const size = await context
            .getClient({ apiVersion: "2024-01-25" })
            .fetch<number | null>("*[_id == $ref][0].size", { ref });
          return size && size > VIDEO_WARN_BYTES
            ? `This video is ${(size / 1024 / 1024).toFixed(1)} MB. Under 15 MB loads much faster on phones.`
            : true;
        })
        .warning(),
    ],
  });

export const themedVideo = defineType({
  name: "themedVideo",
  title: "Video per theme",
  type: "object",
  options: { columns: 2 },
  fields: [videoField("dark", "Dark mode"), videoField("light", "Light mode")],
});

export const fieldTypes = [
  localeString,
  localeText,
  localeBlockContent,
  localeImage,
  themedImage,
  themedVideo,
];
