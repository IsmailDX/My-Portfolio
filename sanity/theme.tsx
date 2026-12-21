import React from "react";
import { buildLegacyTheme, type NavbarProps } from "sanity";

// The Studio dressed like the game's menus: near-black stone, parchment text
// and the gold of the site's headings. (This kind of theme has a single
// palette, so the Studio is dark in both of Sanity's colour schemes.)
const props = {
  "--component-bg": "#12110e",
  "--component-text-color": "#e9e0c6",
  "--black": "#0c0b09",
  "--white": "#f3ead3",
  "--gray": "#8f8670",
  "--gray-base": "#8f8670",

  "--brand-primary": "#d6b262",
  "--focus-color": "#e2c47e",

  "--default-button-color": "#8f8670",
  "--default-button-primary-color": "#c9a24f",
  "--default-button-success-color": "#7fa66a",
  "--default-button-warning-color": "#d9a441",
  "--default-button-danger-color": "#c0583f",

  "--state-info-color": "#d6b262",
  "--state-success-color": "#7fa66a",
  "--state-warning-color": "#d9a441",
  "--state-danger-color": "#c0583f",

  "--main-navigation-color": "#0e0d0a",
  "--main-navigation-color--inverted": "#f3ead3",
};

export const eldenTheme = buildLegacyTheme(props);

// Workspace icon (top left): a site of grace, the spindle of golden light
// over its mound, framed like the item slots on the site.
export function StudioIcon() {
  return (
    <svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true">
      <defs>
        <radialGradient id="er-studio-bg" cx="50%" cy="45%" r="70%">
          <stop offset="0" stopColor="#4a4232" />
          <stop offset="1" stopColor="#0c0b09" />
        </radialGradient>
        <linearGradient id="er-studio-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf0c9" />
          <stop offset="0.5" stopColor="#e2c47e" />
          <stop offset="1" stopColor="#a8823f" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="31" height="31" rx="3" fill="url(#er-studio-bg)" stroke="#cbbd95" strokeOpacity="0.6" />
      <path d="M16 4.5 17.3 16.5 16 24 14.7 16.5Z" fill="url(#er-studio-gold)" />
      <path d="M9.5 16.9 15 16.4 22.5 16.9 15 17.4Z" fill="#e2c47e" opacity="0.55" />
      <path d="M8.5 27c2.2-1.8 4.8-2.7 7.5-2.7s5.3.9 7.5 2.7" fill="none" stroke="#d9cba3" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

// A gold hairline under the top bar, fading at both ends, like the rules
// under the site's section headings.
export function EldenNavbar(props: NavbarProps) {
  return (
    <div style={{ position: "relative" }}>
      {props.renderDefault(props)}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 1,
          pointerEvents: "none",
          background: "linear-gradient(90deg, transparent, rgba(214,178,98,0.7) 20%, rgba(214,178,98,0.7) 80%, transparent)",
        }}
      />
    </div>
  );
}
