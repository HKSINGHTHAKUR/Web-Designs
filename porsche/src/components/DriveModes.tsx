"use client";

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useExperience } from "@/components/ExperienceProvider";
import { MODE_ORDER, MODE_PRESETS } from "@/data/modes";
import { TachDial } from "@/components/TachDial";
import { Counter } from "@/components/Counter";

function useSmoothNumber(target: number, duration = 900, instant = false) {
  const [value, setValue] = useState(target);
  const currentRef = useRef(target);
  useEffect(() => {
    if (instant) {
      currentRef.current = target;
      setValue(target);
      return;
    }
    const from = currentRef.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (target - from) * eased;
      currentRef.current = next;
      setValue(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, instant]);
  return value;
}

export default function DriveModes() {
  const { mode, setMode, reducedMotion, ignitionDone } = useExperience();
  const preset = MODE_PRESETS[mode];
  const rpm = useSmoothNumber(preset.rpm / 1000, 950, reducedMotion);
  const throttle = useSmoothNumber(preset.throttle, 800, reducedMotion);
  const intensity = useSmoothNumber(preset.intensity, 800, reducedMotion);

  const gearIndex = MODE_ORDER.indexOf(mode);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const onTabKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const nextIdx = (idx + (e.key === "ArrowRight" ? 1 : -1) + MODE_ORDER.length) % MODE_ORDER.length;
    const next = MODE_ORDER[nextIdx];
    setMode(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      id="drive-modes"
      className={`drive${reducedMotion ? " is-reduced" : ""}`}
      data-active-mode={mode}
      data-nav="experience"
      aria-labelledby="drive-title"
    >
      <div className="drive__bg" aria-hidden="true">
        <span className="drive__layer drive__layer--normal" />
        <span className="drive__layer drive__layer--sport" />
        <span className="drive__layer drive__layer--track" />
        <span className="drive__grid" />
        <span className="drive__mark">{preset.label.slice(0, 1)}</span>
      </div>

      <div className="drive__inner">
        <div className="drive__intro">
          <p className="eyebrow">
            <span /> Interactive / Driving modes
          </p>
          <h2 id="drive-title" className="drive__title">
            SELECT YOUR
            <br />
            <span>TEMPERAMENT.</span>
          </h2>
          <p className="drive__lede">
            The same car, three different answers. Switch the mode and watch the instrument cluster, the light and the
            character of the space change around you.
          </p>

          <div className="drive__tabs" role="tablist" aria-label="Driving mode">
            {MODE_ORDER.map((id, idx) => {
              const p = MODE_PRESETS[id];
              const selected = mode === id;
              return (
                <button
                  key={id}
                  ref={(el) => {
                    tabRefs.current[id] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`mode-tab-${id}`}
                  aria-selected={selected}
                  aria-controls="mode-panel"
                  tabIndex={selected ? 0 : -1}
                  className={`drive__tab${selected ? " is-active" : ""}`}
                  onClick={() => setMode(id)}
                  onKeyDown={(e) => onTabKeyDown(e, idx)}
                  data-cursor="SELECT"
                >
                  <span className="drive__tab-no">0{idx + 1}</span>
                  <span className="drive__tab-label">{p.label}</span>
                  <span className="drive__tab-dot" aria-hidden="true" />
                </button>
              );
            })}
          </div>

          <div className="drive__copy" id="mode-panel" role="tabpanel" aria-labelledby={`mode-tab-${mode}`} key={mode}>
            <h3>{preset.tagline}</h3>
            <p>{preset.description}</p>
            <dl className="drive__specs">
              <div>
                <dt>Ambient light</dt>
                <dd>{preset.light}</dd>
              </div>
              <div>
                <dt>Camera</dt>
                <dd>{preset.camera}</dd>
              </div>
              <div>
                <dt>Cluster</dt>
                <dd>{preset.cluster}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="drive__cluster" aria-hidden="true">
          <div className="drive__cluster-top">
            <span>
              <i /> Mode {String(gearIndex + 1).padStart(2, "0")} / 03
            </span>
            <span>GT3 RS · Instrument study</span>
          </div>

          <div className="drive__dial-wrap">
            <div className="drive__dial-ticks" />
            <TachDial rpm={rpm} className="drive__dial" />
            <div className="drive__dial-core">
              <span className="drive__gear-label">Gear</span>
              <span className="drive__gear" key={`${mode}-gear`}>
                {preset.gear}
              </span>
              <span className="drive__rpm">{Math.round(rpm * 1000).toLocaleString("en-US")} rpm</span>
            </div>
            <div className="drive__dial-tag drive__dial-tag--left">
              <span>Throttle</span>
              <i>
                <b style={{ transform: `scaleX(${throttle})` }} />
              </i>
            </div>
            <div className="drive__dial-tag drive__dial-tag--right">
              <span>Intensity</span>
              <i>
                <b style={{ transform: `scaleX(${Math.min(1, intensity)})` }} />
              </i>
            </div>
          </div>

          <div className="drive__cluster-bottom">
            <div className="drive__readout drive__readout--speed">
              <span>Speed</span>
              <strong>
                <Counter value={preset.speed} start={ignitionDone || reducedMotion} duration={0.9} key={`${mode}-speed`} />
                <small>km/h</small>
              </strong>
            </div>
            <div className="drive__readout">
              <span>Shift point</span>
              <strong>
                {preset.rpm >= 8000 ? "8,600" : preset.rpm >= 5000 ? "6,800" : "3,400"}
                <small>rpm</small>
              </strong>
            </div>
            <div className="drive__readout">
              <span>Response</span>
              <strong>
                {preset.intensity >= 1 ? "Maximum" : preset.intensity >= 0.7 ? "Sharpened" : "Composed"}
                <small>{preset.label}</small>
              </strong>
            </div>
            <div className="drive__readout">
              <span>Accent</span>
              <strong>
                <i className="drive__chip" /> {mode === "normal" ? "Porcelain" : "Racing Red"}
                <small>Interface</small>
              </strong>
            </div>
          </div>
        </div>
      </div>

      <p className="drive__note">
        An experience inspired by driving modes. It is an interface study, not a simulation of exact vehicle control,
        chassis systems or assistance behaviour.
      </p>
    </section>
  );
}
