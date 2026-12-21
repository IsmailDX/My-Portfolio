import type { StructureBuilder, StructureResolver } from "sanity/structure";
import {
  BookIcon,
  CaseIcon,
  CogIcon,
  ComposeIcon,
  DocumentTextIcon,
  ImageIcon,
  PlayIcon,
  RocketIcon,
  SparklesIcon,
  StarIcon,
  WarningOutlineIcon,
  WrenchIcon,
} from "@sanity/icons";
import {
  HERO_KEYS,
  INTRO_KEYS,
  SKILLS_BACKGROUND_KEYS,
  SKILL_CATEGORIES,
} from "./storyEntries";
import { SITE_SETTINGS_ID } from "./schemaTypes/siteSettings";

// Fixed slots of the story page (looked up by key): no "create" button, so
// a duplicate cannot be added by accident.
const fixedEntries = (S: StructureBuilder, id: string, title: string, keys: string[]) =>
  S.documentList()
    .id(id)
    .title(title)
    .schemaType("myStoryPage")
    .filter('_type == "myStoryPage" && name in $keys')
    .params({ keys })
    .defaultOrdering([{ field: "name", direction: "asc" }])
    .initialValueTemplates([]);

const SKILL_FILTER =
  '_type == "myStoryPage" && type == "content" && !(name match "section1Body*")';

// The sidebar follows the story page from top to bottom.
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Ismail's Portfolio")
    .items([
      S.listItem()
        .id("hero")
        .title("Story hero")
        .icon(PlayIcon)
        .child(fixedEntries(S, "hero-entries", "Story hero", HERO_KEYS)),

      S.listItem()
        .id("introduction")
        .title("Introduction")
        .icon(DocumentTextIcon)
        .child(
          S.list()
            .id("introduction-menu")
            .title("Introduction")
            .items([
              S.listItem()
                .id("introduction-text")
                .title("Text & artwork")
                .icon(DocumentTextIcon)
                .child(fixedEntries(S, "introduction-entries", "Introduction", INTRO_KEYS)),
              // The videos live in Site settings; this opens that document
              // ("Introduction section" fields) from where you'd look for them.
              S.listItem()
                .id("introduction-videos")
                .title("Background videos")
                .icon(PlayIcon)
                .child(
                  S.document()
                    .schemaType("siteSettings")
                    .documentId(SITE_SETTINGS_ID)
                    .title("Introduction background videos")
                ),
            ])
        ),

      S.listItem()
        .id("education")
        .title("Education")
        .icon(BookIcon)
        .child(
          S.list()
            .id("education-menu")
            .title("Education")
            .items([
              S.listItem()
                .id("degrees")
                .title("Degrees & diplomas")
                .icon(BookIcon)
                .child(
                  S.documentList()
                    .id("degrees-list")
                    .title("Degrees & diplomas")
                    .schemaType("education")
                    .filter('_type == "education" && type != "certificate"')
                    .defaultOrdering([{ field: "order", direction: "asc" }])
                    .initialValueTemplates([S.initialValueTemplateItem("education-degree")])
                ),
            ])
        ),

      S.listItem()
        .id("skills")
        .title("Technical skills")
        .icon(StarIcon)
        .child(
          S.list()
            .id("skills-menu")
            .title("Technical skills")
            .items([
              ...SKILL_CATEGORIES.map((category) =>
                S.listItem()
                  .id(`skills-${category.value.toLowerCase()}`)
                  .title(category.title)
                  .icon(StarIcon)
                  .child(
                    S.documentList()
                      .id(`skills-${category.value.toLowerCase()}-list`)
                      .title(category.title)
                      .schemaType("myStoryPage")
                      .filter(`${SKILL_FILTER} && header == $category`)
                      .params({ category: category.value })
                      .defaultOrdering([{ field: "name", direction: "asc" }])
                      .initialValueTemplates([
                        S.initialValueTemplateItem("skill-card", { category: category.value }),
                      ])
                  )
              ),
              S.listItem()
                .id("skills-uncategorised")
                .title("Needs a category")
                .icon(WarningOutlineIcon)
                .child(
                  S.documentList()
                    .id("skills-uncategorised-list")
                    .title("Skill cards without a valid category")
                    .schemaType("myStoryPage")
                    .filter(`${SKILL_FILTER} && !(header in $categories)`)
                    .params({ categories: SKILL_CATEGORIES.map((category) => category.value) })
                    .initialValueTemplates([])
                ),
              S.divider(),
              S.listItem()
                .id("skills-background")
                .title("Background image")
                .icon(ImageIcon)
                .child(
                  fixedEntries(S, "skills-background-entries", "Skills background", SKILLS_BACKGROUND_KEYS)
                ),
            ])
        ),

      S.documentTypeListItem("experience").title("Experience").icon(CaseIcon),

      S.listItem()
        .id("certificates")
        .title("Certificates")
        .icon(SparklesIcon)
        .child(
          S.documentList()
            .id("certificates-list")
            .title("Certificates")
            .schemaType("education")
            .filter('_type == "education" && type == "certificate"')
            .defaultOrdering([{ field: "order", direction: "asc" }])
            .initialValueTemplates([S.initialValueTemplateItem("education-certificate")])
        ),

      S.documentTypeListItem("projects").title("Projects").icon(RocketIcon),
      S.documentTypeListItem("tool").title("Project tools").icon(WrenchIcon),

      S.divider(),

      // A single document, opened directly (no list).
      S.listItem()
        .id("site-settings")
        .title("CV & site settings")
        .icon(CogIcon)
        .child(
          S.document()
            .schemaType("siteSettings")
            .documentId(SITE_SETTINGS_ID)
            .title("CV & site settings")
        ),

      S.listItem()
        .id("all-story-entries")
        .title("All story page entries")
        .icon(ComposeIcon)
        .child(S.documentTypeList("myStoryPage").title("All story page entries")),
    ]);
