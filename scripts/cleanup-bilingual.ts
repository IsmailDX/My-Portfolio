// One-off (Dec 2026), step 2 of the bilingual move. Run it only AFTER the
// site that reads the new fields (sanity/lib/queries.ts) is live: the old
// site still reads what this removes.
//
// It deletes what scripts/migrate-bilingual.ts copied into the new model:
//   - the Arabic twins of experience entries and degrees
//   - certificates stored as "education" (now "certificate" documents)
//   - the key-based story entries (hero, title art, introduction, section
//     images) and the old "siteSettings" document (now section pages)
// and removes the old fields from the documents that stay.
// A full backup is in sanity-backups/ (made before the move).
//
//   npx sanity exec scripts/cleanup-bilingual.ts --with-user-token            (preview)
//   npx sanity exec scripts/cleanup-bilingual.ts --with-user-token -- --apply (write)
import { getCliClient } from "sanity/cli";

const apply = process.argv.includes("--apply");
const client = getCliClient({ apiVersion: "2024-01-01" });

const OLD_FIELDS: Record<string, string[]> = {
  experience: ["jobTitle", "company", "employment_status", "employment_period", "responsibilities", "language", "order"],
  education: ["name", "schoolName", "graduateDate", "graduateLocation", "language", "type", "colorMode", "order", "blurURL"],
  projects: ["projectTitle", "description", "language", "order", "blurURL"],
  myStoryPage: ["type", "description", "descriptionAr", "order", "colorMode", "language", "content", "video", "blurURL"],
};

async function main() {
  const remove = await client.fetch<{ _id: string; _type: string; label: string }[]>(`[
    ...*[_type == "experience" && language == "ar"]{_id, _type, "label": company},
    ...*[_type == "education" && (language == "ar" || type == "certificate")]{_id, _type, "label": name},
    ...*[_type == "myStoryPage" && !(header in ["frontend", "Data", "Other"])]{_id, _type, "label": name},
    ...*[_id in ["siteSettings", "drafts.siteSettings"]]{_id, _type, "label": "site settings"}
  ]`);

  // Every document (and draft) that keeps living, with any old field it has.
  const keep = await client.fetch<{ _id: string; _type: string; fields: string[] }[]>(
    `*[_type in $types && !(_id in $remove)]{_id, _type, "fields": array::compact([
      ${Object.values(OLD_FIELDS)
        .flat()
        .filter((field, index, all) => all.indexOf(field) === index)
        .map((field) => `select(defined(${field}) => "${field}")`)
        .join(",\n      ")}
    ])}`,
    { types: Object.keys(OLD_FIELDS), remove: remove.map((doc) => doc._id) }
  );

  const tx = client.transaction();
  for (const doc of remove) {
    tx.delete(doc._id);
    console.log(`- delete ${doc._type} ${doc.label ?? ""} (${doc._id})`);
  }
  for (const doc of keep) {
    const fields = doc.fields.filter((field) => OLD_FIELDS[doc._type]?.includes(field));
    if (!fields.length) continue;
    tx.patch(doc._id, (patch) => patch.unset(fields));
    console.log(`~ ${doc._type} ${doc._id}: unset ${fields.join(", ")}`);
  }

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
