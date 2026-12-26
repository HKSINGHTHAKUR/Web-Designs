"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import gsap from "gsap";
import { useExperience } from "@/components/ExperienceProvider";
import { Magnetic } from "@/components/Magnetic";
import { Counter } from "@/components/Counter";
import { WebGLMount } from "@/components/WebGLBoundary";
import { useInView } from "@/lib/hooks";
import { clamp } from "@/lib/hooks";
import { scrollToSelector } from "@/lib/scroll";

function HeroFallback() {
  return (
    <div className="hero__fallback" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/cutouts/gt3-hero-opt.webp" alt="" draggable={false} />
    </div>
  );
}

const HeroScene = dynamic(() => import("@/components/HeroScene"), {
  ssr: false,
  loading: () => <HeroFallback />,
});

const MAX_YAW = 0.52;

export function Hero() {
  const { ignitionDone, reducedMotion } = useExperience();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef<HTMLSpanElement>(null);
  const yawRef = useRef(-0.07);
  const pointerRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, id: -1, startX: 0, startYaw: 0 });
  const inView = useInView(sectionRef, { threshold: 0.02, once: false, rootMargin: "0px" });

  const writeAngle = (yaw: number) => {
    if (!angleRef.current) return;
    const deg = Math.round((yaw * 180) / Math.PI);
    const sign = deg > 0 ? "+" : deg < 0 ? "−" : " ";
    angleRef.current.textContent = `${sign}${String(Math.abs(deg)).padStart(2, "0")}°`;
  };

  useEffect(() => {
    writeAngle(yawRef.current);
  }, []);

  useEffect(() => {
    if (!ignitionDone) return;
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.fromTo(
        ".hero__title-back > span",
        { yPercent: 116, rotate: 2.5 },
        { yPercent: 0, rotate: 0, duration: 1.25 },
        0.05,
      )
        .fromTo(
          ".hero__has",
          { clipPath: "inset(0% 0% 100% 0%)", y: 24 },
          { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.95 },
          0.38,
        )
        .fromTo(".hero__pulse > span, .hero__dot", { yPercent: 112 }, { yPercent: 0, duration: 1.2 }, 0.32)
        .fromTo(
          ".hero__eyebrow, .hero__sub, .hero__actions",
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, stagger: 0.09 },
          0.62,
        )
        .fromTo(
          ".hero__stat",
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, stagger: 0.06 },
          0.8,
        )
        .fromTo(
          ".hero__drag-hint, .hero__hud-tag, .hero__rail, .hero__scroll",
          { opacity: 0 },
          { opacity: 1, duration: 0.8, stagger: 0.05 },
          0.9,
        );
    }, sectionRef);
    return () => ctx.revert();
  }, [ignitionDone, reducedMotion]);

  const updatePointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerRef.current = {
      x: clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1),
      y: clamp(-(((e.clientY - rect.top) / rect.height) * 2 - 1), -1, 1),
    };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (e.target instanceof Element && e.target.closest("a, button")) return;
    dragRef.current = { active: true, id: e.pointerId, startX: e.clientX, startYaw: yawRef.current };
    stageRef.current?.setPointerCapture(e.pointerId);
    stageRef.current?.classList.add("is-dragging");
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    updatePointer(e);
    const drag = dragRef.current;
    if (!drag.active || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    yawRef.current = clamp(drag.startYaw - dx * 0.0026, -MAX_YAW, MAX_YAW);
    writeAngle(yawRef.current);
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    try {
      if (stageRef.current?.hasPointerCapture(e.pointerId)) stageRef.current.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    stageRef.current?.classList.remove("is-dragging");
  };

  const onPointerLeave = () => {
    if (!dragRef.current.active) {
      pointerRef.current = { x: 0, y: 0 };
    }
  };

  const onDoubleClick = () => {
    yawRef.current = 0;
    writeAngle(0);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const step = e.key === "ArrowLeft" ? -0.09 : 0.09;
      yawRef.current = clamp(yawRef.current + step, -MAX_YAW, MAX_YAW);
      writeAngle(yawRef.current);
    } else if (e.key === "Home" || e.key === "0") {
      yawRef.current = 0;
      writeAngle(0);
    }
  };

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="hero"
      data-nav="experience"
      aria-label="Porsche 911 GT3 RS: Precision has a pulse"
    >
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__grid" />
        <span className="hero__glow" />
        <span className="hero__arc hero__arc--a" />
        <span className="hero__arc hero__arc--b" />
        <span className="hero__ticks" />
        <span className="hero__halo" />
      </div>

      <h1 className="sr-only">Precision has a pulse.</h1>

      <div className="hero__type hero__type--back" aria-hidden="true">
        <span className="hero__title-back">
          <span>Precision</span>
        </span>
      </div>

      <div
        ref={stageRef}
        className="hero__stage"
        role="group"
        tabIndex={0}
        aria-label="Interactive vehicle stage. Drag horizontally, or use the left and right arrow keys, to rotate the car."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={onPointerLeave}
        onDoubleClick={onDoubleClick}
        onKeyDown={onKeyDown}
        data-cursor="DRAG"
      >
        <div className="hero__visual">
          <WebGLMount fallback={<HeroFallback />}>
            {reducedMotion ? (
              <HeroFallback />
            ) : (
              <HeroScene active={inView && ignitionDone} reduced={reducedMotion} yawRef={yawRef} pointerRef={pointerRef} />
            )}
          </WebGLMount>
          <span className="hero__ground" aria-hidden="true" />
        </div>

        <div className="hero__type hero__type--front" aria-hidden="true">
          <span className="hero__has">Has a</span>
          <span className="hero__pulse-wrap">
            <span className="hero__pulse">
              <span>Pulse</span>
            </span>
            <span className="hero__dot">.</span>
          </span>
        </div>
      </div>

      <span className="hero__rail hero__rail--left" aria-hidden="true">
        <span>992.850</span>
        <i />
        <span>Scale 1:1</span>
      </span>
      <span className="hero__rail hero__rail--right" aria-hidden="true">
        <span>Studio 03</span>
        <i />
        <span>8,200 K</span>
      </span>

      <div className="hero__ui">
        <div className="hero__top">
          <p className="hero__eyebrow">
            <span>01 / Experience</span>
            Porsche 911 GT3 RS · Type 992
          </p>
          <span className="hero__hud-tag">Engineered emotion · 2026</span>
        </div>

        <div className="hero__intro">
          <p className="hero__sub">
            Engineering precision, translated into pulse. A digital study of the road-legal race car — told through
            light, air and speed.
          </p>
          <div className="hero__actions">
            <Magnetic strength={0.2}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => scrollToSelector("#chapter-01")}
                data-cursor="PLAY"
              >
                Begin the film
                <span className="btn__glyph" aria-hidden="true">
                  ↓
                </span>
              </button>
            </Magnetic>
            <Magnetic strength={0.2}>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => scrollToSelector("#configurator")}
                data-cursor="BUILD"
              >
                Configure GT3 RS
                <span className="btn__glyph" aria-hidden="true">
                  ↗
                </span>
              </button>
            </Magnetic>
          </div>
        </div>

        <div className="hero__drag-hint" aria-hidden="true">
          <span className="hero__drag-icon">
            <svg viewBox="0 0 44 44">
              <circle cx="22" cy="22" r="21" fill="none" stroke="currentColor" strokeOpacity="0.28" />
              <path d="M10 22h24M14 16l-6 6 6 6M30 16l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </span>
          <span className="hero__drag-copy">
            <b>Drag to rotate</b>
            <span>Double-click to reset</span>
          </span>
          <span ref={angleRef} className="hero__angle">
            −04°
          </span>
        </div>

        <div className="hero__stats">
          <div className="hero__stat">
            <span className="hero__stat-label">Power</span>
            <span className="hero__stat-value">
              <Counter value={386} start={ignitionDone} duration={1.8} />
              <small>kW</small>
            </span>
            <span className="hero__stat-note">525 PS · at 8,500 rpm</span>
          </div>
          <div className="hero__stat">
            <span className="hero__stat-label">0–100 km/h</span>
            <span className="hero__stat-value">
              <Counter value={3.2} decimals={1} start={ignitionDone} duration={1.8} />
              <small>s</small>
            </span>
            <span className="hero__stat-note">PDK · rear-wheel drive</span>
          </div>
          <div className="hero__stat">
            <span className="hero__stat-label">Top speed</span>
            <span className="hero__stat-value">
              <Counter value={296} start={ignitionDone} duration={1.8} />
              <small>km/h</small>
            </span>
            <span className="hero__stat-note">7th gear</span>
          </div>
          <div className="hero__stat">
            <span className="hero__stat-label">Redline</span>
            <span className="hero__stat-value">
              <Counter value={9000} start={ignitionDone} duration={1.8} />
              <small>rpm</small>
            </span>
            <span className="hero__stat-note">4.0-litre flat-six</span>
          </div>
          <div className="hero__scroll" aria-hidden="true">
            <span>Scroll</span>
            <i />
            <span>05 chapters</span>
          </div>
        </div>
      </div>
    </section>
  );
}
