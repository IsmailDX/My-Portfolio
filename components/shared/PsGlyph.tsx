import React from "react";

// PlayStation button glyphs, drawn as the game shows them in its prompts:
// an outlined ring with the shape inside. Styled by the `er-glyph` class.
const PsGlyph = ({
  shape,
  className = "",
}: {
  shape: "cross" | "triangle" | "circle";
  className?: string;
}) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={`er-glyph ${className}`}>
    <circle cx="12" cy="12" r="10.6" />
    {shape === "cross" && <path d="M8.2 8.2 15.8 15.8M15.8 8.2 8.2 15.8" />}
    {shape === "triangle" && <path d="M12 7.3 16.6 15.4H7.4Z" />}
    {shape === "circle" && <path d="M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10Z" />}
  </svg>
);

export default PsGlyph;
