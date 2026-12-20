"use client";
import React, { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  className?: string;
};

type NetworkInformation = { saveData?: boolean };

// A silent looping video behind a section. It only starts downloading when
// the section comes near the screen, pauses while off screen, and fades in
// once it is actually playing, so the picture behind it shows until then.
// Skipped entirely for reduced motion and data saver: the picture stays.
const BackgroundVideo = ({ src, className = "" }: Props) => {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const connection = (navigator as Navigator & { connection?: NetworkInformation })
      .connection;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      connection?.saveData
    )
      return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoad(true);
          // Before the source is set this does nothing; autoPlay covers it.
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin: "50% 0px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={load ? src : undefined}
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
      onPlaying={() => setPlaying(true)}
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
        playing ? "opacity-100" : "opacity-0"
      } ${className}`}
    />
  );
};

export default BackgroundVideo;
