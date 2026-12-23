import { defineField, defineType } from "sanity";
import { BookIcon } from "@sanity/icons";
import { requireEnglish } from "./fieldTypes";
import { formatMonthYear } from "../../lib/dates";

// A degree or diploma, in both languages. Shown in the Education part of the
// Introduction screen, oldest first (by graduation date).
export const education = defineType({
  name: "education",
  title: "Degree or diploma",
  type: "document",
  icon: BookIcon,
  fields: [
    defineField({
      name: "title",
      title: "Degree",
      type: "localeString",
      validation: requireEnglish,
    }),
    defineField({
      name: "school",
      title: "School",
      type: "localeString",
      validation: requireEnglish,
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "localeString",
      description: "e.g. UAE, Dubai",
    }),
    defineField({
      name: "graduated",
      title: "Graduated",
      type: "date",
      options: { dateFormat: "MMMM YYYY" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "image",
      title: "Photo",
      type: "image",
      description: "A photo of the school.",
      options: { hotspot: true },
    }),
  ],
  orderings: [
    { title: "Oldest first", name: "graduatedAsc", by: [{ field: "graduated", direction: "asc" }] },
  ],
  preview: {
    select: { title: "title.en", school: "school.en", graduated: "graduated", media: "image" },
    prepare: ({ title, school, graduated, media }) => ({
      title: title || "New degree",
      subtitle: [school, formatMonthYear(graduated, "en")].filter(Boolean).join(" · "),
      media,
    }),
  },
});
