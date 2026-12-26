"use client";

import { useEffect, useRef, useState } from "react";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;
    setEnabled(true);
    document.body.classList.add("has-cursor");

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { x: pos.x, y: pos.y };
    let raf = 0;
    let visible = false;

    const setVisible = (v: boolean) => {
      if (v === visible) return;
      visible = v;
      if (dotRef.current) dotRef.current.style.opacity = v ? "1" : "0";
      if (ringRef.current) ringRef.current.style.opacity = v ? "1" : "0";
    };

    const isInteractive = (target: EventTarget | null) =>
      target instanceof Element
        ? target.closest("a, button, [role='button'], input, select, textarea, [data-cursor]")
        : null;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      setVisible(true);
      if (dotRef.current) dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      const el = isInteractive(e.target);
      const ringEl = ringRef.current;
      if (!ringEl) return;
      if (el) {
        const explicit = el.getAttribute("data-cursor");
        const label =
          explicit ||
          (el.tagName === "A" ? "OPEN" : el.tagName === "BUTTON" ? "SELECT" : "TYPE");
        ringEl.dataset.active = "true";
        if (labelRef.current) labelRef.current.textContent = label;
      } else {
        ringEl.dataset.active = "false";
        if (labelRef.current) labelRef.current.textContent = "";
      }
    };

    const onLeave = () => setVisible(false);
    const onDown = () => ringRef.current?.setAttribute("data-down", "true");
    const onUp = () => ringRef.current?.setAttribute("data-down", "false");

    const tick = () => {
      ring.x += (pos.x - ring.x) * 0.16;
      ring.y += (pos.y - ring.y) * 0.16;
      if (ringRef.current) ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.body.classList.remove("has-cursor");
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="cursor" aria-hidden="true">
      <div ref={dotRef} className="cursor__dot" />
      <div ref={ringRef} className="cursor__ring" data-active="false" data-down="false">
        <span ref={labelRef} className="cursor__label" />
      </div>
    </div>
  );
}
