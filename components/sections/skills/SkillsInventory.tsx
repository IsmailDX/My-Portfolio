"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import type { PortableTextBlock } from "@portabletext/react";
import {
  GiAnvil,
  GiBroadsword,
  GiCrystalBall,
  GiCrossedSwords,
  GiKnapsack,
  GiMagicSwirl,
  GiScrollUnfurled,
} from "react-icons/gi";
import type { IconType } from "react-icons";
import type { Content, Experience, Project } from "@/types/sanity";
import type { Language } from "@/lib/preferences";
import { sanityLoader } from "@/lib/sanityImage";
import { mentionsSkill, normaliseSkill, skillLore } from "@/lib/skillLore";
import { projectTags } from "@/lib/projectTags";
import { playSound, sounds } from "@/lib/sound";

// The skills section as an Elden Ring style inventory: category tabs and an
// item grid on the left, the inspected item in the middle, and a "character
// status" summary on the right. Hovering, focusing or tapping an item
// inspects it; arrow keys move through the grid and Q / E switch category.

type Props = {
  skills: Content[];
  experience: Experience[];
  projects: Project[];
  language: Language;
};

type Category = { key: string; icon: IconType; en: string; ar: string };

const CATEGORIES: Category[] = [
  { key: "frontend", icon: GiBroadsword, en: "Frontend Development", ar: "تطوير الواجهات" },
  { key: "Data", icon: GiCrystalBall, en: "Data Analysis & Science", ar: "تحليل وعلوم البيانات" },
  { key: "Other", icon: GiAnvil, en: "Other Skills", ar: "مهارات أخرى" },
];

const TEXT = {
  en: {
    inventory: "Inventory",
    projects: "Projects",
    roles: "Roles",
    effect: "Item Effect",
    obtained: "Obtained",
    usedAt: "Wielded at",
    usedIn: "Used in",
    mainStack: "Core stack",
    switch: "Switch category",
    prev: "Previous category",
    next: "Next category",
    more: (n: number) => `+${n} more`,
  },
  ar: {
    inventory: "الحقيبة",
    projects: "المشاريع",
    roles: "الوظائف",
    effect: "التأثير",
    obtained: "مصدر الاكتساب",
    usedAt: "استُخدم في",
    usedIn: "ظهر في",
    mainStack: "الأدوات الأساسية",
    switch: "تبديل الفئة",
    prev: "الفئة السابقة",
    next: "الفئة التالية",
    more: (n: number) => `+${n} أخرى`,
  },
} as const;

/** The grid is padded with empty slots like the game's (two rows at least). */
const MIN_SLOTS = 10;

const plainText = (blocks?: PortableTextBlock[]) =>
  (blocks ?? [])
    .map((block) =>
      Array.isArray(block.children)
        ? block.children.map((child) => ("text" in child ? String(child.text) : "")).join("")
        : ""
    )
    .join("\n");

type Item = {
  skill: Content;
  category: Category;
  kind?: string;
  effect?: string;
  projects: Project[];
  roles: Experience[];
};

const SkillsInventory = ({ skills, experience, projects, language }: Props) => {
  const t = TEXT[language];
  const isArabic = language === "ar";

  // Which projects and jobs mention each skill, so the numbers are real.
  const items = useMemo(() => {
    const projectText = projects.map(
      (project) => `${project.projectTitle} ${plainText(project.description)}`
    );
    const roleText = experience.map(
      (role) => `${role.jobTitle} ${plainText(role.responsibilities)}`
    );
    const result: Item[] = [];
    for (const category of CATEGORIES) {
      for (const skill of skills) {
        if (skill.header !== category.key) continue;
        const key = normaliseSkill(skill.name);
        const lore = skillLore(skill.name);
        result.push({
          skill,
          category,
          kind: lore?.kind[language],
          effect:
            (isArabic ? skill.descriptionAr : skill.description)?.trim() ||
            lore?.effect[language],
          projects: projects.filter(
            (project, index) =>
              projectTags(project).some(
                (tag) => tag.key === skill._id || normaliseSkill(tag.label) === key
              ) ||
              mentionsSkill(skill.name, projectText[index])
          ),
          roles: experience.filter((_, index) => mentionsSkill(skill.name, roleText[index])),
        });
      }
    }
    return result;
  }, [skills, projects, experience, language, isArabic]);

  const categories = CATEGORIES.filter((category) =>
    items.some((item) => item.category.key === category.key)
  );
  const [categoryKey, setCategoryKey] = useState(categories[0]?.key);
  const [selectedId, setSelectedId] = useState<string | undefined>(
    items.find((item) => item.category.key === categories[0]?.key)?.skill._id
  );
  const gridRef = useRef<HTMLDivElement>(null);
  // Switching category from the keyboard unmounts the focused slot; hand
  // focus to the new selection so Q / E and the arrows keep working.
  const refocus = useRef(false);
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>('[data-selected="true"]')?.focus();
  }, [categoryKey]);

  const visible = items.filter((item) => item.category.key === categoryKey);
  const selected =
    items.find((item) => item.skill._id === selectedId) ?? visible[0] ?? items[0];
  const activeCategory = categories.find((category) => category.key === categoryKey);

  const mainStack = useMemo(
    () =>
      [...items]
        .map((item, index) => ({ item, index, score: item.roles.length * 2 + item.projects.length }))
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score || a.index - b.index)
        .slice(0, 6)
        .map(({ item }) => item),
    [items]
  );

  const inspect = useCallback(
    (id: string, withSound = true) => {
      if (id === selectedId) return;
      setSelectedId(id);
      if (withSound) playSound(sounds.hover, 0.06);
    },
    [selectedId]
  );

  const showCategory = useCallback(
    (key: string, focusId?: string) => {
      setCategoryKey(key);
      const first = focusId ?? items.find((item) => item.category.key === key)?.skill._id;
      if (first) setSelectedId(first);
      playSound(sounds.click, 0.1);
    },
    [items]
  );

  const stepCategory = (step: number) => {
    const index = categories.findIndex((category) => category.key === categoryKey);
    const next = categories[(index + step + categories.length) % categories.length];
    if (next) showCategory(next.key);
  };

  // Arrow keys move through the grid (columns read from the live layout).
  const handleGridKey = (event: React.KeyboardEvent) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 0, ArrowDown: 0 };
    if (!(event.key in moves) || !gridRef.current) return;
    event.preventDefault();
    const columns = getComputedStyle(gridRef.current).gridTemplateColumns.split(" ").length;
    const index = visible.findIndex((item) => item.skill._id === selected?.skill._id);
    const horizontal = moves[event.key] * (isArabic ? -1 : 1);
    const step =
      event.key === "ArrowUp" ? -columns : event.key === "ArrowDown" ? columns : horizontal;
    const target = visible[Math.min(Math.max(index + step, 0), visible.length - 1)];
    if (!target) return;
    inspect(target.skill._id);
    gridRef.current
      .querySelector<HTMLButtonElement>(`[data-id="${target.skill._id}"]`)
      ?.focus();
  };

  const handleRootKey = (event: React.KeyboardEvent) => {
    const key = event.key.toLowerCase();
    if (key !== "q" && key !== "e") return;
    refocus.current = gridRef.current?.contains(document.activeElement) ?? false;
    stepCategory((key === "q" ? -1 : 1) * (isArabic ? -1 : 1));
  };

  const slots = Math.max(MIN_SLOTS, Math.ceil(visible.length / 5) * 5);
  const latin = "font-garamond";
  const body = isArabic ? "arabic" : latin;

  const obtainedLines = (item: Item) => [
    ...(item.roles.length
      ? [`${t.usedAt}: ${Array.from(new Set(item.roles.map((role) => role.company))).join(" · ")}`]
      : []),
    ...(item.projects.length
      ? [
          `${t.usedIn}: ${item.projects
            .slice(0, 2)
            .map((project) => project.projectTitle.trim())
            .join(", ")}${item.projects.length > 2 ? ` ${t.more(item.projects.length - 2)}` : ""}`,
        ]
      : []),
  ];

  if (!selected || !activeCategory) return null;

  const categoryLabel = isArabic ? activeCategory.ar : activeCategory.en;

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      onKeyDown={handleRootKey}
      className={`inv w-full max-w-[1240px] mx-auto text-[#e7e1cf] ${body}`}
    >
      {/* Title bar */}
      <div className="inv-titlebar flex items-center gap-3 md:gap-4 py-1.5 ps-3 md:ps-5 mb-4 md:mb-6">
        <span className="inv-frame flex items-center justify-center w-9 h-9 md:w-10 md:h-10 shrink-0">
          <GiKnapsack className="w-6 h-6 text-[#cbbd95]" aria-hidden />
        </span>
        <span className="text-[22px] md:text-[26px] tracking-wide">{t.inventory}</span>

        {/* Core stack: the most used skills, one hover away. */}
        {mainStack.length > 0 && (
          <div className="ms-auto pe-2 md:pe-4 flex items-center gap-3">
            <span className="hidden md:flex items-center gap-2 text-[16px] text-[#d6cdb2]">
              <GiCrossedSwords aria-hidden className="w-4 h-4 text-[#cbbd95]" />
              {t.mainStack}
            </span>
            <div className="flex gap-1" role="group" aria-label={t.mainStack}>
              {mainStack.map((item) => (
                <button
                  key={item.skill._id}
                  type="button"
                  title={item.skill.name}
                  aria-label={item.skill.name}
                  data-selected={item.skill._id === selected.skill._id}
                  onMouseEnter={() => {
                    if (item.category.key !== categoryKey) setCategoryKey(item.category.key);
                    inspect(item.skill._id);
                  }}
                  onClick={() => showCategory(item.category.key, item.skill._id)}
                  className="inv-slot w-8 h-8 md:w-9 md:h-9"
                >
                  {item.skill.image && (
                    <Image
                      loader={sanityLoader}
                      src={item.skill.image}
                      width={192}
                      height={192}
                      sizes="120px"
                      alt=""
                      className="w-[68%] h-[68%] object-contain"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-y-8 lg:gap-x-10 xl:gap-x-14 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)]">
        {/* Left: tabs + grid */}
        <div className="inv-panel w-full max-w-[460px] mx-auto lg:mx-0 px-3 md:px-5 pt-2 pb-4 self-start">
          <p className="text-[18px] md:text-[20px] text-[#d6cdb2] pb-2">{categoryLabel}</p>
          <div className="inv-rule" />
          <div className="flex items-center justify-between py-1.5" role="group" aria-label={t.switch}>
            <button type="button" className="inv-bumper" onClick={() => stepCategory(-1)} aria-label={t.prev}>
              {isArabic ? "E" : "Q"}
            </button>
            {categories.map((category) => {
              const Icon = category.icon;
              const active = category.key === categoryKey;
              return (
                <button
                  key={category.key}
                  type="button"
                  aria-pressed={active}
                  aria-label={isArabic ? category.ar : category.en}
                  title={isArabic ? category.ar : category.en}
                  onClick={() => showCategory(category.key)}
                  className="inv-tab"
                >
                  <Icon aria-hidden className="w-7 h-7 md:w-8 md:h-8" />
                </button>
              );
            })}
            <button type="button" className="inv-bumper" onClick={() => stepCategory(1)} aria-label={t.next}>
              {isArabic ? "Q" : "E"}
            </button>
          </div>
          <div className="inv-rule" />

          {/* The game repeats the item name above the grid. On phones the
              details sit right below, so it would only repeat itself. */}
          <p className={`${latin} hidden lg:block text-[19px] pt-2.5 pb-2.5 truncate`} dir="auto">
            {selected.skill.name}
          </p>

          <div
            ref={gridRef}
            role="group"
            aria-label={categoryLabel}
            onKeyDown={handleGridKey}
            className="grid grid-cols-5 gap-1.5 pt-3 lg:pt-0"
          >
            {Array.from({ length: slots }, (_, index) => {
              const item = visible[index];
              if (!item) return <div key={`empty-${index}`} className="inv-tile inv-tile-empty" aria-hidden />;
              const isSelected = item.skill._id === selected.skill._id;
              return (
                <button
                  key={item.skill._id}
                  type="button"
                  data-id={item.skill._id}
                  data-selected={isSelected}
                  aria-pressed={isSelected}
                  aria-label={item.skill.name}
                  tabIndex={isSelected ? 0 : -1}
                  onMouseEnter={() => inspect(item.skill._id)}
                  onFocus={() => inspect(item.skill._id, false)}
                  onClick={() => inspect(item.skill._id)}
                  className="inv-tile"
                >
                  {item.skill.image && (
                    <Image
                      loader={sanityLoader}
                      src={item.skill.image}
                      width={192}
                      height={192}
                      sizes="120px"
                      alt=""
                      className="inv-icon"
                    />
                  )}
                  {item.projects.length > 0 && (
                    <span className={`inv-count ${latin}`}>{item.projects.length}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: the inspected item. Every item's details are stacked in
            one grid cell and only the selected one is visible, so the area
            is always as tall as the fullest item: hovering never shifts the
            page and nothing gets cut off, whatever the screen width. */}
        <div className="grid min-w-0 w-full max-w-[460px] lg:max-w-none mx-auto lg:mx-0 px-1 lg:px-0">
          {items.map((item) => {
            const isSelected = item.skill._id === selected.skill._id;
            return (
              <div
                key={item.skill._id}
                aria-hidden={!isSelected}
                className={`[grid-area:1/1] ${isSelected ? "inv-fade" : "invisible"}`}
              >
                <Details
                  item={item}
                  obtained={obtainedLines(item)}
                  showImage={isSelected}
                  totals={{ projects: projects.length, roles: experience.length }}
                  t={t}
                  latin={latin}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

type DetailsProps = {
  item: Item;
  obtained: string[];
  showImage: boolean;
  totals: { projects: number; roles: number };
  t: (typeof TEXT)[Language];
  latin: string;
};

function Details({ item, obtained, showImage, totals, t, latin }: DetailsProps) {
  const hasStats = item.projects.length > 0 || item.roles.length > 0;
  return (
    <>
      <div className="flex items-start gap-4 md:gap-6">
        <div className="min-w-0 flex-1">
          <h3 className={`${latin} text-[26px] md:text-[32px] leading-tight break-words`} dir="auto">
            {item.skill.name}
          </h3>
          <div className="inv-sideline ps-4 md:ps-5 mt-1.5">
            {item.kind && <p className="text-[17px] md:text-[19px] text-[#d6cdb2]">{item.kind}</p>}
            {hasStats && (
              <div className="pt-2 space-y-0.5 text-[16px] md:text-[18px]">
                {item.projects.length > 0 && (
                  <StatRow label={t.projects} value={item.projects.length} max={totals.projects} latin={latin} />
                )}
                {item.roles.length > 0 && (
                  <StatRow label={t.roles} value={item.roles.length} max={totals.roles} latin={latin} />
                )}
              </div>
            )}
          </div>
        </div>
        <div className="inv-frame inv-frame-lg shrink-0 flex items-center justify-center w-[84px] h-[84px] md:w-[112px] md:h-[112px] mt-1 me-1">
          {showImage && item.skill.image && (
            <Image
              loader={sanityLoader}
              src={item.skill.image}
              width={192}
              height={192}
              sizes="120px"
              alt=""
              className="w-[62%] h-[62%] object-contain drop-shadow-[0_0_12px_rgba(255,240,200,0.25)]"
            />
          )}
        </div>
      </div>

      {item.effect && (
        <Block icon={GiMagicSwirl} title={t.effect}>
          <p>{item.effect}</p>
        </Block>
      )}

      {obtained.length > 0 && (
        <Block icon={GiScrollUnfurled} title={t.obtained}>
          {obtained.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </Block>
      )}
    </>
  );
}

/** A titled block of the item description ("Item Effect", "Obtained"). */
function Block({ icon: Icon, title, children }: { icon: IconType; title: string; children: React.ReactNode }) {
  return (
    <div className="pt-4 md:pt-5">
      <p className="flex items-center gap-2 text-[17px] md:text-[19px] text-[#e2d9bd]">
        <Icon aria-hidden className="w-[18px] h-[18px] text-[#cbbd95]" />
        {title}
      </p>
      <div className="inv-sideline ps-4 md:ps-5 ms-2 pt-1 space-y-0.5 text-[15.5px] md:text-[17.5px] leading-relaxed text-[#ddd6c2]">
        {children}
      </div>
    </div>
  );
}

function StatRow({ label, value, max, latin }: { label: string; value: number; max: number; latin: string }) {
  return (
    <div className="flex items-baseline justify-between max-w-[340px]">
      <span>{label}</span>
      <span className={`${latin} tabular-nums text-[#ece6d3]`} dir="ltr">
        <span className="inline-block w-[2.2ch] text-right">{value}</span>
        <span className="px-2 text-[#a79f88]">/</span>
        <span className="inline-block w-[2.2ch] text-right">{max}</span>
      </span>
    </div>
  );
}

export default SkillsInventory;
