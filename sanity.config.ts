"use client";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./sanity/schemaTypes";
import { structure } from "./sanity/structure";
import { apiVersion, dataset, projectId } from "./sanity/env";

export default defineConfig({
  projectId,
  dataset,
  title: "Ismail's Portfolio",
  basePath: "/admin",
  plugins: [
    structureTool({ structure }),
    // GROQ playground for testing queries inside the Studio.
    visionTool({ defaultApiVersion: apiVersion }),
  ],
  document: {
    // Site settings is a single document: open it from the sidebar; it
    // cannot be created from the "+" menu, duplicated or deleted.
    newDocumentOptions: (previous) =>
      previous.filter((item) => item.templateId !== "siteSettings"),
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
