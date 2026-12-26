"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useExperience } from "@/components/ExperienceProvider";
import { Counter } from "@/components/Counter";
import { MODELS } from "@/data/models";
import { clamp } from "@/lib/hooks";
import { scrollToY } from "@/lib/scroll";

export default function Models() {
  const { ignitionDone, reducedMotion } = useExperience();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);

  const setActiveIndex = (next: number) => {
    const idx = clamp(next, 0, MODELS.length - 1);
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
      setActiveIndex(0);
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => "+=" + (window.innerWidth < 880 ? 420 : 460) + "%",
          pin: stage,
          scrub: 0.75,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setActiveIndex(Math.round(self.progress * (MODELS.length - 1)));
          },
        },
      });
      triggerRef.current = tl.scrollTrigger || null;

      tl.to(track, { x: () => -(track.scrollWidth - window.innerWidth), duration: 1, ease: "none" }, 0);
      tl.fromTo(".models__frame img", { xPercent: -1.8 }, { xPercent: 1.8, duration: 1, ease: "none" }, 0);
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
      const panel = section.querySelectorAll<HTMLElement>(".models__panel")[idx];
      if (panel) scrollToY(panel.getBoundingClientRect().top + window.scrollY);
      return;
    }
    const trigger = triggerRef.current;
    if (!trigger) return;
    const frac = idx / (MODELS.length - 1);
    scrollToY(trigger.start + frac * (trigger.end - trigger.start));
  };

  return (
    <section
      id="models"
      ref={sectionRef}
      className={`models${reducedMotion ? " is-reduced" : ""}`}
      data-nav="models"
      aria-labelledby="models-title"
    >
      <h2 id="models-title" className="sr-only">
        The Porsche range — six models
      </h2>
      <div className="models__stage" ref={stageRef}>
        <div className="models__track" ref={trackRef}>
          {MODELS.map((m, i) => {
            const isActive = reducedMotion || active === i;
            const power = parseFloat(m.power);
            const zero = parseFloat(m.zero);
            const top = parseFloat(m.top);
            return (
              <article
                key={m.id}
                className={`models__panel${isActive ? " is-active" : ""}`}
                data-theme={m.theme}
                data-layout={m.layout}
                aria-hidden={!isActive && !reducedMotion ? true : undefined}
              >
                <div className="models__bg" aria-hidden="true">
                  <img src={m.image} alt="" loading={i < 2 ? "eager" : "lazy"} decoding="async" style={{ objectPosition: m.position }} />
                  <span className="models__wash" />
                  <span className="models__grid" />
                  <span className="models__num">{String(i + 1).padStart(2, "0")}</span>
                </div>

                <div className="models__counter" aria-hidden="true">
                  <span className="models__counter-label">Exhibition / {m.family}</span>
                  <div>
                    <strong>{String(i + 1).padStart(2, "0")}</strong>
                    <span>/ {String(MODELS.length).padStart(2, "0")}</span>
                  </div>
                </div>

                <figure className="models__frame">
                  <img
                    src={m.image}
                    alt={m.alt}
                    loading={i < 2 ? "eager" : "lazy"}
                    decoding="async"
                    style={{ objectPosition: m.position }}
                    draggable={false}
                  />
                  <figcaption>
                    <span>{m.code}</span>
                    <span>{m.kicker}</span>
                  </figcaption>
                </figure>

                <div className="models__copy">
                  <p className="eyebrow models__eyebrow">{m.kicker}</p>
                  <h3 className="models__name">
                    <span>Porsche</span>
                    {m.name}
                  </h3>
                  <p className="models__tagline">
                    {m.title.split("\n").map((line, idx) => (
                      <span key={idx}>{line}</span>
                    ))}
                  </p>
                  <p className="models__body">{m.copy}</p>
                </div>

                <div className="models__stats">
                  <div className="models__stat models__stat--hero">
                    <span>Power</span>
                    <strong>
                      <Counter value={power} start={ignitionDone || reducedMotion} duration={1.5} />
                    </strong>
                    <small>PS · {m.powerKw}</small>
                  </div>
                  <div className="models__stat">
                    <span>0–100 km/h</span>
                    <strong>
                      <Counter value={zero} decimals={1} start={ignitionDone || reducedMotion} duration={1.3} />
                      <em>s</em>
                    </strong>
                    <small>{m.specs[1].note}</small>
                  </div>
                  <div className="models__stat">
                    <span>Top speed</span>
                    <strong>
                      <Counter value={top} start={ignitionDone || reducedMotion} duration={1.4} />
                      <em>km/h</em>
                    </strong>
                    <small>{m.specs[2].note}</small>
                  </div>
                  <div className="models__stat models__stat--detail">
                    <span>{m.detailLabel}</span>
                    <strong>{m.detailValue}</strong>
                    <small>{m.detailNote}</small>
                  </div>
                </div>

                <div className="models__specs">
                  {m.specs.map((s) => (
                    <div key={s.label}>
                      <span>{s.label}</span>
                      <strong>
                        {s.value} <em>{s.unit}</em>
                      </strong>
                      <small>{s.note}</small>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        <div className="models__hint" aria-hidden="true">
          <span>Scroll to walk the exhibition</span>
          <i />
        </div>

        <div className="models__rail" role="group" aria-label="Choose a model">
          {MODELS.map((m, i) => (
            <button
              key={m.id}
              type="button"
              className={active === i ? "is-active" : ""}
              onClick={() => goTo(i)}
              aria-label={`Go to ${m.name}`}
              aria-pressed={active === i}
              data-cursor="VIEW"
            >
              <i />
              <span>{m.family}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
