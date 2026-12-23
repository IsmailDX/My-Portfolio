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
  // Opens the link in a new tab as a plain <a> (for files such as the CV).
  newTab?: boolean;
  // The highlighted option while nothing is hovered or focused, like the
  // selected entry of a game's title menu.
  primary?: boolean;
  languageKey?: "en" | "ar";
  // Decoration shown beside the label (e.g. the theme option's hint tag).
  badge?: React.ReactNode;
};

// Title-menu option: serif capitals on the dark scene, with a band of warm
// light behind the hovered or focused one (styles: .er-menu-button).
const ButtonHome = ({
  title,
  onClick,
  onIntent,
  href,
  newTab,
  primary,
  languageKey,
  badge,
}: ButtonProps) => {
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    playSound(sounds.click);
    onClick?.(event);
  };
  const handleHover = () => {
    playSound(sounds.hover);
    onIntent?.();
  };

  const common = {
    className: `er-menu-button${badge ? " er-menu-button-hinted" : ""}`,
    "data-primary": primary ? "" : undefined,
    onClick: handleClick,
    onMouseEnter: handleHover,
  };

  const label = (
    <span
      lang={languageKey}
      className={`er-menu-label select-none ${
        languageKey === "ar" ? "arabic er-menu-label-ar" : "font-garamond"
      }`}
    >
      {title}
      {badge}
    </span>
  );

  if (href && newTab) {
    return (
      <a {...common} href={href} target="_blank" rel="noopener">
        {label}
      </a>
    );
  }

  if (href) {
    return (
      <Link {...common} href={href}>
        {label}
      </Link>
    );
  }

  return (
    <button
      {...common}
      type="button"
      onFocus={onIntent}
      onTouchStart={onIntent}
    >
      {label}
    </button>
  );
};

export default ButtonHome;
