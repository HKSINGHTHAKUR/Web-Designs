"use client";

import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import gsap from "gsap";

type MagneticProps = {
  children: ReactNode;
  className?: string;
  strength?: number;
  style?: CSSProperties;
};

/** Wraps a button or link and gives it a small magnetic pull toward the pointer. */
export function Magnetic({ children, className = "", strength = 0.22, style }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);

  const onMove = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    gsap.to(ref.current, { x, y, duration: 0.45, ease: "power3.out", overwrite: "auto" });
  };

  const onLeave = () => {
    if (!ref.current) return;
    gsap.to(ref.current, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.45)", overwrite: "auto" });
  };

  return (
    <span
      ref={ref}
      className={`magnetic ${className}`.trim()}
      style={style}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {children}
    </span>
  );
}
