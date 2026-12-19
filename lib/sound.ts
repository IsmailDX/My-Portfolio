// Tiny replacement for howler: one cached <audio> element per file, created
// lazily on first use so nothing is downloaded until a sound actually plays.
const cache = new Map<string, HTMLAudioElement>();

export function playSound(src: string, volume = 0.3) {
  if (typeof window === "undefined") return;

  let audio = cache.get(src);
  if (!audio) {
    audio = new Audio(src);
    audio.preload = "auto";
    cache.set(src, audio);
  }

  // Restart if it is already playing so rapid hovers/clicks still give feedback.
  audio.volume = volume;
  audio.currentTime = 0;
  // Browsers reject play() before the first user interaction; that is fine.
  audio.play().catch(() => {});
}

export const sounds = {
  click: "/audio/buttonClick.mp3",
  hover: "/audio/buttonHover.mp3",
  emailSent: "/audio/emailSent.mp3",
} as const;
