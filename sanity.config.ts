"use client";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { media } from "sanity-plugin-media";
import { schemaTypes } from "./sanity/schemaTypes";
import { SINGLETONS } from "./sanity/schemaTypes/sections";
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
    // Section pages are single documents: open them from the sidebar; they
    // cannot be created from the "+" menu, duplicated or deleted. Media tags
    // are made inside the Media tab, not from "+".
    newDocumentOptions: (previous) =>
      previous.filter(
        (item) => ![...SINGLETONS, "media.tag"].includes(item.templateId)
      ),
    actions: (previous, context) =>
      SINGLETONS.includes(context.schemaType)
        ? previous.filter(({ action }) =>
            ["publish", "discardChanges", "restore"].includes(action ?? "")
          )
        : previous,
  },
  schema: { types: schemaTypes },
});
