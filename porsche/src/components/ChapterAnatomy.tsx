"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useExperience } from "@/components/ExperienceProvider";
import { WebGLMount } from "@/components/WebGLBoundary";
import { useInView } from "@/lib/hooks";
import { scrollToY } from "@/lib/scroll";

function AnatomyFallback() {
  return (
    <div className="anatomy__fallback">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/gt3-wheel.webp" alt="Porsche 911 GT3 RS centre-lock wheel and carbon-ceramic brake detail" />
      <div className="anatomy__fallback-note">
        <span>Static component study</span>
        <p>WebGL is unavailable on this device, so the exploded 3D view is replaced by this static detail.</p>
      </div>
    </div>
  );
}

const ExplodedScene = dynamic(() => import("@/components/ExplodedScene"), {
  ssr: false,
  loading: () => <AnatomyFallback />,
});

const PARTS = [
  {
    id: "engine",
    index: "01",
    name: "Engine",
    title: "4.0-litre flat-six",
    code: "MA275 · naturally aspirated",
    copy: "Six cylinders lying flat, a 9,000 rpm ceiling and throttle bodies that answer like a switch. This is the engine from the 911 GT3 Cup, civilised just enough for a number plate.",
    specs: [
      ["Output", "386 kW / 525 PS"],
      ["Torque", "465 Nm"],
      ["Redline", "9,000 rpm"],
    ],
  },
  {
    id: "transmission",
    index: "02",
    name: "Transmission",
    title: "7-speed PDK",
    code: "Porsche Doppelkupplung",
    copy: "Two clutches, seven ratios and no interruption in drive. Shift paddles sit behind the wheel while the rear axle puts every ratio to work through a variable differential lock.",
    specs: [
      ["Layout", "Rear engine · RWD"],
      ["Gearbox", "7-speed PDK"],
      ["Control", "Shift paddles"],
    ],
  },
  {
    id: "aero",
    index: "03",
    name: "Aerodynamics",
    title: "Porsche Active Aerodynamics",
    code: "PAA · DRS",
    copy: "A two-part rear wing and a continuously adjustable front diffuser change the car's shape as it moves. On the straight, DRS flattens the wing to cut drag. Under braking, it stands up to create downforce.",
    specs: [
      ["Downforce", "860 kg at 285 km/h"],
      ["Rear wing", "Two-part · DRS"],
      ["Front", "Active diffuser"],
    ],
  },
  {
    id: "suspension",
    index: "04",
    name: "Suspension",
    title: "Double-wishbone front axle",
    code: "Aero-profiled links",
    copy: "The front axle moves from struts to motorsport-style double wishbones. Teardrop-shaped links manage the air rushing through the wheel arches, adding around 40 kg of downforce at top speed.",
    specs: [
      ["Front axle", "Double wishbone"],
      ["Rear axle", "Multi-link · rear-axle steering"],
      ["Aero gain", "≈ 40 kg at Vmax"],
    ],
  },
  {
    id: "braking",
    index: "05",
    name: "Braking",
    title: "Ceramic composite brakes",
    code: "PCCB · drilled discs",
    copy: "Large drilled ceramic discs shed heat lap after lap. Six-piston monobloc calipers clamp the front discs, while ducts channel cool air straight from the front bumper.",
    specs: [
      ["System", "PCCB ceramic composite"],
      ["Front caliper", "Six-piston monobloc"],
      ["Discs", "Drilled · internally ventilated"],
    ],
  },
] as const;

type ViewState = { index: number; complete: boolean };

function viewFromProgress(p: number): ViewState {
  if (p >= 0.864) return { index: -1, complete: true };
  if (p >= 0.075) {
    const idx = Math.min(4, Math.max(0, Math.floor((p - 0.075) / 0.135)));
    return { index: idx, complete: false };
  }
  return { index: -1, complete: false };
}

export function ChapterAnatomy() {
  const { reducedMotion, ignitionDone } = useExperience();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const viewRef = useRef<ViewState>({ index: -1, complete: false });
  const [view, setView] = useState<ViewState>({ index: -1, complete: false });
  const inView = useInView(sectionRef, { threshold: 0.04, once: false, rootMargin: "10% 0px 10% 0px" });

  const applyView = (next: ViewState) => {
    if (viewRef.current.index === next.index && viewRef.current.complete === next.complete) return;
    viewRef.current = next;
    setView(next);
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (!ignitionDone) return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    if (reducedMotion) {
      progressRef.current = 0.54;
      applyView({ index: 0, complete: false });
      triggerRef.current = null;
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=300%",
          pin: stage,
          pinSpacing: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressRef.current = self.progress;
            applyView(viewFromProgress(self.progress));
          },
        },
      });
      triggerRef.current = tl.scrollTrigger || null;

      tl.fromTo(
        ".anatomy__title-line > span",
        { yPercent: 112 },
        { yPercent: 0, duration: 0.09, ease: "power2.out" },
        0,
      )
        .fromTo(".anatomy__head-meta", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.03)
        .fromTo(".anatomy__rail", { autoAlpha: 0, x: 20 }, { autoAlpha: 1, x: 0, duration: 0.07 }, 0.06)
        .fromTo(".anatomy__ghost", { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.08 }, 0.02)
        .fromTo(".anatomy__ruler-fill", { scaleX: 0 }, { scaleX: 1, duration: 0.99 }, 0.005)
        .to({}, { duration: 0.01 }, 0.99);
    }, section);

    return () => {
      ctx.revert();
      triggerRef.current = null;
    };
  }, [ignitionDone, reducedMotion]);

  const selectPart = (idx: number) => {
    const targetProgress = 0.075 + idx * 0.135 + 0.06;
    const st = triggerRef.current;
    if (st && !reducedMotion) {
      scrollToY(st.start + (st.end - st.start) * targetProgress);
    } else {
      applyView({ index: idx, complete: false });
    }
  };

  const active = view.index >= 0 ? PARTS[view.index] : null;

  return (
    <section ref={sectionRef} id="engineering" className="anatomy" data-nav="engineering" aria-labelledby="anatomy-title">
      <div ref={stageRef} className="anatomy__stage">
        <div className="anatomy__bg" aria-hidden="true">
          <span className="anatomy__grid" />
          <span className="anatomy__spot" />
          <span className="anatomy__ghost">02</span>
        </div>

        <div className="anatomy__scene">
          <WebGLMount fallback={<AnatomyFallback />}>
            {reducedMotion ? null : (
              <ExplodedScene progressRef={progressRef} activePart={view.index} reduced={reducedMotion} active={inView && ignitionDone} />
            )}
            {reducedMotion ? <ReducedExploded progressRef={progressRef} view={view} activePart={view.index} active={inView && ignitionDone} /> : null}
          </WebGLMount>
        </div>

        <header className="anatomy__head">
          <p className="eyebrow">Chapter 02 / Anatomy of performance</p>
          <h2 id="anatomy-title" className="anatomy__title">
            <span className="anatomy__title-line">
              <span>Anatomy of</span>
            </span>
            <span className="anatomy__title-line">
              <span>
                Performance<em>.</em>
              </span>
            </span>
          </h2>
          <p className="anatomy__head-meta">Scroll to separate / reassemble · Select a module to inspect</p>
        </header>

        <aside className="anatomy__rail" aria-label="Engineering modules">
          <span className="anatomy__rail-label">Modules</span>
          {PARTS.map((part, i) => (
            <button
              key={part.id}
              type="button"
              className={`anatomy__part-btn ${view.index === i ? "is-active" : ""}`}
              onClick={() => selectPart(i)}
              data-cursor="FOCUS"
              aria-pressed={view.index === i}
            >
              <span className="anatomy__part-no">{part.index}</span>
              <span className="anatomy__part-name">{part.name}</span>
              <i aria-hidden="true" />
            </button>
          ))}
        </aside>

        <div className="anatomy__detail" aria-live="polite">
          {active ? (
            <div key={active.id} className="anatomy__detail-inner">
              <div className="anatomy__detail-top">
                <span className="anatomy__detail-no">{active.index} / 05</span>
                <span className="anatomy__detail-code">{active.code}</span>
              </div>
              <h3 className="anatomy__detail-title">{active.title}</h3>
              <p className="anatomy__detail-copy">{active.copy}</p>
              <dl className="anatomy__specs">
                {active.specs.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : view.complete ? (
            <div key="complete" className="anatomy__detail-inner">
              <div className="anatomy__detail-top">
                <span className="anatomy__detail-no">Assembly / Complete</span>
                <span className="anatomy__detail-code">992.850</span>
              </div>
              <h3 className="anatomy__detail-title">Reassembled. Ready to perform.</h3>
              <p className="anatomy__detail-copy">
                Every system returns to its place. The engine wakes, the PDK closes, and the aerodynamic surfaces
                settle into their starting positions. Precision is not one part. It is how they answer each other.
              </p>
            </div>
          ) : (
            <div key="intro" className="anatomy__detail-inner">
              <div className="anatomy__detail-top">
                <span className="anatomy__detail-no">Assembly / Standby</span>
                <span className="anatomy__detail-code">Exploded study</span>
              </div>
              <h3 className="anatomy__detail-title">Every part has a purpose.</h3>
              <p className="anatomy__detail-copy">
                Keep scrolling to pull the GT3 RS apart in three dimensions. Five systems separate, hold, then find
                their way home as you continue.
              </p>
            </div>
          )}
        </div>

        <div className="anatomy__ruler" aria-hidden="true">
          <span className="anatomy__ruler-label">Assembly travel</span>
          <span className="anatomy__ruler-track">
            <i className="anatomy__ruler-fill" />
            <b className="anatomy__ruler-mid" />
          </span>
          <span className="anatomy__ruler-ends">
            <span>Assembled</span>
            <span>Exploded</span>
            <span>Reassembled</span>
          </span>
        </div>
      </div>
    </section>
  );
}

/* Reduced-motion visitors still get the 3D exploded view, just held at a fixed point. */
function ReducedExploded(props: {
  progressRef: React.RefObject<number>;
  view: ViewState;
  activePart: number;
  active: boolean;
}) {
  const { view, ...rest } = props;
  void view;
  return <ExplodedScene {...rest} reduced />;
}
