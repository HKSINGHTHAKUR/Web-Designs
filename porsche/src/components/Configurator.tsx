"use client";

import { useMemo, useRef, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import { CALIPERS, INTERIORS, PAINTS, STYLING, WHEELS } from "@/data/config";
import { useExperience } from "@/components/ExperienceProvider";
import { WebGLMount } from "@/components/WebGLBoundary";
import { Magnetic } from "@/components/Magnetic";
import { useInView } from "@/lib/hooks";

const ConfiguratorScene = dynamic(() => import("@/components/ConfiguratorScene"), { ssr: false });

const DEFAULTS = {
  paint: "ice-grey",
  wheel: "magnesium",
  caliper: "red",
  interior: "race-tex",
  styling: ["drs"] as string[],
};

function ConfigFallback() {
  return (
    <div className="cfg-fallback">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/cutouts/gt3-body.webp" alt="Static side profile of the Porsche 911 GT3 RS" />
      <p>3D material preview unavailable on this device — showing the studio side profile.</p>
    </div>
  );
}

export default function Configurator() {
  const { reducedMotion } = useExperience();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { threshold: 0.06, once: false, rootMargin: "12% 0px" });

  const [paintId, setPaintId] = useState(DEFAULTS.paint);
  const [wheelId, setWheelId] = useState(DEFAULTS.wheel);
  const [caliperId, setCaliperId] = useState(DEFAULTS.caliper);
  const [interiorId, setInteriorId] = useState(DEFAULTS.interior);
  const [styling, setStyling] = useState<string[]>(DEFAULTS.styling);
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");

  const paint = useMemo(() => PAINTS.find((p) => p.id === paintId) ?? PAINTS[0], [paintId]);
  const wheel = useMemo(() => WHEELS.find((w) => w.id === wheelId) ?? WHEELS[0], [wheelId]);
  const caliper = useMemo(() => CALIPERS.find((c) => c.id === caliperId) ?? CALIPERS[0], [caliperId]);
  const interior = useMemo(() => INTERIORS.find((i) => i.id === interiorId) ?? INTERIORS[0], [interiorId]);

  const has = (id: string) => styling.includes(id);
  const toggleStyling = (id: string) => {
    setStyling((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const reset = () => {
    setPaintId(DEFAULTS.paint);
    setWheelId(DEFAULTS.wheel);
    setCaliperId(DEFAULTS.caliper);
    setInteriorId(DEFAULTS.interior);
    setStyling([...DEFAULTS.styling]);
    setCopied("idle");
  };

  const copySpec = async () => {
    const text = [
      "Porsche 911 GT3 RS (992) — Beyond the Redline build",
      `Paint: ${paint.name} (${paint.code})`,
      `Wheels: ${wheel.name} (${wheel.code})`,
      `Brake calipers: ${caliper.name}`,
      `Interior: ${interior.name} (${interior.code})`,
      `Styling: ${styling.length ? STYLING.filter((s) => styling.includes(s.id)).map((s) => s.name).join(", ") : "Standard"}`,
      "Power 386 kW / 525 PS · 0–100 km/h 3.2 s · Top speed 296 km/h",
    ].join("\n");
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (!ok) throw new Error("copy failed");
      }
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
    window.setTimeout(() => setCopied("idle"), 2400);
  };

  return (
    <section
      id="configurator"
      ref={sectionRef}
      className={`configurator${reducedMotion ? " is-reduced" : ""}`}
      data-nav="configurator"
      aria-labelledby="configurator-title"
    >
      <div className="configurator__inner">
        <header className="configurator__head">
          <div>
            <p className="eyebrow">
              <span /> Atelier / Configurator
            </p>
            <h2 id="configurator-title" className="configurator__title">
              BUILD YOUR <span>GT3 RS.</span>
            </h2>
          </div>
          <p className="configurator__head-note">
            Paint, wheels, calipers, cabin and aerodynamics — rendered live in the studio.
            <span>Model year 2022 · Type 992 · 4.0-litre flat-six</span>
          </p>
        </header>

        <div className="configurator__stagearea">
          <span className="configurator__ghost" aria-hidden="true">
            RS
          </span>
          <span className="configurator__grid" aria-hidden="true" />
          <span className="configurator__floor" aria-hidden="true" />

          <div className="configurator__canvas">
            <WebGLMount fallback={<ConfigFallback />}>
              <ConfiguratorScene
                paint={paint}
                wheel={wheel}
                caliper={caliper}
                carbon={has("weissach")}
                decal={has("decal")}
                drs={has("drs")}
                reduced={reducedMotion}
                active={inView}
              />
            </WebGLMount>
          </div>

          <div className="configurator__live" aria-hidden="true">
            <i /> Live material preview
          </div>

          <div className="configurator__specs" aria-label="Porsche 911 GT3 RS performance figures">
            <div>
              <span>Power</span>
              <strong>525 <em>PS</em></strong>
              <small>386 kW · 8,500 rpm</small>
            </div>
            <div>
              <span>0–100 km/h</span>
              <strong>3.2 <em>s</em></strong>
              <small>8-speed PDK</small>
            </div>
            <div>
              <span>Top speed</span>
              <strong>296 <em>km/h</em></strong>
              <small>7th gear</small>
            </div>
            <div>
              <span>Redline</span>
              <strong>9,000 <em>rpm</em></strong>
              <small>4,000 cc flat-six</small>
            </div>
          </div>

          <div className="configurator__exterior">
            <span>Exterior finish / {paint.code}</span>
            <strong style={{ color: "#fff" }}>
              <i style={{ background: paint.swatch }} /> {paint.name}
            </strong>
            <small>
              {wheel.name} · {caliper.name} calipers
            </small>
          </div>

          <div className="configurator__interior">
            <div className="configurator__interior-img">
              <img src="/images/cockpit-red.webp" alt="" loading="lazy" decoding="async" />
              <span style={{ background: interior.wash }} />
            </div>
            <div>
              <span>Cabin / {interior.code}</span>
              <strong>{interior.name}</strong>
            </div>
          </div>
        </div>

        <aside className="configurator__panel" aria-label="Build options">
          <div className="cfg-group">
            <div className="cfg-group__head">
              <span className="cfg-no">01</span>
              <h3>Exterior paint</h3>
              <strong>{paint.name}</strong>
            </div>
            <div className="cfg-swatches" role="radiogroup" aria-label="Exterior paint">
              {PAINTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={paintId === p.id}
                  aria-label={`${p.name}, ${p.code}`}
                  title={`${p.name} · ${p.code}`}
                  className={`cfg-swatch${paintId === p.id ? " is-active" : ""}`}
                  onClick={() => setPaintId(p.id)}
                  data-cursor="SELECT"
                >
                  <i style={{ background: p.swatch }} />
                </button>
              ))}
            </div>
          </div>

          <div className="cfg-group">
            <div className="cfg-group__head">
              <span className="cfg-no">02</span>
              <h3>Wheels</h3>
              <strong>{wheel.name}</strong>
            </div>
            <div className="cfg-options cfg-options--two" role="radiogroup" aria-label="Wheel design">
              {WHEELS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  role="radio"
                  aria-checked={wheelId === w.id}
                  className={`cfg-option${wheelId === w.id ? " is-active" : ""}`}
                  onClick={() => setWheelId(w.id)}
                  data-cursor="SELECT"
                >
                  <span
                    className="cfg-wheel-ico"
                    aria-hidden="true"
                    style={{
                      background: `repeating-conic-gradient(from 0deg, ${w.rimHi} 0deg 7deg, transparent 7deg ${360 / w.spokes}deg)`,
                      boxShadow: `inset 0 0 0 3px ${w.rim}`,
                    }}
                  />
                  <span>
                    <b>{w.name}</b>
                    <small>{w.code} · {w.spokes} spokes</small>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="cfg-group">
            <div className="cfg-group__head">
              <span className="cfg-no">03</span>
              <h3>Brake calipers</h3>
              <strong>{caliper.name}</strong>
            </div>
            <div className="cfg-callipers" role="radiogroup" aria-label="Brake caliper colour">
              {CALIPERS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={caliperId === c.id}
                  aria-label={c.name}
                  title={c.name}
                  className={`cfg-caliper${caliperId === c.id ? " is-active" : ""}`}
                  onClick={() => setCaliperId(c.id)}
                  data-cursor="SELECT"
                >
                  <i style={{ background: c.hex }} />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="cfg-group">
            <div className="cfg-group__head">
              <span className="cfg-no">04</span>
              <h3>Interior material</h3>
              <strong>{interior.name}</strong>
            </div>
            <div className="cfg-options cfg-options--two" role="radiogroup" aria-label="Interior material">
              {INTERIORS.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  role="radio"
                  aria-checked={interiorId === it.id}
                  className={`cfg-option cfg-option--interior${interiorId === it.id ? " is-active" : ""}`}
                  onClick={() => setInteriorId(it.id)}
                  data-cursor="SELECT"
                >
                  <i style={{ background: it.hex }} aria-hidden="true" />
                  <span>
                    <b>{it.name}</b>
                    <small>{it.code}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="cfg-group">
            <div className="cfg-group__head">
              <span className="cfg-no">05</span>
              <h3>Exterior styling</h3>
              <strong>{styling.length ? `${styling.length} active` : "Standard"}</strong>
            </div>
            <div className="cfg-toggles">
              {STYLING.map((s) => {
                const on = has(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="switch"
                    aria-checked={on}
                    className={`cfg-toggle${on ? " is-on" : ""}`}
                    onClick={() => toggleStyling(s.id)}
                    data-cursor="SELECT"
                  >
                    <span className="cfg-toggle__text">
                      <b>{s.name}</b>
                      <small>{s.note}</small>
                    </span>
                    <span className="cfg-toggle__switch" aria-hidden="true">
                      <i />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="cfg-actions">
            <Magnetic strength={0.14}>
              <button type="button" className="btn btn--ghost cfg-btn" onClick={reset} data-cursor="RESET">
                Reset build
                <span className="btn__glyph" aria-hidden="true">
                  ↺
                </span>
              </button>
            </Magnetic>
            <Magnetic strength={0.14}>
              <button
                type="button"
                className={`btn btn--primary cfg-btn${copied === "ok" ? " is-done" : ""}`}
                onClick={copySpec}
                data-cursor="COPY"
              >
                {copied === "ok" ? "Spec copied" : copied === "fail" ? "Copy blocked" : "Copy build spec"}
                <span className="btn__glyph" aria-hidden="true">
                  {copied === "ok" ? "✓" : "⧉"}
                </span>
              </button>
            </Magnetic>
          </div>
          <p className="cfg-footnote">
            Studio rendering for visualisation. Paint, wheel and trim combinations are an independent concept study,
            not a Porsche ordering system.
          </p>
        </aside>
      </div>
    </section>
  );
}
