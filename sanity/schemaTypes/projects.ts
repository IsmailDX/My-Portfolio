import { defineArrayMember, defineField, defineType } from "sanity";
import { RocketIcon } from "@sanity/icons";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { requireEnglish } from "./fieldTypes";

// A project card, in both languages. Drag projects into order in the
// Projects list.
export const projects = defineType({
  name: "projects",
  title: "Project",
  type: "document",
  icon: RocketIcon,
  fields: [
    defineField({
      name: "title",
      title: "Project name",
      type: "localeString",
      validation: requireEnglish,
    }),
    defineField({
      name: "image",
      title: "Screenshot",
      type: "image",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "summary",
      title: "Description",
      type: "localeBlockContent",
      validation: requireEnglish,
    }),
    defineField({
      name: "stack",
      title: "Tech stack",
      type: "array",
      description:
        "Shown as #tags on the card, in this order (drag to reorder). Search your skills or tools; if one is missing, use “Create new”. Tag colours are set on the skill or tool.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "myStoryPage" }, { type: "tool" }],
          // Only skills (they have a category) and tools.
          options: { filter: '_type == "tool" || defined(header)' },
        }),
      ],
      validation: (rule) => rule.unique().error("This one is already in the stack."),
    }),
    defineField({
      name: "webLink",
      title: "Link",
      type: "url",
      description: "The live site or repository the card opens.",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "technologies",
      title: "Old tags (replaced by Tech stack)",
      type: "array",
      description: "Typed-in tags from before. The card uses them only while Tech stack is empty.",
      readOnly: true,
      hidden: ({ value }) => !Array.isArray(value) || value.length === 0,
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "tech", title: "Tech", type: "string" }),
            defineField({ name: "color", title: "Color", type: "string" }),
          ],
          preview: { select: { title: "tech", subtitle: "color" } },
        }),
      ],
    }),
    orderRankField({ type: "projects" }),
  ],
  orderings: [orderRankOrdering],
  preview: {
    select: { title: "title.en", media: "image", link: "webLink" },
    prepare: ({ title, media, link }) => ({
      title: title || "New project",
      subtitle: link?.replace(/^https?:\/\//, "").replace(/\/$/, ""),
      media,
    }),
  },
});
