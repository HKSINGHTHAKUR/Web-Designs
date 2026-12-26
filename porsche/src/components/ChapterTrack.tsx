"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useExperience } from "@/components/ExperienceProvider";
import { useInView } from "@/lib/hooks";
import TrackScene from "@/components/TrackScene";

export default function ChapterTrack() {
  const { ignitionDone, reducedMotion, mode, soundOn } = useExperience();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { threshold: 0.32, once: false, rootMargin: "0px" });

  useEffect(() => {
    if (!ignitionDone && !reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;
    gsap.registerPlugin(ScrollTrigger);
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top 88%",
          end: "top 18%",
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(
        ".track__world",
        { clipPath: "inset(13% 4% 0% 4%)", filter: "brightness(0.42) saturate(0.7)" },
        { clipPath: "inset(0% 0% 0% 0%)", filter: "brightness(1) saturate(1)", duration: 0.72 },
        0,
      );
      tl.fromTo(".track__line-in", { yPercent: 112 }, { yPercent: 0, duration: 0.16, stagger: 0.045, ease: "power3.out" }, 0.18);
      tl.fromTo(".track__eyebrow, .track__copy", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.14, stagger: 0.04 }, 0.26);
      tl.fromTo(".track__hud", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.42);
      tl.to(".track__index", { xPercent: 10, duration: 1 }, 0);
      tl.to({}, { duration: 0.28 });
    }, section);
    return () => ctx.revert();
  }, [ignitionDone, reducedMotion]);

  return (
    <section
      id="chapter-05"
      ref={sectionRef}
      className={`track chapter${reducedMotion ? " is-reduced" : ""}`}
      data-mode-current={mode}
      data-nav="experience"
      aria-labelledby="track-title"
    >
      <div className="track__stage" ref={stageRef}>
        <TrackScene mode={mode} active={inView && (ignitionDone || reducedMotion)} reduced={reducedMotion} soundOn={soundOn} />

        <header className="track__head">
          <p className="eyebrow track__eyebrow">
            <span /> Chapter 05 / Born on the track
          </p>
          <h2 id="track-title" className="track__title">
            <span className="mask">
              <span className="track__line-in">BORN ON</span>
            </span>
            <span className="mask">
              <span className="track__line-in track__line-in--red">THE TRACK.</span>
            </span>
          </h2>
          <p className="track__copy">
            The studio disappears. Floodlights sweep the grandstand, the flat-six climbs toward 9,000 rpm and the GT3
            RS stays flat over the kerbs. Switch driving mode in the section above to change the pace.
          </p>
        </header>

        <div className="chapter__marker" aria-hidden="true">
          <span>05</span> / 05 · CIRCUIT
        </div>
      </div>
    </section>
  );
}
