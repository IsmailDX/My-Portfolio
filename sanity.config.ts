"use client";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { media } from "sanity-plugin-media";
import { schemaTypes } from "./sanity/schemaTypes";
import { structure } from "./sanity/structure";
import { apiVersion, dataset, projectId } from "./sanity/env";
import { EldenNavbar, StudioIcon, eldenTheme } from "./sanity/theme";

export default defineConfig({
  projectId,
  dataset,
  title: "Ismail's Portfolio",
  basePath: "/admin",
  icon: StudioIcon,
  theme: eldenTheme,
  studio: { components: { navbar: EldenNavbar } },
  plugins: [
    structureTool({ structure }),
    // "Media" tab: browse, search, tag and upload every image and video in
    // one place, and pick from it when filling an image field.
    media(),
    // GROQ playground for testing queries inside the Studio.
    visionTool({ defaultApiVersion: apiVersion }),
  ],
  document: {
    // Site settings is a single document: open it from the sidebar; it
    // cannot be created from the "+" menu, duplicated or deleted. Media tags
    // are made inside the Media tab, not from "+".
    newDocumentOptions: (previous) =>
      previous.filter((item) => !["siteSettings", "media.tag"].includes(item.templateId)),
    actions: (previous, context) =>
      context.schemaType === "siteSettings"
        ? previous.filter(({ action }) =>
            ["publish", "discardChanges", "restore"].includes(action ?? "")
          )
        : previous,
  },
  schema: {
    types: schemaTypes,
    // Pre-filled starting points, so new entries land in the right place.
    templates: (previous) => [
      ...previous.filter(
        (template) =>
          template.schemaType !== "myStoryPage" && template.schemaType !== "education"
      ),
      {
        id: "skill-card",
        title: "Skill card",
        schemaType: "myStoryPage",
        parameters: [{ name: "category", type: "string" }],
        value: (params: { category?: string } | undefined) => ({
          type: "content",
          header: params?.category ?? "frontend",
        }),
      },
      {
        id: "education-degree",
        title: "Degree or diploma",
        schemaType: "education",
        value: { type: "education" },
      },
      {
        id: "education-certificate",
        title: "Certificate",
        schemaType: "education",
        value: { type: "certificate" },
      },
    ],
  },
});
