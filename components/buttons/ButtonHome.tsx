"use client";
import React from "react";
import Link from "next/link";
import { playSound, sounds } from "@/lib/sound";

type ButtonProps = {
  title: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  // Fired when the visitor is about to use the button (hover, focus, touch),
  // e.g. to start preloading what the click will need.
  onIntent?: () => void;
  // Renders a link instead of a button (for navigation).
  href?: string;
  languageKey?: "en" | "ar";
};

const className = `w-full bg-[#0f0e0c]/95 hover:bg-[#3f3b2f]/95 flex justify-center items-center py-2 px-2 border-2
border-[#6f6f63] shadow-[0_0px_3px_1px_rgba(111,111,99,1)] cursor-pointer
focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f9e686]/70`;

const ButtonHome = ({
  title,
  onClick,
  onIntent,
  href,
  languageKey,
}: ButtonProps) => {
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    playSound(sounds.click);
    onClick?.(event);
  };
  const handleHover = () => {
    playSound(sounds.hover);
    onIntent?.();
  };

  const label = (
    <span
      lang={languageKey}
      className={`text-[#b5b5af] select-none text-center font-mantinia text-sm uppercase ${
        languageKey === "ar" ? "arabic text-[20px]" : ""
      }`}
    >
      {title}
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={className}
        onClick={handleClick}
        onMouseEnter={handleHover}
      >
        {label}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={className}
      onClick={handleClick}
      onMouseEnter={handleHover}
      onFocus={onIntent}
      onTouchStart={onIntent}
    >
      {label}
    </button>
  );
};

export default ButtonHome;
