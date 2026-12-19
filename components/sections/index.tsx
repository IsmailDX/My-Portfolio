"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Media } from "@/types/sanity";
import type { ColorMode } from "@/lib/preferences";
import { sanityLoader } from "@/lib/sanityImage";
import preloadDark from "@/public/images/preload-index-dark.webp";
import preloadLight from "@/public/images/preload-index-light.webp";
import { loadKeys } from "./loadKeys";
import Embers from "@/components/shared/Embers";

type Props = {
  items: Media[];
  colorMode: ColorMode;
  // Reports each hero asset (image, still frame, video) as it finishes, so
  // the loading screen can wait for them.
  onAssetLoad: (key: string) => void;
};

// Fixed hero at the top of the story page: character image over a looping
// video. A still frame (with an automatic blur placeholder) shows until the
// video is actually playing.
const Index = ({ items, colorMode, onAssetLoad }: Props) => {
  const [playingSrc, setPlayingSrc] = useState<string | null>(null);
  // Mount the video only on the client: a server-rendered <video preload>
  // makes Chromium fetch the file twice, and deferring it lets the critical
  // images and scripts load first. The still frame covers the gap.
  const [mounted, setMounted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const item = items.find((media) => media.colorMode === colorMode);
  const preload = colorMode === "light" ? preloadLight : preloadDark;

  useEffect(() => setMounted(true), []);

  // Autoplay can start before React attaches onPlaying.
  useEffect(() => {
    const video = videoRef.current;
    if (video && item?.video && !video.paused && video.readyState > 2) {
      setPlayingSrc(item.video);
    }
  }, [item?.video, mounted]);

  if (!item) return null;

  const imageDone = () => onAssetLoad(loadKeys.heroImage(colorMode));
  const stillDone = () => onAssetLoad(loadKeys.heroStill(colorMode));
  const videoDone = () => onAssetLoad(loadKeys.heroVideo(colorMode));

  const videoPlaying = !!item.video && playingSrc === item.video;

  return (
    <section
      aria-hidden="true"
      className="w-full h-[100svh] fixed bg-black overflow-hidden"
    >
      <div className="w-full h-[75svh] fixed">
        {colorMode === "dark" && <Embers count={16} rise="60svh" />}
        <div
          className={`w-full h-full flex items-end ${
            colorMode === "dark" ? "justify-start" : "justify-center"
          }`}
        >
          {item.image && (
            <Image
              key={item._id}
              loader={sanityLoader}
              src={item.image}
              alt=""
              width={490}
              height={490}
              className="absolute h-[88%] w-fit object-center object-cover z-10 select-none"
              placeholder={item.lqip ? "blur" : "empty"}
              blurDataURL={item.lqip}
              onLoad={imageDone}
              onError={imageDone}
              priority
            />
          )}

          <Image
            src={preload}
            alt=""
            sizes="100vw"
            placeholder="blur"
            className={`${
              videoPlaying ? "w-0 opacity-0" : "w-full"
            } h-full object-center object-cover pointer-events-none select-none`}
            onLoad={stillDone}
            onError={stillDone}
            priority
          />

          {mounted && item.video && (
            <video
              key={item.video}
              ref={videoRef}
              src={item.video}
              autoPlay
              playsInline
              muted
              loop
              preload="auto"
              className={`h-full object-center object-cover pointer-events-none z-0 ${
                videoPlaying ? "w-full" : "w-0 opacity-0"
              }`}
              onPlaying={() => setPlayingSrc(item.video!)}
              // Enough of the video is buffered to start playing.
              onCanPlay={videoDone}
              onError={videoDone}
              // The browser loaded the metadata, then stopped fetching without
              // autoplaying (e.g. iOS low-power mode): waiting would not help.
              onSuspend={(event) => {
                const video = event.currentTarget;
                if (video.paused && video.readyState >= 1) videoDone();
              }}
            />
          )}
        </div>
      </div>
    </section>
  );
};

export default Index;
