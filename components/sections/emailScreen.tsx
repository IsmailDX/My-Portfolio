"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import emailImage from "@/public/images/email-mess.webp";

type Props = {
  show: boolean;
};

const FADE_MS = 600;

// Full-screen "message sent" card. It eases in (fade plus a slight zoom) and
// eases out the same way: it stays mounted while fading out, and only starts
// fading in once its image has loaded, so it never pops in half-drawn.
const EmailScreen = ({ show }: Props) => {
  const [mounted, setMounted] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setMounted(true);
      return;
    }
    setVisible(false);
    const timeout = setTimeout(() => setMounted(false), FADE_MS);
    return () => clearTimeout(timeout);
  }, [show]);

  // Wait a frame after mounting so the browser paints the hidden state first;
  // otherwise it would skip straight to the end of the transition.
  useEffect(() => {
    if (!show || !mounted || !imageReady) return;
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [show, mounted, imageReady]);

  if (!mounted) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`w-screen h-[100dvh] fixed inset-0 z-50 select-none flex justify-center items-center overflow-hidden
        transition-opacity ease-out motion-reduce:transition-none ${
          visible ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      <span className="sr-only">{show ? "Message sent" : ""}</span>
      <Image
        src={emailImage}
        alt=""
        sizes="100vw"
        loading="eager"
        onLoad={() => setImageReady(true)}
        onError={() => setImageReady(true)}
        className={`w-screen h-full object-cover transition-transform ease-out motion-reduce:transition-none ${
          visible ? "scale-100" : "scale-105"
        }`}
        style={{ transitionDuration: `${FADE_MS}ms` }}
      />
    </div>
  );
};

export default EmailScreen;
