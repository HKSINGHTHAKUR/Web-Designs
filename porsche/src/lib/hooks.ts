"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export function usePrefersReducedMotion() {
  const [state, setState] = useState({ reduced: false, ready: false });
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setState({ reduced: mq.matches, ready: true });
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return state;
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

export function useInView<T extends Element>(
  ref: RefObject<T | null>,
  options: { threshold?: number; rootMargin?: string; once?: boolean } = {},
): boolean {
  const { threshold = 0.2, rootMargin = "0px 0px -8% 0px", once = true } = options;
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            if (once) io.disconnect();
          } else if (!once) {
            setInView(false);
          }
        }
      },
      { threshold, rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold, rootMargin, once]);
  return inView;
}

export function useLatest<T>(value: T) {
  const ref = useRef(value);
  ref.current = value;
  return ref;
}

export function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function hasWebGL() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function qualityTier(): "low" | "mid" | "high" {
  if (typeof window === "undefined") return "mid";
  const cores = navigator.hardwareConcurrency || 4;
  const mobile = window.matchMedia("(max-width: 760px)").matches;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
  if (mobile || cores <= 4 || memory <= 2) return "low";
  if (cores <= 8) return "mid";
  return "high";
}
