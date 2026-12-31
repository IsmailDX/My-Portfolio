import { defineField, defineType } from "sanity";
import { DocumentTextIcon, EnvelopeIcon, ImageIcon, PlayIcon } from "@sanity/icons";
import { requireEnglish } from "./fieldTypes";

// One page per section of the story page: everything a section shows (its
// text in both languages, its images and videos for both themes) is edited
// in one place. Each is a single fixed document (see SINGLETONS).

export const storyHero = defineType({
  name: "storyHero",
  title: "Story hero",
  type: "document",
  icon: PlayIcon,
  fields: [
    defineField({
      name: "video",
      title: "Background video",
      type: "themedVideo",
      description:
        "Loops silently behind your photo at the top of the story page. A short MP4 (H.264, no audio, ideally under 2 MB). The page waits for it to start before it opens.",
    }),
    defineField({
      name: "photo",
      title: "Your photo",
      type: "themedImage",
      description: "The cut-out photo in front of the video (transparent PNG or WebP).",
    }),
    defineField({
      name: "titleArt",
      title: "“My Story” title artwork",
      type: "localeImage",
      description: "The gold title over the hero, one per language.",
    }),
  ],
  preview: { prepare: () => ({ title: "Story hero", subtitle: "Video, photo and title artwork" }) },
});

export const introduction = defineType({
  name: "introduction",
  title: "Introduction",
  type: "document",
  icon: DocumentTextIcon,
  fieldsets: [
    { name: "text", title: "Text" },
    {
      name: "background",
      title: "Background",
      description: "Behind the Introduction and Education “Status” screen.",
    },
  ],
  fields: [
    defineField({
      name: "heading",
      title: "Heading",
      type: "localeString",
      fieldset: "text",
      validation: requireEnglish,
    }),
    defineField({
      name: "body",
      title: "Text",
      type: "localeBlockContent",
      fieldset: "text",
      validation: requireEnglish,
    }),
    defineField({
      name: "video",
      title: "Background video",
      type: "themedVideo",
      fieldset: "background",
      description:
        "Loops silently. The left side is darkened for the text, so the scene shows best on the right. A short, dark, slow-moving clip works best.",
    }),
    defineField({
      name: "artwork",
      title: "Background artwork",
      type: "themedImage",
      fieldset: "background",
      description: "Shown while the video loads, or instead of it when there is none.",
    }),
  ],
  preview: { prepare: () => ({ title: "Introduction", subtitle: "Text, video and artwork" }) },
});

export const skillsSection = defineType({
  name: "skillsSection",
  title: "Skills background",
  type: "document",
  icon: ImageIcon,
  fields: [
    defineField({
      name: "background",
      title: "Background image",
      type: "themedImage",
      description: "Behind the Technical skills section.",
    }),
  ],
  preview: { prepare: () => ({ title: "Skills background" }) },
});

export const contactSection = defineType({
  name: "contactSection",
  title: "Contact & CV",
  type: "document",
  icon: EnvelopeIcon,
  fields: [
    defineField({
      name: "cv",
      title: "CV (PDF)",
      type: "file",
      description:
        "Behind “View CV” and “Skip to CV”, which open it in a new tab. Upload a new PDF and publish: the site switches to it within seconds. Visitors get it as “Ismail-Hussein-CV.pdf”, and the link /cv always points to the latest one.",
      options: { accept: "application/pdf" },
      validation: (rule) =>
        rule.custom((value) => {
          const ref = (value as { asset?: { _ref?: string } } | undefined)?.asset?._ref;
          return !ref || ref.endsWith("-pdf") ? true : "Please upload a PDF file.";
        }),
    }),
    defineField({
      name: "video",
      title: "Background video",
      type: "themedVideo",
      description:
        "Loops silently behind the contact form. Without one, a still picture is shown (dark forest / clouds).",
    }),
  ],
  preview: { prepare: () => ({ title: "Contact & CV", subtitle: "CV and background video" }) },
});

// Fixed documents: opened straight from the sidebar, never created from
// "+", duplicated or deleted. The id is the type name.
export const SINGLETONS = ["storyHero", "introduction", "skillsSection", "contactSection"];
