"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useExperience } from "@/components/ExperienceProvider";

const CALLOUTS = [
  { no: "01", label: "Vision", title: "LED matrix headlights", pos: "light" },
  { no: "02", label: "Air", title: "S-duct front bonnet", pos: "duct" },
  { no: "03", label: "Contact", title: "Carbon front splitter", pos: "splitter" },
] as const;

export default function ChapterAwakening() {
  const { ignitionDone, reducedMotion } = useExperience();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ignitionDone) return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    gsap.registerPlugin(ScrollTrigger);

    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=200%",
          pin: stage,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Camera move: pull back from a headlight macro to the full front end.
      tl.fromTo(
        ".awakening__car",
        { scale: 2.05, xPercent: 17, yPercent: 9, rotate: -1.5, transformOrigin: "76% 46%" },
        { scale: 1, xPercent: 0, yPercent: 0, rotate: 0, duration: 0.86, ease: "power1.inOut" },
        0,
      );
      tl.fromTo(
        ".awakening__photo",
        { scale: 1.18, filter: "blur(8px) brightness(0.5)" },
        { scale: 1.03, filter: "blur(3px) brightness(0.72)", duration: 0.86, ease: "power1.inOut" },
        0,
      );
      tl.fromTo(".awakening__beam", { xPercent: -125, opacity: 0 }, { xPercent: 125, opacity: 0.85, duration: 0.5, ease: "power2.inOut" }, 0);
      tl.to(".awakening__beam", { opacity: 0, duration: 0.12 }, 0.5);
      tl.fromTo(".awakening__line-in", { yPercent: 112 }, { yPercent: 0, duration: 0.07, stagger: 0.024, ease: "power3.out" }, 0.015);
      tl.fromTo(".awakening__eyebrow", { autoAlpha: 0, x: -18 }, { autoAlpha: 1, x: 0, duration: 0.055 }, 0.02);
      tl.fromTo(".awakening__body", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.065, ease: "power2.out" }, 0.075);
      tl.fromTo(".awakening__readout", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06 }, 0.08);
      tl.fromTo(".awakening__scroll", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0.05);
      tl.to(".awakening__scroll", { autoAlpha: 0, duration: 0.05 }, 0.17);
      tl.to(".awakening__index", { xPercent: -14, duration: 0.9 }, 0);
      tl.fromTo(
        ".awakening__callout",
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.055, stagger: 0.055, ease: "power2.out" },
        0.34,
      );
      tl.fromTo(".awakening__bar-fill", { scaleX: 0.08 }, { scaleX: 1, duration: 0.86, ease: "none" }, 0.02);
      tl.to({}, { duration: 0.07 });
    }, section);

    return () => ctx.revert();
  }, [ignitionDone, reducedMotion]);

  return (
    <section
      id="chapter-01"
      ref={sectionRef}
      className={`awakening chapter${reducedMotion ? " is-reduced" : ""}`}
      data-nav="experience"
      aria-labelledby="awakening-title"
    >
      <div className="awakening__stage" ref={stageRef}>
        <div className="awakening__bg" aria-hidden="true">
          <img className="awakening__photo" src="/images/gt3-front-red.webp" alt="" loading="lazy" decoding="async" />
          <span className="awakening__shade" />
          <span className="awakening__grid" />
          <span className="awakening__index">01</span>
        </div>

        <div className="awakening__car" aria-hidden="true">
          <span className="awakening__headlight awakening__headlight--a" />
          <span className="awakening__headlight awakening__headlight--b" />
          <img src="/images/cutouts/gt3-front-opt.webp" alt="" draggable={false} />
        </div>
        <span className="awakening__beam" aria-hidden="true" />

        <div className="awakening__callouts">
          {CALLOUTS.map((c) => (
            <div key={c.no} className={`awakening__callout awakening__callout--${c.pos}`}>
              <span className="awakening__callout-pin" />
              <span className="awakening__callout-stem" />
              <div className="awakening__callout-body">
                <span>
                  {c.no} / {c.label}
                </span>
                <strong>{c.title}</strong>
              </div>
            </div>
          ))}
        </div>

        <header className="awakening__head">
          <p className="eyebrow awakening__eyebrow">
            <span /> Chapter 01 / The awakening
          </p>
          <h2 id="awakening-title" className="awakening__title">
            <span className="mask">
              <span className="awakening__line-in">THE</span>
            </span>
            <span className="mask">
              <span className="awakening__line-in awakening__line-in--red">AWAKENING.</span>
            </span>
          </h2>
          <p className="awakening__body">
            It starts with light. A matrix LED stare cuts through the dark, the bonnet draws air over its S-duct, and a
            carbon splitter finds the road. Scroll to pull the camera back from one headlight to the whole intent.
          </p>
        </header>

        <div className="awakening__readout" aria-hidden="true">
          <div>
            <span>Light sequence</span>
            <strong>ARMED</strong>
          </div>
          <div>
            <span>Camera</span>
            <strong>FRONT / 01</strong>
          </div>
          <div>
            <span>Surface</span>
            <strong>GUARDS RED</strong>
          </div>
        </div>

        <div className="awakening__scroll" aria-hidden="true">
          <span>Scroll to open</span>
          <i />
        </div>

        <div className="awakening__bar" aria-hidden="true">
          <span className="awakening__bar-fill" />
        </div>

        <div className="chapter__marker" aria-hidden="true">
          <span>01</span> / 05 · IGNITION
        </div>
      </div>
    </section>
  );
}
