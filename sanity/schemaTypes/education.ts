import { defineField, defineType } from "sanity";
import { BookIcon } from "@sanity/icons";
import {
  imageField,
  joinSubtitle,
  languageField,
  languageLabel,
  legacyBlurField,
  orderField,
} from "./shared";

export const education = defineType({
  name: "education",
  title: "Education & certificates",
  type: "document",
  icon: BookIcon,
  fields: [
    defineField({
      name: "type",
      title: "Type",
      type: "string",
      description:
        "Degrees appear in the Education section (one per language). Certificates appear in the Certificates carousel for both languages.",
      options: {
        list: [
          { title: "Degree / diploma", value: "education" },
          { title: "Certificate", value: "certificate" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "certificate",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "schoolName",
      title: "School name",
      type: "string",
      hidden: ({ document }) => document?.type === "certificate",
    }),
    defineField({
      name: "graduateDate",
      title: "Graduation date",
      type: "string",
      hidden: ({ document }) => document?.type === "certificate",
    }),
    defineField({
      name: "graduateLocation",
      title: "Graduation location",
      type: "string",
      hidden: ({ document }) => document?.type === "certificate",
    }),
    {
      ...languageField,
      hidden: ({ document }) => document?.type === "certificate",
      validation: (rule) =>
        rule.custom((value, { document }) =>
          document?.type === "education" && !value
            ? "Degrees need a language"
            : true
        ),
    },
    {
      ...imageField,
      validation: (rule) =>
        rule.custom((value, { document }) =>
          document?.type === "certificate" && !value
            ? "Certificates need an image"
            : true
        ),
    },
    {
      ...orderField,
      description: "Position in the Certificates carousel (0 is first).",
      hidden: ({ document }) => document?.type !== "certificate",
    },
    defineField({
      name: "colorMode",
      title: "Color mode",
      type: "string",
      hidden: true,
    }),
    legacyBlurField,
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
      title: "name",
      type: "type",
      school: "schoolName",
      language: "language",
      media: "image",
    },
    prepare({ title, type, school, language, media }) {
      return {
        title,
        subtitle: joinSubtitle(
          type === "certificate" ? "Certificate" : "Degree",
          school,
          languageLabel(language)
        ),
        media,
      };
    },
  },
});
