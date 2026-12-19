import { defineField, defineType } from "sanity";
import { CaseIcon } from "@sanity/icons";
import { joinSubtitle, languageField, languageLabel, orderField } from "./shared";

export const experience = defineType({
  name: "experience",
  title: "Experience",
  type: "document",
  icon: CaseIcon,
  fields: [
    defineField({
      name: "jobTitle",
      title: "Job title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "company",
      title: "Company",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "country",
      title: "Country",
      type: "string",
      description: "Controls the flag shown on the card.",
      options: {
        list: [
          { title: "United Arab Emirates", value: "uae" },
          { title: "Egypt", value: "egy" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),
    defineField({
      name: "employment_status",
      title: "Employment status",
      type: "string",
      description: "e.g. Full-time, Part-time, Internship, Present",
    }),
    defineField({
      name: "employment_period",
      title: "Employment period",
      type: "string",
      description: "e.g. Jan 2023 – Present",
    }),
    defineField({
      name: "responsibilities",
      title: "Responsibilities",
      type: "array",
      of: [{ type: "block" }],
    }),
    { ...languageField, validation: (rule) => rule.required() },
    {
      ...orderField,
      description:
        "0 is shown first. Also picks the character illustration (order 0 → body1, 1 → body2…).",
    },
  ],
  orderings: [
    {
      title: "Display order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: {
      title: "jobTitle",
      company: "company",
      language: "language",
      order: "order",
    },
    prepare({ title, company, language, order }) {
      return {
        title,
        subtitle: joinSubtitle(
          company,
          languageLabel(language),
          order != null ? `#${order}` : undefined
        ),
      };
    },
  },
});
