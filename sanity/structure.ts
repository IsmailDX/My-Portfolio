import type { StructureResolver } from "sanity/structure";
import {
  BookIcon,
  CaseIcon,
  ComposeIcon,
  DocumentTextIcon,
  ImagesIcon,
  PlayIcon,
  RocketIcon,
  StarIcon,
} from "@sanity/icons";

// Sidebar grouped the way the site is laid out, instead of one flat list.
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Portfolio")
    .items([
      S.listItem()
        .title("Story page")
        .icon(ComposeIcon)
        .child(
          S.list()
            .title("Story page")
            .items([
              S.listItem()
                .title("Hero media")
                .icon(PlayIcon)
                .child(
                  S.documentList()
                    .title("Hero media")
                    .filter('_type == "myStoryPage" && type == "media"')
                ),
              S.listItem()
                .title("Intro text")
                .icon(DocumentTextIcon)
                .child(
                  S.documentList()
                    .title("Intro text")
                    .filter(
                      '_type == "myStoryPage" && type == "content" && name match "section1Body*"'
                    )
                ),
              S.listItem()
                .title("Skills")
                .icon(StarIcon)
                .child(
                  S.documentList()
                    .title("Skills")
                    .filter(
                      '_type == "myStoryPage" && type == "content" && !(name match "section1Body*")'
                    )
                    .defaultOrdering([{ field: "header", direction: "asc" }])
                ),
              S.listItem()
                .title("Section images")
                .icon(ImagesIcon)
                .child(
                  S.documentList()
                    .title("Section images")
                    .filter('_type == "myStoryPage" && type == "ColorImage"')
                ),
              S.divider(),
              S.documentTypeListItem("myStoryPage").title("All story entries"),
            ])
        ),
      S.divider(),
      S.documentTypeListItem("experience")
        .title("Experience")
        .icon(CaseIcon),
      S.listItem()
        .title("Education & certificates")
        .icon(BookIcon)
        .child(
          S.list()
            .title("Education & certificates")
            .items([
              S.listItem()
                .title("Degrees")
                .child(
                  S.documentList()
                    .title("Degrees")
                    .filter('_type == "education" && type != "certificate"')
                ),
              S.listItem()
                .title("Certificates")
                .child(
                  S.documentList()
                    .title("Certificates")
                    .filter('_type == "education" && type == "certificate"')
                    .defaultOrdering([{ field: "order", direction: "asc" }])
                ),
            ])
        ),
      S.documentTypeListItem("projects").title("Projects").icon(RocketIcon),
    ]);
