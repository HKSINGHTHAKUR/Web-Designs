"use client";

import { useEffect, useState } from "react";
import gsap from "gsap";
import { useExperience } from "@/components/ExperienceProvider";

type CounterProps = {
  value: number;
  decimals?: number;
  start?: boolean;
  duration?: number;
  className?: string;
};

function format(value: number, decimals: number) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/** Animated technical figure. Jumps straight to the final value under reduced motion. */
export function Counter({ value, decimals = 0, start = true, duration = 1.6, className }: CounterProps) {
  const { reducedMotion } = useExperience();
  const [display, setDisplay] = useState(() => format(reducedMotion ? value : 0, decimals));

  useEffect(() => {
    if (!start) return;
    if (reducedMotion) {
      setDisplay(format(value, decimals));
      return;
    }
    const obj = { v: 0 };
    const tween = gsap.to(obj, {
      v: value,
      duration,
      ease: "power3.out",
      onUpdate: () => setDisplay(format(obj.v, decimals)),
      onComplete: () => setDisplay(format(value, decimals)),
    });
    return () => {
      tween.kill();
    };
  }, [start, value, decimals, duration, reducedMotion]);

  return (
    <span className={className} suppressHydrationWarning>
      {display}
    </span>
  );
}
