"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/Magnetic";
import { useExperience } from "@/components/ExperienceProvider";
import { scrollToSelector } from "@/lib/scroll";

const NAV_ITEMS = [
  { id: "experience", label: "Experience", short: "EXP", index: "01" },
  { id: "engineering", label: "Engineering", short: "ENG", index: "02" },
  { id: "models", label: "Models", short: "MOD", index: "03" },
  { id: "configurator", label: "Configurator", short: "CFG", index: "04" },
  { id: "motorsport", label: "Motorsport", short: "MSP", index: "05" },
] as const;

const RING_LEN = 2 * Math.PI * 15 * 0.75;

export function Nav() {
  const { soundOn, toggleSound, ignitionDone } = useExperience();
  const [active, setActive] = useState<string>("experience");
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const ticking = useRef(false);
  const lastProgress = useRef(0);

  const update = useCallback(() => {
    ticking.current = false;
    const vh = window.innerHeight;
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - vh);
    const p = Math.min(1, Math.max(0, window.scrollY / max));
    if (Math.abs(p - lastProgress.current) > 0.0015) {
      lastProgress.current = p;
      setProgress(p);
    }
    setScrolled(window.scrollY > 48);

    const marks = Array.from(document.querySelectorAll<HTMLElement>("[data-nav]"));
    let current = "experience";
    for (const el of marks) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= vh * 0.48 && rect.bottom > vh * 0.48) {
        current = el.dataset.nav || current;
      } else if (rect.top > vh * 0.48) {
        break;
      }
    }
    setActive((prev) => (prev === current ? prev : current));
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    const t = window.setTimeout(update, 900);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      window.clearTimeout(t);
    };
  }, [update, ignitionDone]);

  return (
    <>
      <a className="skip-link" href="#experience">
        Skip to content
      </a>
      <header className={`nav ${scrolled ? "is-scrolled" : ""}`} aria-label="Primary">
        <button
          className="nav__brand"
          type="button"
          onClick={() => scrollToSelector("#top")}
          data-cursor="TOP"
          aria-label="Beyond the Redline — back to top"
        >
          <span className="nav__mark" aria-hidden="true">
            <svg viewBox="0 0 32 32">
              <path d="M5 27V5h11.5c6.3 0 10.5 3.7 10.5 9.3 0 5.7-4.2 9.4-10.5 9.4h-4.8V27H5Zm6.7-9.2h4.2c2.6 0 4.3-1.3 4.3-3.5 0-2.1-1.7-3.4-4.3-3.4h-4.2v6.9Z" />
              <rect x="2" y="2" width="3" height="28" />
            </svg>
          </span>
          <span className="nav__wordmark">
            <span>Beyond the</span>
            <strong>Redline</strong>
          </span>
        </button>

        <nav className="nav__dock" aria-label="Sections">
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav__link ${isActive ? "is-active" : ""}`}
                aria-current={isActive ? "true" : undefined}
                onClick={() => scrollToSelector(`#${item.id}`)}
                data-cursor="GO"
              >
                <span className="nav__index">{item.index}</span>
                <span className="nav__label nav__label--full">{item.label}</span>
                <span className="nav__label nav__label--short">{item.short}</span>
              </button>
            );
          })}
        </nav>

        <div className="nav__tools">
          <Magnetic strength={0.18}>
            <button
              type="button"
              className={`audio-toggle ${soundOn ? "is-on" : ""}`}
              onClick={toggleSound}
              aria-pressed={soundOn}
              data-cursor={soundOn ? "MUTE" : "SOUND"}
              title="Optional synthesized engine and mechanical sound"
            >
              <span className="audio-toggle__bars" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
              <span className="audio-toggle__text">
                Audio <b>{soundOn ? "On" : "Off"}</b>
              </span>
            </button>
          </Magnetic>

          <button
            type="button"
            className="nav__tach"
            onClick={() => scrollToSelector("#experience")}
            aria-label={`Scroll progress ${Math.round(progress * 100)} percent. Back to the start.`}
            data-cursor="TOP"
          >
            <svg viewBox="0 0 44 44" aria-hidden="true">
              <path
                d="M 11.4 32.6 A 15 15 0 1 1 32.6 32.6"
                fill="none"
                stroke="rgba(244,244,242,0.18)"
                strokeWidth="2"
              />
              <path
                d="M 11.4 32.6 A 15 15 0 1 1 32.6 32.6"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.4"
                strokeDasharray={RING_LEN}
                strokeDashoffset={RING_LEN * (1 - progress)}
              />
              <circle cx="22" cy="22" r="1.6" fill="var(--accent)" />
            </svg>
            <span className="nav__tach-value">{String(Math.round(progress * 100)).padStart(2, "0")}</span>
          </button>
        </div>
      </header>
    </>
  );
}
