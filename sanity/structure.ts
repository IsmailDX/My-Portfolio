import type { StructureResolver } from "sanity/structure";
import {
  BookIcon,
  CaseIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  ImageIcon,
  PlayIcon,
  RocketIcon,
  SparklesIcon,
  StarIcon,
  WrenchIcon,
} from "@sanity/icons";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import { SKILL_CATEGORIES } from "./schemaTypes/skill";

// The sidebar follows the story page from top to bottom. Each section is one
// page with English and Arabic side by side; lists that have an order on
// the site can be dragged into that order.
export const structure: StructureResolver = (S, context) => {
  // A single fixed document, opened directly.
  const section = (id: string, title: string, icon: typeof PlayIcon) =>
    S.listItem()
      .id(id)
      .title(title)
      .icon(icon)
      .child(S.document().schemaType(id).documentId(id).title(title));

  return S.list()
    .title("Ismail's Portfolio")
    .items([
      section("storyHero", "Story hero", PlayIcon),
      section("introduction", "Introduction", DocumentTextIcon),

      S.listItem()
        .id("education")
        .title("Education")
        .icon(BookIcon)
        .child(
          S.documentTypeList("education")
            .title("Education")
            // Oldest first, as on the site.
            .filter('_type == "education" && defined(title)')
            .defaultOrdering([{ field: "graduated", direction: "asc" }])
        ),

      S.listItem()
        .id("experience")
        .title("Experience")
        .icon(CaseIcon)
        .child(
          S.documentTypeList("experience")
            .title("Experience")
            // Newest first, as on the site.
            .filter('_type == "experience" && defined(title)')
            .defaultOrdering([{ field: "startDate", direction: "desc" }])
        ),

      orderableDocumentListDeskItem({
        type: "projects",
        id: "projects",
        title: "Projects (the site shows the first 8)",
        icon: RocketIcon,
        filter: "defined(title)",
        S,
        context,
      }),
      S.documentTypeListItem("tool").title("Project tools").icon(WrenchIcon),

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
                orderableDocumentListDeskItem({
                  type: "myStoryPage",
                  id: `skills-${category.value.toLowerCase()}`,
                  title: category.title,
                  icon: StarIcon,
                  filter: "header == $category",
                  params: { category: category.value },
                  S,
                  context,
                })
              ),
              S.divider(),
              section("skillsSection", "Background image", ImageIcon),
            ])
        ),

      orderableDocumentListDeskItem({
        type: "certificate",
        id: "certificates",
        title: "Certificates",
        icon: SparklesIcon,
        S,
        context,
      }),

      S.divider(),
      section("contactSection", "Contact & CV", EnvelopeIcon),
    ]);
};
