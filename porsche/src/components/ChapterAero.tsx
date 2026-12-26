"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useExperience } from "@/components/ExperienceProvider";
import { WebGLMount } from "@/components/WebGLBoundary";

const AirflowScene = dynamic(() => import("@/components/AirflowScene"), { ssr: false });

const CALLOUTS = [
  {
    key: "wing",
    no: "A",
    title: "Two-part rear wing",
    copy: "DRS flap opens on the straights; closes under braking for maximum downforce.",
    pos: "wing",
  },
  {
    key: "duct",
    no: "B",
    title: "S-duct & centre intake",
    copy: "Air is drawn from the nose and redirected over the bonnet to steady the front axle.",
    pos: "duct",
  },
  {
    key: "splitter",
    no: "C",
    title: "Carbon front splitter",
    copy: "A low leading edge feeds the diffuser and cuts the air pressure in front of the front axle.",
    pos: "splitter",
  },
] as const;

function AirflowFallback() {
  return (
    <svg className="aero__fallback" viewBox="0 0 900 460" role="img" aria-label="Static diagram of airflow over a sports car silhouette">
      <defs>
        <marker id="aeroArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#a5a8ab" />
        </marker>
      </defs>
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1="30" x2="870" y1={60 + i * 42} y2={60 + i * 42} stroke="#ffffff" strokeOpacity="0.045" />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M${820 - i * 12} ${70 + i * 22} C ${640 - i * 6} ${44 + i * 10}, ${560 - i * 4} ${70 + i * 62}, ${420} ${88 + i * 30} S ${260} ${76 + i * 46}, ${120 - i * 14} ${104 + i * 34}`}
          fill="none"
          stroke={i < 2 ? "#e21b2d" : "#a5a8ab"}
          strokeOpacity={i < 2 ? 0.85 : 0.55}
          strokeWidth={i < 2 ? 2 : 1.2}
          markerEnd="url(#aeroArrow)"
        />
      ))}
      <path
        d="M180 356 L180 300 Q188 274 222 270 L268 216 Q300 182 356 180 L432 180 Q478 184 512 232 Q572 252 686 280 Q738 292 746 330 L740 356 L606 356 Q596 306 552 306 Q506 306 496 356 L342 356 Q332 300 286 300 Q242 300 230 356 Z"
        fill="#12161b"
        stroke="#9da6b0"
        strokeOpacity="0.5"
        strokeWidth="1.5"
      />
      <path d="M214 272 Q190 262 176 250" stroke="#a5a8ab" strokeOpacity="0.4" fill="none" />
      <text x="86" y="438" fill="#8f9498" fontFamily="monospace" fontSize="11" letterSpacing="2">
        STATIC FALLBACK · WEBGL UNAVAILABLE · ILLUSTRATIVE ONLY
      </text>
    </svg>
  );
}

export default function ChapterAero() {
  const { ignitionDone, reducedMotion } = useExperience();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0.02);
  const stepRef = useRef(0);
  const [step, setStep] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    const stage = stageRef.current;
    if (!el || !stage) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { rootMargin: "20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!ignitionDone) return;
    const el = sectionRef.current;
    const stage = stageRef.current;
    if (!el || !stage) return;
    gsap.registerPlugin(ScrollTrigger);

    if (reducedMotion) {
      progressRef.current = 0.42;
      setStep(2);
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "+=240%",
          pin: stage,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            progressRef.current = self.progress;
            const idx = self.progress < 0.32 ? 0 : self.progress < 0.6 ? 1 : 2;
            if (idx !== stepRef.current) {
              stepRef.current = idx;
              setStep(idx);
            }
          },
        },
      });

      tl.fromTo(".aero__line-in", { yPercent: 112 }, { yPercent: 0, duration: 0.075, stagger: 0.022, ease: "power3.out" }, 0.012);
      tl.fromTo([".aero__eyebrow", ".aero__body", ".aero__legend"], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.06, stagger: 0.018 }, 0.03);
      tl.fromTo(".aero__callout", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06, stagger: 0.03 }, 0.08);
      tl.fromTo([".aero__card"], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.08, stagger: 0.025, ease: "power2.out" }, 0.1);
      tl.to(".aero__index", { xPercent: -18, duration: 1, ease: "none" }, 0);
      tl.to({}, { duration: 0.6 });
    }, sectionRef);

    return () => ctx.revert();
  }, [ignitionDone, reducedMotion]);

  const activeKey = CALLOUTS[step]?.key ?? "wing";

  return (
    <section
      id="chapter-03"
      ref={sectionRef}
      className={`aero chapter${reducedMotion ? " is-reduced" : ""}`}
      data-nav="engineering"
      aria-labelledby="aero-title"
    >
      <div className="aero__stage" ref={stageRef}>
        <div className="aero__bg" aria-hidden="true">
          <span className="aero__grid" />
          <span className="aero__glow" />
          <span className="aero__index">03</span>
        </div>

        <div className="aero__scene" aria-hidden="true">
          <WebGLMount fallback={<AirflowFallback />}>
            <AirflowScene progressRef={progressRef} reduced={reducedMotion} active={active} />
          </WebGLMount>
        </div>

        <div className="aero__legend" aria-label="Visualization legend">
          <span>
            <i className="dot dot--flow" /> Laminar stream
          </span>
          <span>
            <i className="dot dot--press" /> Pressure build
          </span>
          <span>
            <i className="dot dot--wake" /> Wake
          </span>
        </div>

        <header className="aero__head">
          <p className="eyebrow aero__eyebrow">
            <span /> Chapter 03 / Mastering the air
          </p>
          <h2 id="aero-title" className="aero__title">
            <span className="mask">
              <span className="aero__line-in">MASTERING</span>
            </span>
            <span className="mask">
              <span className="aero__line-in aero__line-in--red">THE AIR.</span>
            </span>
          </h2>
          <p className="aero__body">
            Every surface is a decision. The GT3 RS uses a two-part DRS wing, a continuously adjustable front diffuser and
            underbody air channels to turn speed into grip. Scroll to follow the flow from splitter to wing.
          </p>
        </header>

        <div className="aero__callouts">
          {CALLOUTS.map((c) => (
            <div key={c.key} className={`aero__callout aero__callout--${c.pos}${activeKey === c.key ? " is-active" : ""}`}>
              <span className="aero__callout-dot" />
              <span className="aero__callout-line" />
              <div className="aero__callout-body">
                <span className="aero__callout-no">{c.no}</span>
                <strong>{c.title}</strong>
                <p>{c.copy}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="aero__data">
          <div className="aero__card aero__card--viz">
            <span className="aero__card-label">
              <i className="tri" /> Engineering visualization
            </span>
            <p>
              An illustrative, CFD-style particle model. Streamline paths and pressure colours are an artistic
              interpretation of airflow. They are <strong>not measured aerodynamic data</strong>.
            </p>
          </div>
          <div className="aero__card aero__card--measured">
            <span className="aero__card-label">
              <i className="tri tri--red" /> Measured figure / Porsche AG
            </span>
            <div className="aero__metric">
              <strong>860</strong>
              <span>kg total downforce</span>
            </div>
            <p>
              at 285 km/h · 409 kg at 200 km/h · official GT3 RS homologation data, 2022.
            </p>
          </div>
        </div>

        <div className="chapter__marker" aria-hidden="true">
          <span>03</span> / 05 · FLOW STUDY
        </div>
      </div>
    </section>
  );
}
