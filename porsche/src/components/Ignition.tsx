"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { TachDial } from "@/components/TachDial";
import { useExperience } from "@/components/ExperienceProvider";

/**
 * Ignition sequence: darkness → tach self-check → headlights → studio reveal → rev → cut to the experience.
 * Skippable by button or Escape, and skipped entirely for prefers-reduced-motion.
 */
export function Ignition() {
  const { motionReady, reducedMotion, completeIgnition } = useExperience();
  const [gone, setGone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const carRef = useRef<HTMLDivElement>(null);
  const glowsRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLSpanElement>(null);
  const tachRef = useRef<HTMLDivElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const rpmRef = useRef<HTMLSpanElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const doneRef = useRef(false);

  const finish = useCallback(
    (soft = false) => {
      if (doneRef.current) return;
      doneRef.current = true;
      tlRef.current?.kill();
      completeIgnition();
      const root = rootRef.current;
      if (!root) {
        setGone(true);
        return;
      }
      gsap.to(root, {
        yPercent: -100,
        duration: soft ? 0.55 : 0.45,
        ease: "power4.inOut",
        onComplete: () => setGone(true),
      });
    },
    [completeIgnition],
  );

  useEffect(() => {
    if (!motionReady) return;
    if (reducedMotion) {
      completeIgnition();
      setGone(true);
      return;
    }
    const root = rootRef.current;
    if (!root || doneRef.current) return;

    const ctx = gsap.context(() => {
      const counter = { rpm: 0 };
      const writeRpm = () => {
        if (rpmRef.current) rpmRef.current.textContent = Math.round(counter.rpm).toLocaleString("en-US");
      };
      const setStatus = (text: string) => {
        if (statusRef.current) statusRef.current.textContent = text;
      };
      gsap.set(needleRef.current, { rotation: -135, svgOrigin: "120 120" });
      gsap.set(tachRef.current, { opacity: 0, y: 26, scale: 0.94 });
      gsap.set(carRef.current, { opacity: 0, clipPath: "inset(0% 0% 0% 100%)" });
      gsap.set(".ign-car-img", { scale: 1.12, yPercent: 4 });
      gsap.set(glowsRef.current, { opacity: 0 });
      gsap.set(sweepRef.current, { xPercent: -125, opacity: 0 });
      gsap.set(flashRef.current, { opacity: 0 });
      gsap.set(".ign-readout", { opacity: 0, y: 10 });
      gsap.set(".ign-rule", { scaleX: 0, transformOrigin: "left center" });

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => finish(true),
      });
      tlRef.current = tl;

      tl.call(() => setStatus("SYSTEMS CHECK"), undefined, 0.15)
        .to(".ign-rule", { scaleX: 1, duration: 1.2, ease: "power2.inOut" }, 0.1)
        .to(tachRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.9 }, 0.35)
        .to(".ign-readout", { opacity: 1, y: 0, duration: 0.55, stagger: 0.08 }, 0.8)
        // headlights and studio body reveal
        .call(() => setStatus("HEADLIGHTS // ARMED"), undefined, 1.45)
        .to(glowsRef.current, { opacity: 1, duration: 0.35, ease: "power2.in" }, 1.5)
        .to(carRef.current, { opacity: 1, duration: 0.05 }, 1.5)
        .to(carRef.current, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.25, ease: "power3.inOut" }, 1.52)
        .to(".ign-car-img", { scale: 1, yPercent: 0, duration: 2.2, ease: "power2.out" }, 1.52)
        .to(sweepRef.current, { opacity: 0.9, duration: 0.2 }, 1.85)
        .to(sweepRef.current, { xPercent: 125, duration: 1.5, ease: "power2.inOut" }, 1.85)
        .to(sweepRef.current, { opacity: 0, duration: 0.25 }, 3.1)
        // needle sweep
        .call(() => setStatus("FLAT-SIX // WAKING"), undefined, 2.45)
        .to(needleRef.current, { rotation: 116, duration: 1.25, ease: "power3.in" }, 2.45)
        .to(counter, { rpm: 9300, duration: 1.25, ease: "power3.in", onUpdate: writeRpm }, 2.45)
        .to(".ign-bar-fill", { scaleX: 0.94, duration: 1.25, ease: "power3.in" }, 2.45)
        .call(() => setStatus("IGNITION CONFIRMED"), undefined, 3.72)
        .to(needleRef.current, { rotation: -24, duration: 0.95, ease: "power3.out" }, 3.72)
        .to(counter, { rpm: 4150, duration: 0.95, ease: "power3.out", onUpdate: writeRpm }, 3.72)
        .to(".ign-bar-fill", { scaleX: 0.42, duration: 0.95, ease: "power3.out" }, 3.72)
        .to(glowsRef.current, { opacity: 1.25, duration: 0.22, yoyo: true, repeat: 1 }, 3.85)
        // release
        .to(flashRef.current, { opacity: 0.72, duration: 0.1, ease: "power1.in" }, 4.72)
        .to(flashRef.current, { opacity: 0, duration: 0.34 }, 4.82)
        .to(tachRef.current, { opacity: 0, y: -22, duration: 0.34, ease: "power2.in" }, 4.74)
        .to(".ign-readout, .ign-top, .ign-foot, .ign-rule", { opacity: 0, duration: 0.25 }, 4.74)
        .to(".ign-car-img", { scale: 1.035, duration: 0.55, ease: "power2.in" }, 4.55);
    }, root);

    return () => {
      ctx.revert();
      tlRef.current = null;
    };
  }, [motionReady, reducedMotion, completeIgnition, finish]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish]);

  if (gone || (motionReady && reducedMotion)) return null;
  if (!motionReady) return <div className="ignition ignition--standby" aria-hidden="true" />;

  return (
    <div
      ref={rootRef}
      className="ignition"
      role="dialog"
      aria-modal="true"
      aria-label="Ignition sequence — press Escape or Skip Ignition to enter the site"
    >
      <div className="ignition__carbon" aria-hidden="true" />
      <div className="ignition__vignette" aria-hidden="true" />

      <div className="ignition__top ign-top">
        <span>Ignition sequence</span>
        <span>992 / GT3 RS</span>
        <span>Stuttgart · DE</span>
      </div>

      <button type="button" className="ignition__skip" onClick={() => finish(false)} data-cursor="SKIP">
        Skip ignition <span>ESC</span>
      </button>

      <div className="ignition__stage">
        <div ref={carRef} className="ignition__car">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="ign-car-img"
            src="/images/cutouts/gt3-front-opt.webp"
            alt=""
            draggable={false}
            width={2399}
            height={1490}
          />
          <span className="ignition__floor" aria-hidden="true" />
          <span ref={sweepRef} className="ignition__sweep" aria-hidden="true" />
          <div ref={glowsRef} className="ignition__glows" aria-hidden="true">
            <span className="ignition__glow ignition__glow--main" />
            <span className="ignition__glow ignition__glow--far" />
            <span className="ignition__beam ignition__beam--main" />
          </div>
        </div>

        <div ref={tachRef} className="ignition__tach">
          <TachDial rpm={0} className="ignition__dial" needleRef={needleRef} labels ticks />
          <div className="ignition__digital">
            <span className="ignition__rpm">
              <span ref={rpmRef}>0</span>
              <small>rpm</small>
            </span>
            <span className="ignition__unit">× 1000 · 1/min</span>
          </div>
        </div>
      </div>

      <div className="ignition__foot ign-foot">
        <div className="ignition__readouts">
          <div className="ign-readout">
            <span>Oil temp</span>
            <b>68 °C</b>
          </div>
          <div className="ign-readout">
            <span>Oil pressure</span>
            <b>4.2 bar</b>
          </div>
          <div className="ign-readout">
            <span>PDK</span>
            <b>Ready</b>
          </div>
          <div className="ign-readout">
            <span>Voltage</span>
            <b>13.8 V</b>
          </div>
        </div>
        <div className="ignition__status">
          <span ref={statusRef} className="ignition__status-text">
            POWER ON
          </span>
          <span className="ignition__bar" aria-hidden="true">
            <i className="ign-bar-fill" />
          </span>
          <span className="ignition__status-note">4.0-litre naturally aspirated flat-six · 525 PS</span>
        </div>
        <div className="ignition__stamp">
          <span className="ign-rule" />
          <span>Engineered emotion</span>
        </div>
      </div>

      <div ref={flashRef} className="ignition__flash" aria-hidden="true" />
    </div>
  );
}
