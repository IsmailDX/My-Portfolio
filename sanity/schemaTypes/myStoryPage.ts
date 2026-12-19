import { defineField, defineType } from "sanity";
import { ComposeIcon } from "@sanity/icons";
import {
  imageField,
  joinSubtitle,
  languageField,
  languageLabel,
  legacyBlurField,
} from "./shared";

const TYPE_LABELS: Record<string, string> = {
  media: "Hero media",
  content: "Content / skill",
  ColorImage: "Section image",
};

export const myStoryPage = defineType({
  name: "myStoryPage",
  title: "Story page",
  type: "document",
  icon: ComposeIcon,
  fields: [
    defineField({
      name: "type",
      title: "Type",
      type: "string",
      description:
        "Hero media: hero image/video for a theme or language. Content / skill: intro text, or a skill card (Header = category). Section image: background image used by a section.",
      options: {
        list: [
          { title: TYPE_LABELS.media, value: "media" },
          { title: TYPE_LABELS.content, value: "content" },
          { title: TYPE_LABELS.ColorImage, value: "ColorImage" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      description:
        "Some entries are looked up by name, so keep these exact: section1Body-en / section1Body-ar (intro text), section1BodyImage-1-dark / -light, section2BackImage-1-dark / -light. For skill cards this is the skill shown on the card.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "colorMode",
      title: "Color mode",
      type: "string",
      description:
        "Theme this entry belongs to. Hero media uses dark / light; the Technical skills background uses dark3 / light3.",
      hidden: ({ document }) => document?.type === "content",
    }),
    languageField,
    defineField({
      name: "header",
      title: "Header",
      type: "string",
      description:
        "Intro heading, or for skill cards the category: frontend, Data or Other.",
      hidden: ({ document }) => document?.type !== "content",
    }),
    defineField({
      name: "content",
      title: "Content",
      type: "array",
      of: [{ type: "block" }],
      hidden: ({ document }) => document?.type !== "content",
    }),
    imageField,
    defineField({
      name: "video",
      title: "Video",
      type: "file",
      description:
        "Short looping MP4 (H.264, no audio, ideally under 2 MB). It autoplays muted.",
      options: { accept: "video/mp4,video/webm" },
      hidden: ({ document }) => document?.type !== "media",
    }),
    legacyBlurField,
  ],
  preview: {
    select: {
      title: "name",
      type: "type",
      language: "language",
      colorMode: "colorMode",
      header: "header",
      media: "image",
    },
    prepare({ title, type, language, colorMode, header, media }) {
      return {
        title,
        subtitle: joinSubtitle(
          TYPE_LABELS[type] ?? type,
          header,
          languageLabel(language),
          colorMode?.trim()
        ),
        media,
      };
    },
  },
});
