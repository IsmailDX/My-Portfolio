import { defineField, defineType } from "sanity";
import { WrenchIcon } from "@sanity/icons";
import { TagColorInput } from "../components/TagColorInput";

// Libraries and tools a project lists in its tech stack that aren't skill
// cards in the inventory (e.g. GSAP, Prisma). Created once, then picked on
// any project.
export const tool = defineType({
  name: "tool",
  title: "Tool",
  type: "document",
  icon: WrenchIcon,
  description: "A library or tool shown as a #tag on projects, without its own skill card.",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      description: "As it should read in the tag, e.g. GSAP or Prisma.",
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          if (!value) return true;
          const client = context.getClient({ apiVersion: "2024-01-01" });
          const id = context.document?._id.replace(/^drafts\./, "");
          const clash = await client.fetch<string | null>(
            `*[(_type == "tool" || (_type == "myStoryPage" && type == "content")) && lower(name) == lower($name) && !(_id in [$id, $draft])][0].name`,
            { name: value.trim(), id, draft: `drafts.${id}` }
          );
          return clash ? `"${clash}" already exists. Pick it on the project instead.` : true;
        }),
    }),
    defineField({
      name: "tagColor",
      title: "Tag colour",
      type: "string",
      description: "Colour of its #tag on project cards. Auto picks one from the name.",
      components: { input: TagColorInput },
    }),
  ],
  orderings: [{ title: "Name", name: "nameAsc", by: [{ field: "name", direction: "asc" }] }],
  preview: {
    select: { title: "name" },
    prepare: ({ title }) => ({ title, subtitle: "Tool" }),
  },
});
