import { defineField } from "sanity";

export const languageField = defineField({
  name: "language",
  title: "Language",
  type: "string",
  description: "Which version of the site shows this entry.",
  options: {
    list: [
      { title: "English", value: "en" },
      { title: "Arabic", value: "ar" },
    ],
    layout: "radio",
    direction: "horizontal",
  },
});

export const orderField = defineField({
  name: "order",
  title: "Order",
  type: "number",
  description: "Lower numbers are shown first (0, 1, 2…).",
  validation: (rule) => rule.integer().min(0),
});

export const imageField = defineField({
  name: "image",
  title: "Image",
  type: "image",
  options: { hotspot: true },
});

// Kept only so existing documents do not show an "unknown field" warning.
// Blur placeholders are now generated automatically by Sanity (LQIP).
export const legacyBlurField = defineField({
  name: "blurURL",
  title: "Blur URL (no longer used)",
  type: "string",
  hidden: true,
  readOnly: true,
});

export const languageLabel = (language?: string) =>
  language === "ar" ? "Arabic" : language === "en" ? "English" : undefined;

export const joinSubtitle = (...parts: (string | undefined | null)[]) =>
  parts.filter(Boolean).join(" · ");
