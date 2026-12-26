"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useExperience } from "@/components/ExperienceProvider";
import { HERITAGE } from "@/data/heritage";
import { clamp } from "@/lib/hooks";
import { scrollToY } from "@/lib/scroll";

const SKETCH_LABELS: Record<string, string> = {
  "550": "Lightweight space frame",
  "904": "Aerodynamic profile",
  "917": "Flat-twelve layout",
  "956": "Ground-effect venturi",
  "962": "Endurance circuit map",
  "919": "Hybrid energy flow",
  "963": "LMDh powertrain layout",
};

function TechSketch({ id }: { id: string }) {
  const s = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.1,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  const label = {
    fill: "currentColor",
    fontFamily: "var(--font-mono)",
    fontSize: 8,
    letterSpacing: "0.12em",
  };
  return (
    <div className="heritage__sketch" aria-hidden="true">
      <div className="heritage__sketch-head">
        <span>Fig. {id}</span>
        <span>{SKETCH_LABELS[id]}</span>
      </div>
      <svg viewBox="0 0 260 100">
        {id === "550" && (
          <>
            <circle cx="62" cy="66" r="19" {...s} />
            <circle cx="198" cy="66" r="19" {...s} />
            <path d="M62 66 L96 42 L162 42 L198 66 M96 42 L108 66 L176 66 L162 42 M108 66 L120 34 L152 34 L162 42" {...s} />
            <path d="M40 90 H220" {...s} strokeDasharray="2 5" />
            <path d="M70 20 L98 20 M62 26 L82 26 M182 20 L214 20" {...s} strokeDasharray="3 3" />
            <text x="176" y="30" {...label}>≈ 550 KG</text>
          </>
        )}
        {id === "904" && (
          <>
            <path d="M18 76 Q60 72 74 62 L108 36 Q140 26 176 34 L212 58 Q238 62 244 74 L238 80 H22 Z" {...s} />
            <circle cx="72" cy="80" r="13" {...s} />
            <circle cx="200" cy="80" r="13" {...s} />
            {[16, 28, 40].map((y) => (
              <path key={y} d={`M12 ${y} Q130 ${y - 14} 248 ${y + 4}`} {...s} strokeDasharray="5 5" />
            ))}
            <text x="182" y="22" {...label}>CD 0.34</text>
          </>
        )}
        {id === "917" && (
          <>
            <path d="M30 50 H230" {...s} strokeDasharray="3 4" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <g key={i}>
                <rect x={44 + i * 30} y="24" width="18" height="20" rx="2" {...s} transform={`rotate(-18 ${53 + i * 30} 44)`} />
                <rect x={44 + i * 30} y="58" width="18" height="20" rx="2" {...s} transform={`rotate(18 ${53 + i * 30} 58)`} />
              </g>
            ))}
            <circle cx="30" cy="50" r="8" {...s} />
            <text x="42" y="94" {...label}>FLAT-12 · 4.5 L · AIR-COOLED</text>
          </>
        )}
        {id === "956" && (
          <>
            <path d="M16 46 H62 Q76 46 84 64 L172 64 Q184 52 206 46 H244 L240 56 H214 Q198 68 184 76 H78 Q66 64 56 62 H16 Z" {...s} />
            {[64, 100, 136, 172].map((x) => (
              <path key={x} d={`M${x} 32 V84`} {...s} strokeDasharray="2 5" />
            ))}
            <path d="M92 88 L172 88" {...s} />
            <path d="M92 88 l8 -4 M92 88 l8 4 M172 88 l-8 -4 M172 88 l-8 4" {...s} />
            <text x="92" y="98" {...label}>LOW PRESSURE</text>
            <text x="168" y="34" {...label}>VENTURI</text>
          </>
        )}
        {id === "962" && (
          <>
            <path d="M46 58 C44 26 96 14 134 22 C184 32 216 22 224 46 C232 72 188 84 142 78 C108 74 90 88 66 78 C50 72 46 68 46 58 Z" {...s} />
            <path d="M74 58 C74 40 106 32 132 36 C170 42 198 36 200 50 C202 64 170 68 138 64 C110 61 96 70 80 62" {...s} strokeDasharray="3 4" />
            <circle cx="46" cy="58" r="4" fill="currentColor" />
            <text x="178" y="94" {...label}>WEISSACH</text>
          </>
        )}
        {id === "919" && (
          <>
            <rect x="18" y="30" width="50" height="34" {...s} />
            <rect x="104" y="30" width="44" height="34" {...s} />
            <rect x="190" y="30" width="52" height="34" {...s} />
            <text x="31" y="51" {...label}>V4</text>
            <text x="112" y="51" {...label}>ERS</text>
            <text x="200" y="51" {...label}>LI-ION</text>
            <path d="M68 47 H104 M148 47 H190" {...s} />
            <path d="M148 47 l-7 -4 M148 47 l-7 4 M190 47 l-7 -4 M190 47 l-7 4" {...s} />
            <path d="M44 30 V18 H140 V30" {...s} strokeDasharray="3 4" />
            <text x="62" y="14" {...label}>EXHAUST HEAT</text>
          </>
        )}
        {id === "963" && (
          <>
            <rect x="16" y="38" width="64" height="32" {...s} />
            <rect x="96" y="24" width="58" height="58" {...s} />
            <rect x="172" y="38" width="34" height="32" {...s} />
            <rect x="216" y="38" width="30" height="32" {...s} />
            <circle cx="52" cy="82" r="9" {...s} />
            <circle cx="188" cy="82" r="9" {...s} />
            <path d="M80 54 H96 M154 54 H172 M206 54 H216" {...s} />
            <text x="104" y="57" {...label}>MGU</text>
            <text x="24" y="57" {...label}>V8</text>
            <text x="222" y="57" {...label}>BAT</text>
            <text x="16" y="22" {...label}>LMDh · REAR-WHEEL HYBRID</text>
          </>
        )}
      </svg>
    </div>
  );
}

export default function Motorsport() {
  const { ignitionDone, reducedMotion } = useExperience();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);

  const setActiveIndex = (next: number) => {
    const idx = clamp(next, 0, HERITAGE.length - 1);
    if (idx === activeRef.current) return;
    activeRef.current = idx;
    setActive(idx);
  };

  useEffect(() => {
    if (!ignitionDone) return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!section || !stage || !track) return;
    gsap.registerPlugin(ScrollTrigger);

    if (reducedMotion) {
      activeRef.current = 0;
      setActive(0);
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => "+=" + (window.innerWidth < 880 ? 480 : 540) + "%",
          pin: stage,
          scrub: 0.75,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setActiveIndex(Math.round(self.progress * (HERITAGE.length - 1)));
          },
        },
      });
      triggerRef.current = tl.scrollTrigger || null;

      tl.to(track, { x: () => -(track.scrollWidth - window.innerWidth), duration: 1, ease: "none" }, 0);
      tl.fromTo(".heritage__figure img", { xPercent: -2.4 }, { xPercent: 2.4, duration: 1, ease: "none" }, 0);
      tl.fromTo(".heritage__year", { xPercent: 4 }, { xPercent: -4, duration: 1, ease: "none" }, 0);
    }, section);

    return () => {
      ctx.revert();
      triggerRef.current = null;
    };
  }, [ignitionDone, reducedMotion]);

  const goTo = (idx: number) => {
    const section = sectionRef.current;
    if (!section) return;
    if (reducedMotion) {
      const panel = section.querySelectorAll<HTMLElement>(".heritage__panel")[idx];
      if (panel) scrollToY(panel.getBoundingClientRect().top + window.scrollY);
      return;
    }
    const trigger = triggerRef.current;
    if (!trigger) return;
    scrollToY(trigger.start + (idx / (HERITAGE.length - 1)) * (trigger.end - trigger.start));
  };

  return (
    <section
      id="motorsport"
      ref={sectionRef}
      className={`heritage${reducedMotion ? " is-reduced" : ""}`}
      data-nav="motorsport"
      aria-labelledby="heritage-title"
    >
      <h2 id="heritage-title" className="sr-only">
        Motorsport heritage — seven chapters from 1953 to 2023
      </h2>
      <div className="heritage__stage" ref={stageRef}>
        <div className="heritage__track" ref={trackRef}>
          {HERITAGE.map((era, i) => {
            const isActive = reducedMotion || active === i;
            return (
              <article
                key={era.id}
                className={`heritage__panel${isActive ? " is-active" : ""}`}
                data-tone={era.tone}
                data-layout={era.layout}
                data-era={era.id}
                aria-hidden={!isActive && !reducedMotion ? true : undefined}
              >
                <span className="heritage__wash" aria-hidden="true" />
                <span className="heritage__year" aria-hidden="true">
                  {era.year}
                </span>

                <header className="heritage__copy">
                  <p className="heritage__eyebrow">
                    <span>Era {String(i + 1).padStart(2, "0")} / {String(HERITAGE.length).padStart(2, "0")}</span>
                    <i />
                    <span>{era.category}</span>
                  </p>
                  <h3 className="heritage__title">
                    {era.title.split("\n").map((line, idx) => (
                      <span key={idx} className={idx === 1 ? "is-accent" : ""}>
                        {line}
                      </span>
                    ))}
                  </h3>
                  <p className="heritage__car">
                    Porsche <strong>{era.car}</strong>
                    <span>{era.year}</span>
                  </p>
                  <p className="heritage__body">{era.copy}</p>
                  <div className="heritage__fact">
                    <strong>{era.fact}</strong>
                    <span>{era.factLabel}</span>
                  </div>
                </header>

                <figure className="heritage__figure">
                  <img
                    src={era.image}
                    alt={era.alt}
                    loading={i < 2 ? "eager" : "lazy"}
                    decoding="async"
                    style={{ objectPosition: era.position }}
                    draggable={false}
                  />
                  <figcaption>
                    <span>Archive / {era.year}</span>
                    <span>{era.id}</span>
                  </figcaption>
                </figure>

                <TechSketch id={era.id} />

                <div className="heritage__counter" aria-hidden="true">
                  <span>Motorsport museum</span>
                  <strong>
                    {String(i + 1).padStart(2, "0")} <i>/ {String(HERITAGE.length).padStart(2, "0")}</i>
                  </strong>
                </div>
              </article>
            );
          })}
        </div>

        <div className="heritage__hint" aria-hidden="true">
          <span>Scroll to walk the museum</span>
          <i />
        </div>

        <div className="heritage__rail" role="group" aria-label="Choose a motorsport era">
          {HERITAGE.map((era, i) => (
            <button
              key={era.id}
              type="button"
              className={active === i ? "is-active" : ""}
              onClick={() => goTo(i)}
              aria-label={`Go to ${era.year}, ${era.car}`}
              aria-pressed={active === i}
              data-cursor="VIEW"
            >
              <i />
              <span>{era.year}</span>
              <b>{era.car}</b>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
