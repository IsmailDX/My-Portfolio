"use client";
import React, { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { PortableText } from "@portabletext/react";
import type { Project } from "@/types/sanity";
import type { Language } from "@/lib/preferences";
import { sanityLoader } from "@/lib/sanityImage";
import { projectTags, type ProjectTag } from "@/lib/projectTags";
import { useInView } from "@/lib/useInView";
import { trackEvent } from "@/components/shared/Analytics";
import PsGlyph from "@/components/shared/PsGlyph";

type Props = {
  project: Project;
  index: number;
  language: Language;
};

const copy = {
  en: { more: "Read more", visit: "Visit site", back: "Back", newTab: "opens in a new tab" },
  ar: { more: "اقرأ المزيد", visit: "زيارة الموقع", back: "رجوع", newTab: "يفتح في نافذة جديدة" },
} as const;
type Copy = (typeof copy)[Language];

// "https://www.example.com/path" → "example.com": the card's item-type line.
const hostOf = (url?: string) => {
  if (!url) return undefined;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
};

const Stack = ({ tags }: { tags: ProjectTag[] }) =>
  tags.length > 0 ? (
    <ul className="prj-stack" aria-label="Tech stack">
      {tags.map((tag) => (
        <li key={tag.key} style={{ "--tag": tag.color } as React.CSSProperties}>
          {tag.label}
        </li>
      ))}
    </ul>
  ) : null;

const track = (project: Project) =>
  trackEvent("project_click", { project: project.projectTitle?.trim(), link_url: project.webLink });

// A project as an item from the game's inventory, laid out as a row: the
// screenshot in a framed slot beside its name and three lines of lore, and
// the tech stack as runes on a strip beneath. The whole
// card opens the site; "Read more" inspects the item in a panel with the
// full description.
const ProjectCard = ({ project, index, language }: Props) => {
  const t = copy[language];
  const ref = useRef<HTMLLIElement>(null);
  const loreRef = useRef<HTMLDivElement>(null);
  const revealed = useInView(ref, { once: true, rootMargin: "0px 0px -12% 0px" });
  const titleId = useId();
  const [clamped, setClamped] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const host = hostOf(project.webLink);
  const tags = projectTags(project);
  const title = project.projectTitle?.trim();
  // Projects are written in English; the card reads in its own direction.
  const contentDir = project.language === "ar" ? "rtl" : "ltr";

  // Offer "Read more" only when the lore is actually cut off.
  useEffect(() => {
    const lore = loreRef.current;
    if (!lore) return;
    const measure = () => setClamped(lore.scrollHeight > lore.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(lore);
    return () => observer.disconnect();
  }, []);

  return (
    <li
      ref={ref}
      data-revealed={revealed}
      className="prj-item"
      style={{ transitionDelay: `${(index % 3) * 110}ms` }}
    >
      <article aria-labelledby={titleId} dir={contentDir} className="prj-card">
        <div className="prj-media">
          {project.image && (
            <Image
              loader={sanityLoader}
              src={project.image}
              alt=""
              fill
              sizes="(max-width: 699px) 45vw, (max-width: 1199px) 50vw, 33vw"
              className="prj-shot"
              placeholder={project.lqip ? "blur" : "empty"}
              blurDataURL={project.lqip ?? undefined}
            />
          )}
        </div>

        <div className="prj-body">
          <h3 id={titleId} className="prj-title">
            {project.webLink ? (
              // Stretched over the whole card, so the card is the link.
              <a
                href={project.webLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track(project)}
                className="prj-link"
              >
                {title}
                <span className="sr-only">, {t.newTab}</span>
              </a>
            ) : (
              title
            )}
          </h3>
          {host && <p className="prj-host">{host}</p>}

          <span className="prj-rule" aria-hidden="true" />

          {project.description && (
            <div ref={loreRef} className="prj-lore">
              <PortableText value={project.description} />
            </div>
          )}
          {clamped && (
            <button
              type="button"
              className="prj-more"
              dir={language === "ar" ? "rtl" : "ltr"}
              aria-haspopup="dialog"
              onClick={() => {
                setInspecting(true);
                trackEvent("project_details", { project: title });
              }}
            >
              {t.more}
              <span aria-hidden="true" className="prj-more-arrow" />
            </button>
          )}
        </div>

        {/* Second row: the tools, on a strip under the image and lore. */}
        {tags.length > 0 && (
          <div className="prj-foot">
            <Stack tags={tags} />
          </div>
        )}
      </article>

      {inspecting && (
        <ProjectDialog
          project={project}
          title={title}
          host={host}
          tags={tags}
          t={t}
          dir={contentDir}
          onClose={() => setInspecting(false)}
        />
      )}
    </li>
  );
};

type DialogProps = {
  project: Project;
  title?: string;
  host?: string;
  tags: ProjectTag[];
  t: Copy;
  dir: "ltr" | "rtl";
  onClose: () => void;
};

// The inspected item: a modal panel (native <dialog>: focus stays inside,
// Esc closes, focus returns to "Read more"). Clicking outside closes it.
const ProjectDialog = ({ project, title, host, tags, t, dir, onClose }: DialogProps) => {
  const ref = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    // Start at the top with focus on the panel itself: by default the
    // browser focuses (and scrolls to) the first button at the bottom.
    panelRef.current?.focus({ preventScroll: true });
    dialog.scrollTop = 0;
    // The page behind stays put while the panel is open.
    document.documentElement.classList.add("prj-modal-open");
    return () => {
      document.documentElement.classList.remove("prj-modal-open");
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-lenis-prevent
      className="prj-dialog"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) ref.current?.close();
      }}
    >
      <div ref={panelRef} tabIndex={-1} className="prj-dialog-panel" dir={dir}>
        <div className="prj-dialog-head">
          <h3 id={titleId} className="prj-dialog-title">
            {title}
          </h3>
          {host && <p className="prj-host">{host}</p>}
        </div>

        {project.image && (
          <div className="prj-media prj-dialog-media">
            <Image
              loader={sanityLoader}
              src={project.image}
              alt=""
              fill
              sizes="(max-width: 800px) 92vw, 760px"
              className="prj-shot"
              placeholder={project.lqip ? "blur" : "empty"}
              blurDataURL={project.lqip ?? undefined}
            />
          </div>
        )}

        {project.description && (
          <div className="prj-lore prj-dialog-lore">
            <PortableText value={project.description} />
          </div>
        )}

        <Stack tags={tags} />

        <div className="prj-dialog-actions">
          {project.webLink && (
            <a
              href={project.webLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track(project)}
              className="prj-action"
            >
              <PsGlyph shape="cross" />
              <span aria-hidden="true" dir="auto">
                :{t.visit}
              </span>
              <span className="sr-only">
                {t.visit}, {t.newTab}
              </span>
            </a>
          )}
          <button type="button" className="prj-action" onClick={() => ref.current?.close()}>
            <PsGlyph shape="circle" />
            <span dir="auto">:{t.back}</span>
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default ProjectCard;
