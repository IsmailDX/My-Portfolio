"use client";
import React, { useRef } from "react";
import { useInView } from "@/lib/useInView";

type Props = {
  children: React.ReactNode;
  initialClassName?: string;
  whileInViewClassName?: string;
  once?: boolean;
  className?: string;
  transitionClassName: string;
  // Extra gate: animate only once this is true as well as in view (e.g. after
  // the intro loading screen has gone). Defaults to true.
  active?: boolean;
};

const AnimatedContainer = ({
  children,
  className,
  whileInViewClassName,
  initialClassName,
  transitionClassName,
  once,
  active = true,
}: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once });
  const show = isInView && active;

  return (
    <div ref={ref} className={className}>
      <div
        className={`${transitionClassName} ${
          show ? whileInViewClassName : initialClassName
        }`}
      >
        {children}
      </div>
    </div>
  );
};

export default AnimatedContainer;
