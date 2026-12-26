"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useExperience } from "@/components/ExperienceProvider";
import { TachDial } from "@/components/TachDial";
import { MODE_PRESETS } from "@/data/modes";

const COCKPIT_POINTS = [
  {
    id: "wheel",
    no: "01",
    short: "Steering wheel",
    name: "GT Sport steering wheel",
    x: 34.6,
    y: 29.6,
    spec: "Leather / Race-Tex · 12 o'clock marker",
    copy: "A small-diameter rim with a yellow centre marker. The Mode switch sits at four o'clock, so Normal, Sport and Track are always one thumb away.",
  },
  {
    id: "cluster",
    no: "02",
    short: "Instrument cluster",
    name: "Curved instrument cluster",
    x: 42.8,
    y: 20.3,
    spec: "Free-standing display · configurable views",
    copy: "A curved panel sits directly in the driver's line of sight. Sport and Track bring the tachometer and shift lights forward; Normal puts speed and navigation first.",
  },
  {
    id: "paddles",
    no: "03",
    short: "PDK paddles",
    name: "PDK paddle shifters",
    x: 45.2,
    y: 36.4,
    spec: "Short-throw · left down / right up",
    copy: "Paddles sit behind the rim where your fingers already rest. Pull left to downshift, right to upshift; the gearbox answers in milliseconds.",
  },
  {
    id: "chrono",
    no: "04",
    short: "Sport Chrono",
    name: "Sport Chrono & carbon trim",
    x: 66.2,
    y: 22.2,
    spec: "Analogue stopwatch · rotary mode switch",
    copy: "An analogue stopwatch crowns the dashboard above a carbon-fibre band. Below it, the rotary selector arms the driving mode without leaving the wheel.",
  },
  {
    id: "seats",
    no: "05",
    short: "Sport seats",
    name: "Adaptive sport seats",
    x: 27.5,
    y: 66.5,
    spec: "Deep bolsters · low hip point",
    copy: "Deep side bolsters hold the torso under lateral load. The low cushion keeps the driver's hip close to the floor, so the car turns around you.",
  },
] as const;

type PointId = (typeof COCKPIT_POINTS)[number]["id"];

export default function ChapterCockpit() {
  const { ignitionDone, reducedMotion, mode } = useExperience();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef(false);
  const [live, setLive] = useState(false);
  const [activeId, setActiveId] = useState<PointId>("wheel");
  const active = COCKPIT_POINTS.find((p) => p.id === activeId) ?? COCKPIT_POINTS[0];
  const preset = MODE_PRESETS[mode];

  const setLiveState = (next: boolean) => {
    if (liveRef.current === next) return;
    liveRef.current = next;
    setLive(next);
  };

  useEffect(() => {
    if (!ignitionDone) return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    gsap.registerPlugin(ScrollTrigger);

    if (reducedMotion) {
      setLiveState(true);
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=230%",
          pin: stage,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => setLiveState(self.progress >= 0.5),
        },
      });

      tl.fromTo(".cockpit__line-in", { yPercent: 112 }, { yPercent: 0, duration: 0.075, stagger: 0.022, ease: "power3.out" }, 0.01);
      tl.fromTo([".cockpit__eyebrow", ".cockpit__body"], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.06, stagger: 0.018 }, 0.03);
      tl.fromTo(".cockpit__door", { xPercent: 0, autoAlpha: 1 }, { xPercent: -118, autoAlpha: 0, duration: 0.3, ease: "power1.inOut" }, 0);
      tl.fromTo(
        ".cockpit__photo--entry",
        { scale: 1.34, xPercent: -10, autoAlpha: 1 },
        { scale: 1.02, xPercent: -1, autoAlpha: 0.85, duration: 0.34, ease: "power1.out" },
        0,
      );
      tl.to(".cockpit__photo--entry", { autoAlpha: 0, duration: 0.12 }, 0.34);
      tl.fromTo(
        ".cockpit__photo--inside",
        { scale: 1.24, xPercent: 8, autoAlpha: 0 },
        { scale: 1, xPercent: 0, autoAlpha: 1, duration: 0.34, ease: "power2.out" },
        0.28,
      );
      tl.to(".cockpit__photo--inside", { scale: 1.05, duration: 0.38, ease: "none" }, 0.62);
      tl.fromTo(".cockpit__hotspots", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0.52);
      tl.fromTo(".cockpit__info, .cockpit__tach", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.09, stagger: 0.02, ease: "power2.out" }, 0.55);
      tl.fromTo(".cockpit__mobile-list", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0.55);
      tl.to(".cockpit__ghost", { xPercent: -8, duration: 1 }, 0);
      tl.to({}, { duration: 0.04 });
    }, section);

    return () => {
      ctx.revert();
      liveRef.current = false;
      setLive(false);
    };
  }, [ignitionDone, reducedMotion]);

  return (
    <section
      id="chapter-04"
      ref={sectionRef}
      className={`cockpit chapter${reducedMotion ? " is-reduced" : ""}${live ? " is-live" : ""}`}
      data-nav="experience"
      aria-labelledby="cockpit-title"
    >
      <div className="cockpit__stage" ref={stageRef}>
        <div className="cockpit__bg" aria-hidden="true">
          <img src="/images/cockpit-red.webp" alt="" />
          <span className="cockpit__ghost">04</span>
        </div>

        <div className="cockpit__frame">
          <img
            className="cockpit__photo cockpit__photo--entry"
            src="/images/cockpit-main.webp"
            alt="Driver's view through the open door of a Porsche cockpit with a curved digital instrument cluster"
            loading="lazy"
            decoding="async"
          />
          <img
            className="cockpit__photo cockpit__photo--inside"
            src="/images/cockpit-red.webp"
            alt="Porsche cockpit trimmed in Bordeaux red leather with steering wheel, instrument cluster and centre console"
            loading="lazy"
            decoding="async"
          />
          <span className="cockpit__shade" aria-hidden="true" />
          <span className="cockpit__door" aria-hidden="true" />

          <div className="cockpit__hotspots" role="group" aria-label="Interactive cockpit elements">
            {COCKPIT_POINTS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`cockpit__hotspot${activeId === p.id ? " is-active" : ""}`}
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                onClick={() => setActiveId(p.id)}
                aria-pressed={activeId === p.id}
                aria-label={`${p.no} ${p.name}`}
                data-cursor="VIEW"
              >
                <span className="cockpit__hotspot-dot">
                  <i />
                </span>
                <span className="cockpit__hotspot-label">
                  <b>{p.no}</b>
                  {p.short}
                </span>
              </button>
            ))}
          </div>
        </div>

        <header className="cockpit__head">
          <p className="eyebrow cockpit__eyebrow">
            <span /> Chapter 04 / The cockpit
          </p>
          <h2 id="cockpit-title" className="cockpit__title">
            <span className="mask">
              <span className="cockpit__line-in">THE</span>
            </span>
            <span className="mask">
              <span className="cockpit__line-in cockpit__line-in--red">COCKPIT.</span>
            </span>
          </h2>
          <p className="cockpit__body">
            Pull the door shut and the outside world drops away. Five points of contact shape every kilometre. Select a
            marker to look closer.
          </p>
        </header>

        <div className="cockpit__tach" aria-hidden="true">
          <div className="cockpit__tach-head">
            <span>Driver feed</span>
            <i />
            <span>Live</span>
          </div>
          <TachDial rpm={preset.rpm / 1000} />
          <div className="cockpit__tach-foot">
            <strong>{preset.rpm.toLocaleString("en-US")}</strong>
            <span>rpm · {preset.label}</span>
          </div>
        </div>

        <div className="cockpit__mobile-list" role="group" aria-label="Cockpit elements">
          {COCKPIT_POINTS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={activeId === p.id ? "is-active" : ""}
              onClick={() => setActiveId(p.id)}
              aria-pressed={activeId === p.id}
            >
              <b>{p.no}</b>
              {p.short}
            </button>
          ))}
        </div>

        <div className="cockpit__info" key={active.id} aria-live="polite">
          <div className="cockpit__info-top">
            <span>
              Focus {active.no} / 05
            </span>
            <span>Selected</span>
          </div>
          <h3>{active.name}</h3>
          <p>{active.copy}</p>
          <div className="cockpit__info-spec">{active.spec}</div>
        </div>

        <div className="chapter__marker" aria-hidden="true">
          <span>04</span> / 05 · COCKPIT
        </div>
      </div>
    </section>
  );
}
