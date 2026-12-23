// One-off (Dec 2026): move the content to the bilingual, one-page-per-section
// model. Additive only: it creates the section pages and adds the new
// English + Arabic fields next to the old ones, so the site that is live
// right now keeps working until the new code is deployed. The old documents
// and fields are removed later by scripts/cleanup-bilingual.ts.
//
//   npx sanity exec scripts/migrate-bilingual.ts --with-user-token            (preview)
//   npx sanity exec scripts/migrate-bilingual.ts --with-user-token -- --apply (write)
import { getCliClient } from "sanity/cli";
import { LexoRank } from "lexorank";

const apply = process.argv.includes("--apply");
const client = getCliClient({ apiVersion: "2024-01-01" });

type Asset = { _type?: string; asset?: { _ref: string }; hotspot?: unknown; crop?: unknown };
type Entry = {
  _id: string;
  name: string;
  header?: string;
  content?: unknown[];
  image?: Asset;
  video?: Asset;
  description?: string;
  descriptionAr?: string;
};

const published = `!(_id in path("drafts.**"))`;

// Image or file value, keeping only what the new fields store.
const media = (value: Asset | undefined, type: "image" | "file") =>
  value?.asset?._ref
    ? {
        _type: type,
        asset: { _type: "reference", _ref: value.asset._ref },
        ...(value.hotspot ? { hotspot: value.hotspot } : {}),
        ...(value.crop ? { crop: value.crop } : {}),
      }
    : undefined;

const pair = <T>(type: string, dark: T | undefined, light: T | undefined) => ({
  _type: type,
  ...(dark ? { dark } : {}),
  ...(light ? { light } : {}),
});

const locale = <T>(type: string, en: T | undefined, ar: T | undefined) => ({
  _type: type,
  ...(en !== undefined && en !== null && en !== "" ? { en } : {}),
  ...(ar !== undefined && ar !== null && ar !== "" ? { ar } : {}),
});

const trim = (value?: string | null) => value?.trim() || undefined;

// Ranks for drag-and-drop order, in the order given.
function ranks(count: number) {
  const out: string[] = [];
  let rank = LexoRank.min().genNext().genNext();
  for (let i = 0; i < count; i++) {
    out.push(rank.toString());
    rank = rank.genNext().genNext();
  }
  return out;
}

// Employment periods, typed by hand before; now real dates. Taken from the
// English entries (the Arabic Aldrich entry had different dates).
const PERIODS: Record<string, { start: string; end?: string; current?: boolean; type: string }> = {
  "SAAS Properties": { start: "2024-09-01", current: true, type: "fullTime" },
  "Aldrich International": { start: "2024-05-01", end: "2025-04-01", type: "partTime" },
  "The American Chamber of Commerce": { start: "2022-07-01", end: "2022-11-01", type: "internship" },
  Vibes: { start: "2021-08-01", end: "2021-11-01", type: "partTime" },
};

async function main() {
  const data = await client.fetch(`{
    "entries": *[_type == "myStoryPage" && ${published}],
    "settings": *[_id == "siteSettings"][0],
    "experience": *[_type == "experience" && ${published}] | order(order asc),
    "degrees": *[_type == "education" && type != "certificate" && ${published}],
    "certificates": *[_type == "education" && type == "certificate" && ${published}] | order(coalesce(order, 999) asc, _id asc),
    "projects": *[_type == "projects" && ${published}] | order(coalesce(order, 999) asc, _id asc),
    // Project drafts that were never published (kept as drafts, ranked last).
    "projectDrafts": *[_type == "projects" && _id in path("drafts.**") && !defined(*[_id == string::split(^._id, "drafts.")[1]][0]._id)],
    "drafts": *[_id in path("drafts.**")]._id
  }`);

  const entry = (name: string) => (data.entries as Entry[]).find((item) => item.name === name);
  const tx = client.transaction();
  const log: string[] = [];

  if (data.drafts.length) log.push(`! Unpublished drafts (not migrated): ${data.drafts.join(", ")}`);

  // ── Story hero ─────────────────────────────────────────────────────────
  const heroDark = entry("indexDark");
  const heroLight = entry("indexLight");
  tx.createOrReplace({
    _id: "storyHero",
    _type: "storyHero",
    photo: pair("themedImage", media(heroDark?.image, "image"), media(heroLight?.image, "image")),
    video: pair("themedVideo", media(heroDark?.video, "file"), media(heroLight?.video, "file")),
    titleArt: locale(
      "localeImage",
      media(entry("section1En")?.image, "image"),
      media(entry("section1Ar")?.image, "image")
    ),
  });
  log.push("+ storyHero (photo, video, title art)");

  // ── Introduction ───────────────────────────────────────────────────────
  const introEn = entry("section1Body-en");
  const introAr = entry("section1Body-ar");
  tx.createOrReplace({
    _id: "introduction",
    _type: "introduction",
    heading: locale("localeString", trim(introEn?.header), trim(introAr?.header)),
    body: locale("localeBlockContent", introEn?.content, introAr?.content),
    video: pair(
      "themedVideo",
      media(data.settings?.introVideoDark, "file"),
      media(data.settings?.introVideoLight, "file")
    ),
    artwork: pair(
      "themedImage",
      media(entry("section1BodyImage-1-dark")?.image, "image"),
      media(entry("section1BodyImage-1-light")?.image, "image")
    ),
  });
  log.push(`+ introduction (heading: ${trim(introEn?.header)} / ${trim(introAr?.header)})`);

  // ── Skills background ──────────────────────────────────────────────────
  tx.createOrReplace({
    _id: "skillsSection",
    _type: "skillsSection",
    background: pair(
      "themedImage",
      media(entry("section3BodyImage-1-dark")?.image, "image"),
      media(entry("section3BodyImage-1-light")?.image, "image")
    ),
  });
  log.push("+ skillsSection (background)");

  // ── Contact (videos + CV) ──────────────────────────────────────────────
  tx.createOrReplace({
    _id: "contactSection",
    _type: "contactSection",
    ...(media(data.settings?.cv, "file") ? { cv: media(data.settings.cv, "file") } : {}),
    video: pair(
      "themedVideo",
      media(data.settings?.contactVideoDark, "file"),
      media(data.settings?.contactVideoLight, "file")
    ),
  });
  log.push("+ contactSection (CV, videos)");

  // ── Skill cards: one description per language, drag-and-drop order ────
  const skills = (data.entries as Entry[])
    .filter((item) => ["frontend", "Data", "Other"].includes(item.header ?? ""))
    .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  const skillRanks = ranks(skills.length);
  skills.forEach((skill, index) => {
    tx.patch(skill._id, (patch) =>
      patch.set({
        orderRank: skillRanks[index],
        lore: locale("localeText", trim(skill.description), trim(skill.descriptionAr)),
      })
    );
  });
  log.push(`~ ${skills.length} skill cards (order + descriptions)`);

  // ── Experience: Arabic entry folded into its English twin ─────────────
  for (const en of data.experience.filter((item: { language: string }) => item.language === "en")) {
    const ar = data.experience.find(
      (item: { language: string; order: number }) => item.language === "ar" && item.order === en.order
    );
    const period = PERIODS[en.company];
    if (!period) throw new Error(`No dates for ${en.company}`);
    tx.patch(en._id, (patch) =>
      patch.set({
        title: locale("localeString", trim(en.jobTitle), trim(ar?.jobTitle)),
        organization: locale("localeString", trim(en.company), trim(ar?.company)),
        employmentType: period.type,
        startDate: period.start,
        ...(period.end ? { endDate: period.end } : {}),
        current: Boolean(period.current),
        duties: locale("localeBlockContent", en.responsibilities, ar?.responsibilities),
      })
    );
    log.push(`~ experience ${en.company} ⇐ ${ar ? ar.company : "(no Arabic)"}`);
  }

  // ── Degrees: Arabic entry folded into its English twin (same photo) ───
  for (const en of data.degrees.filter((item: { language: string }) => item.language === "en")) {
    const ar = data.degrees.find(
      (item: { language: string; image?: Asset }) =>
        item.language === "ar" && item.image?.asset?._ref === en.image?.asset?._ref
    );
    const year = /\b(19|20)\d{2}\b/.exec(en.graduateDate ?? "")?.[0];
    tx.patch(en._id, (patch) =>
      patch.set({
        title: locale("localeString", trim(en.name), trim(ar?.name)),
        school: locale("localeString", trim(en.schoolName), trim(ar?.schoolName)),
        location: locale("localeString", trim(en.graduateLocation), trim(ar?.graduateLocation)),
        ...(year ? { graduated: `${year}-03-01` } : {}),
      })
    );
    log.push(`~ degree ${en.name} ⇐ ${ar ? ar.name : "(no Arabic)"} · graduated ${year}-03`);
  }

  // ── Certificates: their own document type ─────────────────────────────
  const certRanks = ranks(data.certificates.length);
  data.certificates.forEach((cert: { _id: string; name: string; image?: Asset }, index: number) => {
    tx.createOrReplace({
      _id: `certificate-${cert._id}`,
      _type: "certificate",
      title: locale("localeString", trim(cert.name), undefined),
      image: media(cert.image, "image"),
      orderRank: certRanks[index],
    });
    log.push(`+ certificate ${cert.name}`);
  });

  // ── Projects ───────────────────────────────────────────────────────────
  const allProjects = [...data.projects, ...data.projectDrafts];
  const projectRanks = ranks(allProjects.length);
  allProjects.forEach(
    (project: { _id: string; projectTitle: string; description?: unknown[] }, index: number) => {
      tx.patch(project._id, (patch) =>
        patch.set({
          title: locale("localeString", trim(project.projectTitle), undefined),
          summary: locale("localeBlockContent", project.description, undefined),
          orderRank: projectRanks[index],
        })
      );
      log.push(`~ project ${project.projectTitle.trim()}${project._id.startsWith("drafts.") ? " (draft)" : ""}`);
    }
  );

  console.log(log.join("\n"));
  if (!apply) {
    console.log("\nPreview only. Run again with -- --apply to write.");
    return;
  }
  const result = await tx.commit();
  console.log(`\nApplied ${result.results.length} changes.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
