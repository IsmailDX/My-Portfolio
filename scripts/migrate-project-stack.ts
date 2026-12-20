// One-off: turn each project's typed-in "technologies" tags into the new
// "Tech stack" references. Tags that match a skill card point to it; the
// rest become Tool documents (created once, shared by every project).
// The old tags are kept as they are, so nothing is lost.
//
//   npx sanity exec scripts/migrate-project-stack.ts --with-user-token            (preview)
//   npx sanity exec scripts/migrate-project-stack.ts --with-user-token -- --apply (write)
import { getCliClient } from "sanity/cli";

const apply = process.argv.includes("--apply");
const client = getCliClient({ apiVersion: "2024-01-01" });
const norm = (value: string) => value.toLowerCase().replace(/[^a-z0-9+]/g, "");

// Proper spelling for tools created from old tags.
const TOOL_NAMES: Record<string, string> = { gsap: "GSAP", prisma: "Prisma" };

type Named = { _id: string; name: string };
type Project = {
  _id: string;
  projectTitle: string;
  technologies?: { tech: string }[];
  stack?: unknown[];
};

async function main() {
  const [skills, tools, projects] = await Promise.all([
    client.fetch<Named[]>(
      `*[_type == "myStoryPage" && type == "content" && !(name match "section1Body*") && !(_id in path("drafts.**"))]{_id, name}`
    ),
    client.fetch<Named[]>(`*[_type == "tool" && !(_id in path("drafts.**"))]{_id, name}`),
    client.fetch<Project[]>(
      `*[_type == "projects" && !(_id in path("drafts.**"))] | order(order asc){_id, projectTitle, technologies, stack}`
    ),
  ]);

  const byName = new Map<string, string>();
  for (const item of [...skills, ...tools]) byName.set(norm(item.name), item._id);

  const tx = client.transaction();
  const newTools = new Map<string, string>();

  for (const project of projects) {
    if (project.stack?.length) {
      console.log(`= ${project.projectTitle}: already has a tech stack, skipped`);
      continue;
    }
    const refs: string[] = [];
    const labels: string[] = [];
    for (const { tech } of project.technologies ?? []) {
      const k = norm(tech);
      let id = byName.get(k);
      if (!id) {
        id = `tool-${k}`;
        const name = TOOL_NAMES[k] ?? tech.trim();
        byName.set(k, id);
        newTools.set(id, name);
        tx.createIfNotExists({ _id: id, _type: "tool", name });
      }
      if (!refs.includes(id)) {
        refs.push(id);
        const skill = skills.find((s) => s._id === id);
        const tool = tools.find((t) => t._id === id);
        const target = skill
          ? `skill card "${skill.name}"`
          : `tool "${tool?.name ?? newTools.get(id)}"${newTools.has(id) ? " (new)" : ""}`;
        labels.push(`${tech} → ${target}`);
      }
    }
    if (!refs.length) continue;
    tx.patch(project._id, (patch) =>
      patch.set({
        stack: refs.map((ref) => ({ _type: "reference", _ref: ref, _key: ref.slice(-12) })),
      })
    );
    console.log(`+ ${project.projectTitle}\n    ${labels.join("\n    ")}`);
  }

  console.log(`\nNew tools: ${[...newTools.values()].join(", ") || "none"}`);
  if (!apply) {
    console.log("\nPreview only. Run again with -- --apply to write.");
    return;
  }
  const result = await tx.commit();
  console.log(`\nDone: ${result.results.length} documents written.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
