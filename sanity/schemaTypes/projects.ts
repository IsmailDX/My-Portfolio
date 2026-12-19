import { defineArrayMember, defineField, defineType } from "sanity";
import { RocketIcon } from "@sanity/icons";
import {
  imageField,
  joinSubtitle,
  languageField,
  languageLabel,
  legacyBlurField,
  orderField,
} from "./shared";

export const projects = defineType({
  name: "projects",
  title: "Projects",
  type: "document",
  icon: RocketIcon,
  fields: [
    defineField({
      name: "projectTitle",
      title: "Project title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    { ...imageField, validation: (rule) => rule.required() },
    defineField({
      name: "description",
      title: "Description",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "technologies",
      title: "Technologies",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "tech",
              title: "Tech",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "color",
              title: "Color",
              type: "string",
              description: "Any CSS color, e.g. #61dafb",
            }),
          ],
          preview: { select: { title: "tech", subtitle: "color" } },
        }),
      ],
    }),
    defineField({
      name: "webLink",
      title: "Web link",
      type: "url",
      description: "Live site or repository the card links to.",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    {
      ...languageField,
      description:
        "Arabic page falls back to English projects when no Arabic ones exist.",
    },
    orderField,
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
      title: "projectTitle",
      language: "language",
      order: "order",
      media: "image",
    },
    prepare({ title, language, order, media }) {
      return {
        title,
        subtitle: joinSubtitle(
          languageLabel(language),
          order != null ? `#${order}` : undefined
        ),
        media,
      };
    },
  },
});
