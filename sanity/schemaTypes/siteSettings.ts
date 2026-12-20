import { defineField, defineType } from "sanity";
import { CogIcon } from "@sanity/icons";

// Single document (id "siteSettings") for site-wide content.
export const SITE_SETTINGS_ID = "siteSettings";

const assetRef = (value: unknown) =>
  (value as { asset?: { _ref?: string } } | undefined)?.asset?._ref;

// Large videos slow the page for visitors on mobile data; past this the
// Studio warns, but still lets you publish.
const VIDEO_WARN_BYTES = 15 * 1024 * 1024;

const contactVideoField = (name: string, title: string, description: string) =>
  defineField({
    name,
    title,
    type: "file",
    fieldset: "contact",
    description: `${description} Use an MP4 or WebM of 15 MB or less; a short, dark, slow-moving clip works best behind text. Sound is never played.`,
    options: { accept: "video/mp4,video/webm" },
    validation: (rule) => [
      rule.custom((value) => {
        const ref = assetRef(value);
        return !ref || /-(mp4|webm)$/.test(ref) ? true : "Please upload an MP4 or WebM video.";
      }),
      rule
        .custom(async (value, context) => {
          const ref = assetRef(value);
          if (!ref) return true;
          const size = await context
            .getClient({ apiVersion: "2024-01-25" })
            .fetch<number | null>("*[_id == $ref][0].size", { ref });
          return size && size > VIDEO_WARN_BYTES
            ? `This video is ${(size / 1024 / 1024).toFixed(1)} MB. Under 15 MB loads much faster on phones.`
            : true;
        })
        .warning(),
    ],
  });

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
          const ref = assetRef(value);
          return !ref || ref.endsWith("-pdf") ? true : "Please upload a PDF file.";
        }),
    }),
    contactVideoField(
      "contactVideoDark",
      "Contact background video (dark mode)",
      "Plays silently behind the contact form in dark mode, in a loop. Without one, the dark forest picture is shown."
    ),
    contactVideoField(
      "contactVideoLight",
      "Contact background video (light mode)",
      "Plays silently behind the contact form in light mode, in a loop. Without one, the clouds picture is shown."
    ),
  ],
  fieldsets: [
    {
      name: "contact",
      title: "Contact section",
      options: { collapsible: false },
    },
  ],
  preview: {
    prepare: () => ({ title: "Site settings", subtitle: "CV and contact section" }),
  },
});
