import { defineField, defineType } from "sanity";
import { ComposeIcon } from "@sanity/icons";
import { joinSubtitle, languageLabel, legacyBlurField } from "./shared";
import { EntryNameInput } from "../components/EntryNameInput";
import { HeaderInput } from "../components/HeaderInput";
import { TagColorInput } from "../components/TagColorInput";
import {
  SKILL_CATEGORIES,
  STORY_ENTRIES,
  isIntroText,
  isKnownEntry,
  isSkillCard,
  skillCategoryLabel,
} from "../storyEntries";

const TYPE_LABELS: Record<string, string> = {
  media: "Hero media",
  content: "Text or skill card",
  ColorImage: "Section image",
};

type Doc = { type?: string; name?: string; language?: string } | undefined;
const doc = (value: unknown) => value as Doc;

// Entries the site looks up by key: their key, kind, theme and language are
// locked so they cannot be disconnected from the page by accident.
const lockedForKnownEntries = ({ document }: { document?: unknown }) =>
  isKnownEntry(doc(document)?.name);

export const myStoryPage = defineType({
  name: "myStoryPage",
  title: "Story page entry",
  type: "document",
  icon: ComposeIcon,
  description:
    "Images, text and skill cards of the story page. Most entries are fixed slots; skill cards can be added freely.",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      description:
        "For a skill card: the skill shown on the card (e.g. React). Other entries use a fixed key that connects them to the site.",
      readOnly: ({ value }) => isKnownEntry(value),
      components: { input: EntryNameInput },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "type",
      title: "Kind",
      type: "string",
      options: {
        list: Object.entries(TYPE_LABELS).map(([value, title]) => ({ title, value })),
        layout: "radio",
        direction: "horizontal",
      },
      readOnly: lockedForKnownEntries,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "header",
      title: "Heading or skill category",
      type: "string",
      description:
        "Introduction: the section heading. Skill card: the group it appears in on the site.",
      components: { input: HeaderInput },
      hidden: ({ document }) => doc(document)?.type !== "content",
      validation: (rule) =>
        rule.custom((value, context) => {
          if (!isSkillCard(doc(context.document))) return true;
          return SKILL_CATEGORIES.some((category) => category.value === value)
            ? true
            : "Choose a category for this skill card.";
        }),
    }),
    defineField({
      name: "description",
      title: "Description (English)",
      type: "text",
      rows: 3,
      description:
        "Shown when a visitor hovers this skill in the inventory. Leave empty to use the site's built-in description (common skills have one).",
      hidden: ({ document }) => !isSkillCard(doc(document)),
      validation: (rule) => rule.max(280),
    }),
    defineField({
      name: "descriptionAr",
      title: "Description (Arabic)",
      type: "text",
      rows: 3,
      description: "The same, for the Arabic version. Empty uses the built-in one.",
      hidden: ({ document }) => !isSkillCard(doc(document)),
      validation: (rule) => rule.max(280),
    }),
    defineField({
      name: "tagColor",
      title: "Tag colour",
      type: "string",
      description: "Colour of its #tag on project cards that use this skill. Auto picks one from the name.",
      components: { input: TagColorInput },
      hidden: ({ document }) => !isSkillCard(doc(document)),
    }),
    defineField({
      name: "order",
      title: "Display order",
      type: "number",
      description: "Position in its category (0 = first). Empty goes last, alphabetically.",
      hidden: ({ document }) => !isSkillCard(doc(document)),
    }),
    defineField({
      name: "content",
      title: "Text",
      type: "array",
      of: [{ type: "block" }],
      hidden: ({ document }) => !isIntroText(doc(document)),
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      description:
        "Hero: the cut-out photo. Title art: the artwork. Skill card: the logo. Section images: the background or artwork.",
      options: { hotspot: true },
      hidden: ({ document }) => isIntroText(doc(document)),
    }),
    defineField({
      name: "video",
      title: "Looping video",
      type: "file",
      description:
        "Short looping MP4 (H.264, no audio, ideally under 2 MB). It autoplays muted behind the hero photo.",
      options: { accept: "video/mp4,video/webm" },
      hidden: ({ document }) => {
        const d = doc(document);
        return d?.type !== "media" || Boolean(d?.language);
      },
    }),
    defineField({
      name: "colorMode",
      title: "Theme",
      type: "string",
      description: "Which theme (dark or light mode) shows this entry.",
      readOnly: lockedForKnownEntries,
      hidden: ({ document }) => {
        const d = doc(document);
        return d?.type === "content" || (d?.type === "media" && Boolean(d?.language));
      },
    }),
    defineField({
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
      readOnly: lockedForKnownEntries,
      hidden: ({ document }) => {
        const d = doc(document);
        return isSkillCard(d) || d?.type === "ColorImage" || (d?.type === "media" && !d?.language);
      },
    }),
    legacyBlurField,
  ],
  orderings: [
    { title: "Name", name: "nameAsc", by: [{ field: "name", direction: "asc" }] },
  ],
  preview: {
    select: {
      name: "name",
      type: "type",
      language: "language",
      colorMode: "colorMode",
      header: "header",
      media: "image",
    },
    prepare({ name, type, language, colorMode, header, media }) {
      const entry = name ? STORY_ENTRIES[name] : undefined;
      if (entry) return { title: entry.title, subtitle: `Key: ${name}`, media };
      if (isSkillCard({ type, name })) {
        return {
          title: name,
          subtitle: joinSubtitle("Skill card", skillCategoryLabel(header) ?? "No category"),
          media,
        };
      }
      return {
        title: name,
        subtitle: joinSubtitle(TYPE_LABELS[type] ?? type, languageLabel(language), colorMode?.trim()),
        media,
      };
    },
  },
});
