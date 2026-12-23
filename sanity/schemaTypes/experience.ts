import { defineField, defineType } from "sanity";
import { CaseIcon } from "@sanity/icons";
import { requireEnglish } from "./fieldTypes";
import { COUNTRIES, EMPLOYMENT_TYPES } from "../../lib/employment";
import { formatPeriod } from "../../lib/dates";

// One entry per job, in both languages. The site lists them newest first
// (by start date) and writes the dates in each language itself.
export const experience = defineType({
  name: "experience",
  title: "Experience",
  type: "document",
  icon: CaseIcon,
  fieldsets: [{ name: "when", title: "When", options: { columns: 2 } }],
  fields: [
    defineField({
      name: "title",
      title: "Job title",
      type: "localeString",
      validation: requireEnglish,
    }),
    defineField({
      name: "organization",
      title: "Company",
      type: "localeString",
      validation: requireEnglish,
    }),
    defineField({
      name: "employmentType",
      title: "Employment type",
      type: "string",
      options: {
        list: Object.entries(EMPLOYMENT_TYPES).map(([value, label]) => ({ title: label.en, value })),
        layout: "radio",
        direction: "horizontal",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "country",
      title: "Country",
      type: "string",
      description: "Shown as a flag on the card.",
      options: { list: COUNTRIES, layout: "radio", direction: "horizontal" },
    }),
    defineField({
      name: "startDate",
      title: "Started",
      type: "date",
      fieldset: "when",
      options: { dateFormat: "MMMM YYYY" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "endDate",
      title: "Ended",
      type: "date",
      fieldset: "when",
      options: { dateFormat: "MMMM YYYY" },
      hidden: ({ parent }) => Boolean(parent?.current),
      validation: (rule) =>
        rule.custom((value, { document }) => {
          if (document?.current) return true;
          if (!value) return "Add the end date, or tick “I still work here”.";
          return typeof document?.startDate === "string" && value < document.startDate
            ? "The end date is before the start date."
            : true;
        }),
    }),
    defineField({
      name: "current",
      title: "I still work here",
      type: "boolean",
      fieldset: "when",
      initialValue: false,
    }),
    defineField({
      name: "duties",
      title: "Responsibilities",
      type: "localeBlockContent",
      description: "A short bullet list works best.",
      validation: requireEnglish,
    }),
  ],
  orderings: [
    { title: "Newest first", name: "startDesc", by: [{ field: "startDate", direction: "desc" }] },
  ],
  preview: {
    select: {
      title: "title.en",
      company: "organization.en",
      start: "startDate",
      end: "endDate",
      current: "current",
    },
    prepare: ({ title, company, start, end, current }) => ({
      title: title || "New job",
      subtitle: [company, formatPeriod(start, end, current, "en", true)].filter(Boolean).join(" · "),
    }),
  },
});
