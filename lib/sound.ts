// UI sounds through the Web Audio API: decoded once, then played instantly
// (overlapping when hovers come fast), with volume that also works on iOS,
// where <audio>.volume is ignored.
//
// Browsers keep audio off until the visitor first clicks, taps or presses a
// key on the page. The files are fetched once the page has loaded; the first
// such gesture anywhere creates the audio context, so every sound works from
// then on, including the click that caused it. Sounds requested before that
// are dropped rather than queued, so nothing plays late.
//
// The files are mastered to the same peak level (about -1.5 dBFS, trimmed,
// mono), so the volumes below are directly comparable.

export const sounds = {
  click: "/audio/buttonClick.mp3",
  hover: "/audio/buttonHover.mp3",
  emailSent: "/audio/emailSent.mp3",
} as const;

type Sound = (typeof sounds)[keyof typeof sounds];

const DEFAULT_VOLUME: Record<Sound, number> = {
  [sounds.click]: 0.12,
  [sounds.hover]: 0.1,
  [sounds.emailSent]: 0.2,
};

// Fetched right after load; the email chime only when first needed.
const EARLY: Sound[] = [sounds.click, sounds.hover];

type AudioContextClass = typeof AudioContext;

let context: AudioContext | null = null;
let output: GainNode | null = null;
const files = new Map<Sound, Promise<ArrayBuffer | null>>();
const decoded = new Map<Sound, Promise<AudioBuffer | null>>();

function contextClass(): AudioContextClass | undefined {
  if (typeof window === "undefined") return undefined;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: AudioContextClass }).webkitAudioContext
  );
}

function fetchFile(src: Sound) {
  let file = files.get(src);
  if (!file) {
    file = fetch(src)
      .then((response) => (response.ok ? response.arrayBuffer() : null))
      .catch(() => null);
    files.set(src, file);
  }
  return file;
}

function decode(src: Sound) {
  let buffer = decoded.get(src);
  if (!buffer && context) {
    const ctx = context;
    buffer = fetchFile(src).then((data) =>
      data
        ? // slice(): decodeAudioData detaches the buffer it is given.
          new Promise<AudioBuffer | null>((resolve) =>
            ctx.decodeAudioData(data.slice(0), resolve, () => resolve(null))
          )
        : null
    );
    decoded.set(src, buffer);
  }
  return buffer ?? Promise.resolve(null);
}

// Inside a user gesture: create (or wake) the audio context.
function unlock() {
  const Class = contextClass();
  if (!Class) return;
  if (!context) {
    context = new Class({ latencyHint: "interactive" });
    output = context.createGain();
    output.connect(context.destination);
    EARLY.forEach(decode);
  }
  if (context.state !== "running") context.resume().catch(() => {});
}

// Kept for the page's lifetime: iOS suspends audio when the tab is in the
// background, and the next gesture wakes it again.
const GESTURES = ["pointerdown", "pointerup", "touchend", "keydown", "click"] as const;
let installed = false;

// Whether the page is inside a user gesture right now (browsers without the
// API are treated as not, so a sound may be skipped but never plays late).
const inGesture = () =>
  typeof navigator !== "undefined" && (navigator.userActivation?.isActive ?? false);

/** Call once on the client: fetches the UI sounds and listens for the
 * first gesture that may start audio. */
export function setupSounds() {
  if (installed || typeof window === "undefined" || !contextClass()) return;
  installed = true;

  GESTURES.forEach((type) =>
    window.addEventListener(type, unlock, { capture: true, passive: true })
  );

  const prefetch = () => EARLY.forEach(fetchFile);
  if (document.readyState === "complete") setTimeout(prefetch, 0);
  else window.addEventListener("load", prefetch, { once: true });
}

export function playSound(src: Sound, volume = DEFAULT_VOLUME[src]) {
  if (typeof window === "undefined") return;
  // A click on a sound-making button is itself the unlocking gesture.
  if (inGesture()) unlock();
  const ctx = context;
  if (!ctx || !output) return;
  const out = output;

  // A context made a moment ago may still be starting: wait for it during a
  // gesture, otherwise only play if audio is already running.
  const running =
    ctx.state === "running"
      ? Promise.resolve(true)
      : inGesture()
        ? ctx.resume().then(() => true, () => false)
        : Promise.resolve(false);

  Promise.all([decode(src), running]).then(([buffer, ok]) => {
    if (!buffer || !ok || ctx.state !== "running") return;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(out);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(gain);
    source.onended = () => gain.disconnect();
    source.start();
  });
}
