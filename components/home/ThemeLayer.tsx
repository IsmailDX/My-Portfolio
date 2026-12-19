"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import type { ColorMode } from "@/lib/preferences";
import type { Point } from "@/components/buttons/AllButtons";
import Embers from "@/components/shared/Embers";

// useLayoutEffect warns during server rendering; the effect only matters on
// the client anyway.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export const REVEAL_MS = 1300;
// Slow start (the portal "opens"), fast middle, soft landing.
export const REVEAL_EASING = "cubic-bezier(0.65, 0, 0.2, 1)";

// How the layer takes part in the scene right now.
//  active   – the current scene
//  entering – the new scene being revealed over the old one
//  leaving  – the old scene, still visible underneath during a reveal
//  idle     – the other theme, preloaded but hidden and paused
export type LayerRole = "active" | "entering" | "leaving" | "idle";

type Props = {
  theme: ColorMode;
  role: LayerRole;
  video: { src: string; poster: string };
  figure: StaticImageData;
  // Point (relative to the screen) the reveal grows from.
  origin: Point | null;
  // Render the <video> (false before the saved theme is known).
  showVideo: boolean;
  // Buffer the video even while idle (set once the visitor shows intent).
  warm: boolean;
  reduceMotion: boolean;
  priority: boolean;
  onVideoReady: (theme: ColorMode) => void;
  onFigureLoad: (theme: ColorMode) => void;
  onEntered: () => void;
};

// Radius needed for a circle centred on `origin` to cover the whole screen.
function coverRadius({ x, y }: Point) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y)));
}

const ThemeLayer = ({
  theme,
  role,
  video,
  figure,
  origin,
  showVideo,
  warm,
  reduceMotion,
  priority,
  onVideoReady,
  onFigureLoad,
  onEntered,
}: Props) => {
  const layerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const visible = role !== "idle";

  // Only visible scenes play; the idle one stays paused (no hidden decoding).
  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;
    if (visible) element.play().catch(() => {});
    else element.pause();
  }, [visible, showVideo]);

  // Already playable before React attached its handlers (e.g. from cache).
  useEffect(() => {
    if ((videoRef.current?.readyState ?? 0) >= 3) onVideoReady(theme);
  }, [showVideo, theme, onVideoReady]);

  // The reveal: an expanding circle (clip-path) from the clicked button.
  // Layout effect, so the clip is applied before the first paint.
  useIsomorphicLayoutEffect(() => {
    const element = layerRef.current;
    if (role !== "entering" || !element || !origin) return;

    const at = `at ${origin.x}px ${origin.y}px`;
    const animation = reduceMotion
      ? element.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 250,
          easing: "ease-out",
          fill: "both",
        })
      : element.animate(
          [
            { clipPath: `circle(0px ${at})` },
            { clipPath: `circle(${coverRadius(origin)}px ${at})` },
          ],
          { duration: REVEAL_MS, easing: REVEAL_EASING, fill: "both" }
        );
    animation.onfinish = onEntered;
    return () => animation.cancel();
    // Runs once per reveal; the other values are fixed for its duration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const ready = () => onVideoReady(theme);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className={`absolute inset-0 ${visible ? "" : "invisible"}`}
      style={{ zIndex: role === "entering" ? 2 : visible ? 1 : 0 }}
    >
      {showVideo && (
        <video
          ref={videoRef}
          src={video.src}
          poster={video.poster}
          loop
          muted
          playsInline
          preload={visible || warm ? "auto" : "none"}
          onCanPlay={ready}
          onError={ready}
          // Loaded metadata but stopped without playing (e.g. iOS low-power
          // mode): waiting longer would not help.
          onSuspend={(event) => {
            const element = event.currentTarget;
            if (visible && element.paused && element.readyState >= 1) ready();
          }}
          className="w-full h-full object-center object-cover pointer-events-none"
        />
      )}

      {theme === "dark" && <Embers count={14} rise="65vh" />}

      <div className="w-full h-full absolute bottom-0 flex justify-center select-none">
        <Image
          src={figure}
          alt=""
          width={644}
          height={1039}
          className="w-fit h-full absolute bottom-0 object-cover"
          onLoad={() => onFigureLoad(theme)}
          onError={() => onFigureLoad(theme)}
          priority={priority}
          loading={priority ? undefined : "eager"}
        />
      </div>
    </div>
  );
};

export default ThemeLayer;
