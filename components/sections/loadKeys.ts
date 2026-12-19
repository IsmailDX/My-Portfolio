import type { ColorMode, Language } from "@/lib/preferences";

// Names of the first-screen assets the story page waits for before hiding
// its loading screen (see useLoadGate). Theme/language are part of the key.
export const loadKeys = {
  fonts: "fonts",
  heroImage: (mode: ColorMode) => `hero-image:${mode}`,
  heroStill: (mode: ColorMode) => `hero-still:${mode}`,
  heroVideo: (mode: ColorMode) => `hero-video:${mode}`,
  titleArt: (language: Language) => `title-art:${language}`,
  background: (mode: ColorMode) => `background:${mode}`,
};
