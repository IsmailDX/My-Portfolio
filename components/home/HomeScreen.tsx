"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dark from "@/public/images/darkModeSolo.webp";
import light from "@/public/images/lightModeSolo.webp";
import AllButtons, { type Point } from "@/components/buttons/AllButtons";
import LoadingScreen from "@/components/shared/LoadingScreen";
import { usePreferences, type ColorMode } from "@/lib/preferences";
import { useFontsLoaded, useLoadGate } from "@/lib/useLoadGate";
import ThemeLayer, { type LayerRole } from "./ThemeLayer";
import ThemeSwitchEffect from "./ThemeSwitchEffect";

const scenes = {
  dark: {
    video: { src: "/videos/homeDark.mp4", poster: "/videos/homeDark-poster.webp" },
    figure: dark,
  },
  light: {
    video: { src: "/videos/homeLight.mp4", poster: "/videos/homeLight-poster.webp" },
    figure: light,
  },
} as const;

const THEMES: ColorMode[] = ["dark", "light"];

type Switch = { id: number; to: ColorMode; origin: Point };

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduce;
}

export default function HomeScreen() {
  const { colorMode, hydrated, toggleColorMode } = usePreferences();
  const mainRef = useRef<HTMLElement>(null);
  const reduceMotion = usePrefersReducedMotion();

  // The reveal in progress (new scene expanding over the old one), and the
  // decorative burst, which may outlive the reveal by a few hundred ms.
  const [reveal, setReveal] = useState<Switch | null>(null);
  const [burst, setBurst] = useState<Switch | null>(null);
  // Start buffering the other theme's video once the visitor shows intent.
  const [warm, setWarm] = useState(false);

  // The loading screen stays up until the hero video can play, the figure
  // image has loaded and the fonts are ready (for the saved theme).
  const { ready, markLoaded } = useLoadGate(
    ["fonts", `video:${colorMode}`, `figure:${colorMode}`],
    { enabled: hydrated }
  );
  useFontsLoaded(useCallback(() => markLoaded("fonts"), [markLoaded]));
  const handleVideoReady = useCallback(
    (theme: ColorMode) => markLoaded(`video:${theme}`),
    [markLoaded]
  );
  const handleFigureLoad = useCallback(
    (theme: ColorMode) => markLoaded(`figure:${theme}`),
    [markLoaded]
  );

  const handleToggleTheme = useCallback(
    (point: Point) => {
      // One switch at a time keeps the layers simple and the effect clean.
      if (reveal) return;
      const rect = mainRef.current?.getBoundingClientRect();
      const origin = {
        x: point.x - (rect?.left ?? 0),
        y: point.y - (rect?.top ?? 0),
      };
      const next: Switch = {
        id: Date.now(),
        to: colorMode === "dark" ? "light" : "dark",
        origin,
      };
      setWarm(true);
      setReveal(next);
      if (!reduceMotion) setBurst(next);
      toggleColorMode();
    },
    [reveal, colorMode, reduceMotion, toggleColorMode]
  );

  const roleOf = (theme: ColorMode): LayerRole => {
    if (reveal) return theme === reveal.to ? "entering" : "leaving";
    return theme === colorMode ? "active" : "idle";
  };

  return (
    <main
      ref={mainRef}
      className="er-cursor w-full h-[100dvh] flex justify-center items-center relative overflow-hidden"
    >
      <LoadingScreen done={ready} />
      <div className="w-full h-full bg-black absolute -z-50" />

      {THEMES.map((theme) => {
        const role = roleOf(theme);
        // The other scene is preloaded (poster + figure, ~100 KB) once the
        // page is shown, so switching never waits on the network.
        if (role === "idle" && !ready) return null;
        return (
          <ThemeLayer
            key={theme}
            theme={theme}
            role={role}
            video={scenes[theme].video}
            figure={scenes[theme].figure}
            origin={role === "entering" ? reveal!.origin : null}
            // Wait for the saved theme before loading video, so returning
            // light-mode visitors don't download the dark one first.
            showVideo={hydrated}
            warm={warm}
            reduceMotion={reduceMotion}
            priority={theme === colorMode && !ready}
            onVideoReady={handleVideoReady}
            onFigureLoad={handleFigureLoad}
            onEntered={() => setReveal(null)}
          />
        );
      })}

      {burst && (
        <ThemeSwitchEffect
          key={burst.id}
          origin={burst.origin}
          to={burst.to}
          onDone={() =>
            setBurst((current) => (current?.id === burst.id ? null : current))
          }
        />
      )}

      <h1 className="sr-only">Ismail Hussein (IsmailDX) — Full-Stack Developer</h1>

      <div
        className="w-full h-full absolute flex justify-center"
        style={{ zIndex: 4 }}
      >
        <AllButtons
          onToggleTheme={handleToggleTheme}
          onThemeIntent={() => setWarm(true)}
        />
      </div>
    </main>
  );
}
