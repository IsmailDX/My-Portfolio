"use client";
import { useLayoutEffect, useMemo, useRef } from "react";
import type { ColorMode } from "@/lib/preferences";
import type { Point } from "@/components/buttons/AllButtons";
import { REVEAL_EASING, REVEAL_MS } from "./ThemeLayer";

type Props = {
  origin: Point;
  // The theme being switched to: dark gets warm candle-light embers, light
  // gets cool moonlit stardust.
  to: ColorMode;
  onDone: () => void;
};

const PALETTES: Record<ColorMode, { rim: string; glow: string; motes: string[] }> = {
  dark: {
    rim: "255, 214, 140",
    glow: "249, 190, 90",
    motes: ["#f9e686", "#ffc46b", "#ffdca3", "#f5a742"],
  },
  light: {
    rim: "220, 240, 255",
    glow: "150, 205, 255",
    motes: ["#ffffff", "#d8f1ff", "#a9dcff", "#e9f6ff"],
  },
};

const MOTE_COUNT = 22;

// Radius needed for a circle centred on `origin` to cover the whole screen.
function coverRadius({ x, y }: Point) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y)));
}

// Decorative layer drawn over the scenes during a theme switch:
//  - a glowing rim that rides the edge of the expanding reveal circle,
//  - a soft bloom of light where the switch started,
//  - motes (embers / stardust) drifting out from the button.
// Everything animates transform/opacity only, so it stays on the GPU.
const ThemeSwitchEffect = ({ origin, to, onDone }: Props) => {
  const rimRef = useRef<HTMLDivElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const moteRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const palette = PALETTES[to];

  // Random but stable for this burst.
  const motes = useMemo(
    () =>
      Array.from({ length: MOTE_COUNT }, (_, i) => {
        const angle =
          (i / MOTE_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
        const distance = 110 + Math.random() * 300;
        return {
          dx: Math.cos(angle) * distance,
          // Embers rise; stardust drifts down slowly.
          dy: Math.sin(angle) * distance + (to === "dark" ? -90 : 50),
          size: 2 + Math.random() * 4,
          delay: Math.random() * 180,
          duration: 900 + Math.random() * 700,
          color: palette.motes[i % palette.motes.length],
        };
      }),
    [to, palette.motes]
  );

  useLayoutEffect(() => {
    const radius = coverRadius(origin);
    const animations: Animation[] = [];

    const rim = rimRef.current;
    if (rim) {
      Object.assign(rim.style, {
        width: `${radius * 2}px`,
        height: `${radius * 2}px`,
        left: `${origin.x - radius}px`,
        top: `${origin.y - radius}px`,
      });
      // Same timing as the clip-path reveal, so the rim stays on its edge.
      animations.push(
        rim.animate(
          [
            { transform: "scale(0)", opacity: 1 },
            // Scale stays linear in progress (like the clip radius); only the
            // opacity fades out over the last stretch.
            { transform: "scale(0.7)", opacity: 1, offset: 0.7 },
            { transform: "scale(1)", opacity: 0 },
          ],
          { duration: REVEAL_MS, easing: REVEAL_EASING, fill: "both" }
        )
      );
    }

    const bloom = bloomRef.current;
    if (bloom) {
      animations.push(
        bloom.animate(
          [
            { transform: "translate(-50%, -50%) scale(0.2)", opacity: 0.95 },
            { transform: "translate(-50%, -50%) scale(2.6)", opacity: 0 },
          ],
          { duration: 750, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", fill: "both" }
        )
      );
    }

    moteRefs.current.forEach((mote, i) => {
      const m = motes[i];
      if (!mote || !m) return;
      animations.push(
        mote.animate(
          [
            { transform: "translate(-50%, -50%) scale(0.4)", opacity: 0 },
            { transform: "translate(-50%, -50%) scale(1)", opacity: 1, offset: 0.15 },
            {
              transform: `translate(calc(-50% + ${m.dx}px), calc(-50% + ${m.dy}px)) scale(0.2)`,
              opacity: 0,
            },
          ],
          {
            duration: m.duration,
            delay: m.delay,
            easing: "cubic-bezier(0.15, 0.6, 0.3, 1)",
            fill: "both",
          }
        )
      );
    });

    let cancelled = false;
    Promise.all(animations.map((a) => a.finished))
      .then(() => !cancelled && onDone())
      .catch(() => {});

    return () => {
      cancelled = true;
      animations.forEach((a) => a.cancel());
    };
    // One burst per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 3 }}
    >
      <div
        ref={rimRef}
        className="absolute rounded-full will-change-transform"
        style={{
          transform: "scale(0)",
          border: `2px solid rgba(${palette.rim}, 0.9)`,
          boxShadow: `0 0 28px 8px rgba(${palette.glow}, 0.55), inset 0 0 36px 10px rgba(${palette.glow}, 0.4)`,
        }}
      />
      <div
        ref={bloomRef}
        className="absolute rounded-full will-change-transform"
        style={{
          left: origin.x,
          top: origin.y,
          width: 320,
          height: 320,
          opacity: 0,
          background: `radial-gradient(circle, rgba(${palette.rim}, 0.9) 0%, rgba(${palette.glow}, 0.35) 35%, transparent 70%)`,
        }}
      />
      {motes.map((m, i) => (
        <span
          key={i}
          ref={(el) => {
            moteRefs.current[i] = el;
          }}
          className="absolute rounded-full will-change-transform"
          style={{
            left: origin.x,
            top: origin.y,
            width: m.size,
            height: m.size,
            opacity: 0,
            background: m.color,
            boxShadow: `0 0 ${m.size * 2}px ${m.size / 2}px ${m.color}`,
          }}
        />
      ))}
    </div>
  );
};

export default ThemeSwitchEffect;
