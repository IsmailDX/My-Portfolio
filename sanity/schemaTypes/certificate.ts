import { defineField, defineType } from "sanity";
import { SparklesIcon } from "@sanity/icons";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";

// A certificate in the Certificates carousel. Drag them into order in the
// Certificates list.
export const certificate = defineType({
  name: "certificate",
  title: "Certificate",
  type: "document",
  icon: SparklesIcon,
  fields: [
    defineField({
      name: "title",
      title: "Name",
      type: "localeString",
      description: "Shown on its thumbnail. Leave Arabic empty to use the English name on both pages.",
      validation: (rule) =>
        rule.custom((value: { en?: string } | undefined) =>
          value?.en?.trim() ? true : "Add the English name."
        ),
    }),
    defineField({
      name: "image",
      title: "Certificate image",
      type: "image",
      validation: (rule) => rule.required(),
    }),
    orderRankField({ type: "certificate" }),
  ],
  orderings: [orderRankOrdering],
  preview: {
    select: { title: "title.en", media: "image" },
    prepare: ({ title, media }) => ({ title: title || "New certificate", media }),
  },
});
