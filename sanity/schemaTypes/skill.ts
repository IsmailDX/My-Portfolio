import { defineField, defineType } from "sanity";
import { StarIcon } from "@sanity/icons";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { TagColorInput } from "../components/TagColorInput";

// The groups of the Technical skills inventory. Values are what the site
// matches on, so they must not change.
export const SKILL_CATEGORIES = [
  { title: "Frontend development", value: "frontend" },
  { title: "Data analysis / science", value: "Data" },
  { title: "Other skills", value: "Other" },
];

// A skill card in the Technical skills inventory, also pickable in a
// project's tech stack. Drag cards into order inside each category.
//
// The document type is still called "myStoryPage" (its name from before):
// projects point at these documents, and a type cannot be renamed in place.
export const skill = defineType({
  name: "myStoryPage",
  title: "Skill",
  type: "document",
  icon: StarIcon,
  fields: [
    defineField({
      name: "name",
      title: "Skill",
      type: "string",
      description: "As it reads on the card and in #tags, e.g. React.",
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          if (!value) return true;
          const id = context.document?._id.replace(/^drafts\./, "");
          const clash = await context
            .getClient({ apiVersion: "2024-01-01" })
            .fetch<string | null>(
              `*[_type in ["myStoryPage", "tool"] && lower(name) == lower($name) && !(_id in [$id, $draft])][0].name`,
              { name: value.trim(), id, draft: `drafts.${id}` }
            );
          return clash ? `"${clash}" already exists.` : true;
        }),
    }),
    defineField({
      name: "header",
      title: "Category",
      type: "string",
      description: "The group it appears in on the site.",
      options: { list: SKILL_CATEGORIES, layout: "radio", direction: "horizontal" },
      validation: (rule) => rule.required().error("Choose a category for this skill."),
    }),
    defineField({
      name: "image",
      title: "Logo",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "lore",
      title: "Hover description",
      type: "localeText",
      description:
        "Shown when a visitor hovers the skill. Leave empty to use the site's built-in description (common skills have one in both languages).",
      validation: (rule) =>
        rule.custom((value: { en?: string; ar?: string } | undefined) =>
          (value?.en?.length ?? 0) > 280 || (value?.ar?.length ?? 0) > 280
            ? "Keep it under 280 characters."
            : true
        ),
    }),
    defineField({
      name: "tagColor",
      title: "Tag colour",
      type: "string",
      description: "Colour of its #tag on project cards. Auto picks one from the name.",
      components: { input: TagColorInput },
    }),
    orderRankField({ type: "myStoryPage" }),
  ],
  orderings: [orderRankOrdering],
  preview: {
    select: { title: "name", category: "header", media: "image" },
    prepare: ({ title, category, media }) => ({
      title: title || "New skill",
      subtitle: SKILL_CATEGORIES.find((item) => item.value === category)?.title ?? "Choose a category",
      media,
    }),
  },
});
