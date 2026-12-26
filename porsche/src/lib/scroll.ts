"use client";

import type Lenis from "lenis";

let lenisInstance: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenisInstance = instance;
}

export function getLenis() {
  return lenisInstance;
}

export function scrollToY(y: number) {
  if (typeof window === "undefined") return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lenisInstance) {
    lenisInstance.scrollTo(y, {
      duration: reduced ? 0 : 1.15,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
      immediate: reduced,
    });
    return;
  }
  window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
}

export function scrollToSelector(selector: string, offset = 0) {
  if (typeof window === "undefined") return;
  const id = selector.replace(/^#/, "");
  const target = id === "top" ? document.body : document.getElementById(id);
  if (!target) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      offset,
      duration: reduced ? 0 : 1.55,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
      immediate: reduced,
    });
    return;
  }
  const top = id === "top" ? 0 : target.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
}
