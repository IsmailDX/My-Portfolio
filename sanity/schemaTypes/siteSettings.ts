import { defineField, defineType } from "sanity";
import { CogIcon } from "@sanity/icons";

// Single document (id "siteSettings") for site-wide content.
export const SITE_SETTINGS_ID = "siteSettings";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({
      name: "cv",
      title: "CV (PDF)",
      type: "file",
      description:
        "The file behind the “Download CV” button. Upload a new PDF and publish: the website switches to it within seconds. Visitors always download it as “Ismail-Hussein-CV.pdf”, and the link /cv always points to the latest one.",
      options: { accept: "application/pdf" },
      validation: (rule) =>
        rule.custom((value) => {
          const ref = (value as { asset?: { _ref?: string } } | undefined)?.asset?._ref;
          return !ref || ref.endsWith("-pdf") ? true : "Please upload a PDF file.";
        }),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Site settings", subtitle: "CV" }),
  },
});
