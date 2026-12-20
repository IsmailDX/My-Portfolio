// Colours of the "#Tech" tags under each project. A skill card or tool can
// pick one of these in the Studio; when it doesn't, the colour is chosen
// automatically: a fixed one for the common stack, otherwise one derived
// from the name, so the same tool is always the same colour on every card.

export const TAG_COLORS = [
  { title: "Mint", value: "#77FF92" },
  { title: "Sky", value: "#77C9FF" },
  { title: "Rose", value: "#FF7792" },
  { title: "Peach", value: "#FFAE77" },
  { title: "Lilac", value: "#C977FF" },
  { title: "Ice", value: "#ABDBE3" },
  { title: "Emerald", value: "#08EC64" },
  { title: "Gold", value: "#E6C36A" },
] as const;

const key = (value: string) => value.toLowerCase().replace(/[^a-z0-9+]/g, "");

// The colours the projects have always used for these.
const KNOWN: Record<string, string> = {
  nextjs: "#77FF92",
  typescript: "#77C9FF",
  react: "#FF7792",
  tailwindcss: "#FFAE77",
  chakraui: "#FFAE77",
  python: "#C977FF",
  gsap: "#ABDBE3",
  prisma: "#ABDBE3",
  mongodb: "#08EC64",
};

export function autoTagColor(name: string) {
  const k = key(name);
  if (KNOWN[k]) return KNOWN[k];
  let hash = 0;
  for (const char of k) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return TAG_COLORS[hash % TAG_COLORS.length].value;
}
