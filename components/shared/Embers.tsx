import type { CSSProperties } from "react";

type Props = {
  count?: number;
  // How far an ember rises before fading, as a CSS length.
  rise?: string;
  className?: string;
};

// Deterministic pseudo-random numbers, so server and client render the
// same markup (no hydration mismatch) without storing a list.
const random = (index: number, salt: number) => {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

// Ambient embers drifting upwards. Pure CSS animation of transform and
// opacity, so it runs on the compositor; hidden for reduced motion.
const Embers = ({ count = 16, rise = "70vh", className = "" }: Props) => (
  <div aria-hidden="true" className={`er-embers ${className}`}>
    {Array.from({ length: count }, (_, i) => {
      const style = {
        "--x": `${(random(i, 1) * 100).toFixed(2)}%`,
        "--s": `${(2 + random(i, 2) * 3.5).toFixed(2)}px`,
        "--d": `${(8 + random(i, 3) * 9).toFixed(2)}s`,
        "--delay": `${(-random(i, 4) * 17).toFixed(2)}s`,
        "--drift": `${((random(i, 5) - 0.5) * 90).toFixed(1)}px`,
        "--o": (0.45 + random(i, 6) * 0.5).toFixed(2),
        "--rise": rise,
      } as CSSProperties;
      return <span key={i} style={style} />;
    })}
  </div>
);

export default Embers;
