import type { Project } from "@/types/sanity";
import { autoTagColor } from "./tagColors";

export type ProjectTag = { key: string; label: string; color: string };

// The #tags of a project card: the skill cards and tools picked in its Tech
// stack, or the old typed-in tags while the stack is still empty.
export function projectTags(project: Project): ProjectTag[] {
  const stack = (project.stack ?? []).filter(
    (item): item is { _id: string; name: string; tagColor?: string } => Boolean(item?.name)
  );

  if (stack.length > 0) {
    return stack.map((item) => ({
      key: item._id,
      label: item.name.replace(/\s+/g, ""),
      color: item.tagColor || autoTagColor(item.name),
    }));
  }

  return (project.technologies ?? []).map((item, index) => ({
    key: item._key ?? `${item.tech}-${index}`,
    label: item.tech,
    color: item.color || autoTagColor(item.tech),
  }));
}
