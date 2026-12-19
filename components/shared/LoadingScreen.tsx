"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import loadingIcon from "@/public/images/loadingIcon.jpg";

type Props = {
  // When true the overlay fades out and unmounts. Omit for a static overlay
  // (used as the route-level loading UI).
  done?: boolean;
};

const FADE_MS = 700;

const LoadingScreen = ({ done = false }: Props) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!done) return;
    const timeout = setTimeout(() => setVisible(false), FADE_MS);
    return () => clearTimeout(timeout);
  }, [done]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className={`er-cursor fixed inset-0 z-30 select-none bg-black flex sm:justify-end sm:items-end justify-center items-center
      transition-opacity ease-out ${done ? "opacity-0 pointer-events-none" : "opacity-100"}`}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      <Image
        src={loadingIcon}
        alt=""
        className="object-contain p-10 animate-pulse"
        width={280}
        height={280}
        priority
      />
    </div>
  );
};

export default LoadingScreen;
