import localFont from "next/font/local";

// Self-hosted via next/font: preloaded, subset-free woff2, no layout shift.
export const metropolis = localFont({
  src: "./fonts/Metropolis-Regular.woff2",
  variable: "--font-metropolis",
  weight: "500",
  display: "swap",
});

export const mantinia = localFont({
  src: "./fonts/Mantinia-Regular.woff2",
  variable: "--font-mantinia",
  weight: "500",
  display: "swap",
});

// Only needed on the Arabic version, so it is not preloaded everywhere.
export const elMessiri = localFont({
  src: "./fonts/ElMessiri-Regular.woff2",
  variable: "--font-elmessiri",
  weight: "500",
  display: "swap",
  preload: false,
});

// Garamond for the skills inventory (close to the in-game menu serif). Only
// that section uses it, so the browser fetches it when the section renders.
export const garamond = localFont({
  src: "./fonts/EBGaramond-Variable.woff2",
  variable: "--font-garamond",
  weight: "400 600",
  display: "swap",
  preload: false,
});
