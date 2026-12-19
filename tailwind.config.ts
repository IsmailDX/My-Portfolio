import type { Config } from "tailwindcss";
import scrollbar from "tailwind-scrollbar";

const config: Config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
      },
      animation: {
        "fade-in": "fadeIn 500ms ease-out",
      },
      fontFamily: {
        mantinia: ["var(--font-mantinia)", "serif"],
      },
      backgroundImage: {
        parallax: "url('/images/darkBack.webp')",
        parallax2: "url('/images/redBg.webp')",
        parallax3: "url('/images/tree.webp')",
        parallax4: "url('/images/section5.webp')",
        parallax5: "url('/images/formback.webp')",
        parallax6: "url('/images/cloud.webp')",
        card: "url('/images/card.png')",
        "card-small": "url('/images/cardsmall.png')",
      },
    },
  },
  plugins: [scrollbar({ nocompatible: true })],
};
export default config;
