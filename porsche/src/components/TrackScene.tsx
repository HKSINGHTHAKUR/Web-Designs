"use client";

import { useEffect, useRef, type RefObject } from "react";
import { engineAudio } from "@/lib/engineAudio";
import { MODE_PRESETS, type DriveMode } from "@/data/modes";

const CALIPER = "#e21b2d";

function WheelGraphic({ u, spokesRef }: { u: string; spokesRef: RefObject<SVGGElement | null> }) {
  const angles = Array.from({ length: 7 }, (_, i) => i * (360 / 7));
  const holes = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const r = i % 2 === 0 ? 0.47 : 0.55;
    return { x: Math.round(Math.cos(a) * r * 10000) / 10000, y: Math.round(Math.sin(a) * r * 10000) / 10000, key: i };
  });
  return (
    <svg viewBox="-1.04 -1.04 2.08 2.08" aria-hidden="true">
      <defs>
        <radialGradient id={`tire-${u}`} cx="50%" cy="50%" r="50%">
          <stop offset="0.68" stopColor="#0a0b0d" />
          <stop offset="0.88" stopColor="#111316" />
          <stop offset="0.965" stopColor="#07080a" />
          <stop offset="1" stopColor="#010102" />
        </radialGradient>
        <radialGradient id={`disc-${u}`} cx="42%" cy="38%" r="66%">
          <stop offset="0" stopColor="#777d82" />
          <stop offset="0.45" stopColor="#3a3e42" />
          <stop offset="1" stopColor="#181a1d" />
        </radialGradient>
        <linearGradient id={`spoke-${u}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c4c9cd" />
          <stop offset="0.42" stopColor="#565c61" />
          <stop offset="1" stopColor="#1d2024" />
        </linearGradient>
      </defs>

      <g ref={spokesRef} className="track__spokes">
        <circle r="1.02" fill="#040506" />
        <circle r="0.985" fill={`url(#tire-${u})`} stroke="#181a1d" strokeWidth="0.026" />
        <circle r="0.93" fill="none" stroke="#1b1e21" strokeWidth="0.03" />
        <rect x="-0.058" y="-0.996" width="0.116" height="0.05" fill="#d6d8d6" opacity="0.55" transform="rotate(26)" />
        <rect x="-0.04" y="-0.996" width="0.08" height="0.05" fill="#d6d8d6" opacity="0.4" transform="rotate(168)" />
        <circle cx="0" cy="-0.925" r="0.032" fill="#e21b2d" opacity="0.65" />
        <circle r="0.795" fill="none" stroke="#34383c" strokeWidth="0.034" />
        <circle r="0.755" fill="#0a0c0e" stroke="#4d5257" strokeWidth="0.024" />
        <circle r="0.625" fill={`url(#disc-${u})`} stroke="#2e3235" strokeWidth="0.02" />
        {holes.map((h) => (
          <circle key={h.key} cx={h.x} cy={h.y} r="0.015" fill="#060708" opacity="0.88" />
        ))}
        {angles.map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M -0.07 -0.17 L -0.125 -0.745 L -0.03 -0.785 L 0.062 -0.745 L 0.07 -0.17 Z" fill={`url(#spoke-${u})`} stroke="#0b0d0f" strokeWidth="0.012" />
            <path d="M -0.012 -0.2 L -0.066 -0.745 L -0.036 -0.765 L 0.006 -0.2 Z" fill="#eef1f3" opacity="0.26" />
          </g>
        ))}
        <circle r="0.19" fill="#0b0c0e" stroke="#8d9397" strokeWidth="0.03" />
        <circle r="0.1" fill="#131517" stroke="#3f4448" strokeWidth="0.02" />
        <path d="M -0.045 -0.05 H 0.045 V 0.026 Q 0 0.078 -0.045 0.026 Z" fill="#b81a27" />
      </g>

      {/* Brake caliper stays fixed while the disc and wheel rotate. */}
      <g className="track__caliper">
        <path
          d="M 0.4 -0.4 Q 0.74 -0.36 0.75 -0.02 L 0.75 0.3 Q 0.7 0.46 0.48 0.42 L 0.4 0.3 Z"
          fill={CALIPER}
          stroke="#08090a"
          strokeOpacity="0.55"
          strokeWidth="0.02"
        />
        <path d="M 0.48 -0.33 Q 0.66 -0.3 0.68 -0.02" fill="none" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="0.03" />
        <circle cx="0.58" cy="-0.2" r="0.036" fill="#090a0b" opacity="0.75" />
        <circle cx="0.59" cy="0.16" r="0.036" fill="#090a0b" opacity="0.75" />
      </g>
    </svg>
  );
}

function StandsSvg() {
  const lamps = [96, 472, 836, 1128];
  return (
    <svg className="track__stands-svg" viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="standFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c1219" />
          <stop offset="1" stopColor="#05070a" />
        </linearGradient>
      </defs>
      {/* grandstand roofs */}
      <path d="M0 260V142L52 136V106L94 88L138 106V128L238 112V150L380 136V98L520 82V64L700 54V70L860 86V128L1010 112V144L1138 128V160L1200 152V260Z" fill="url(#standFade)" />
      {/* seating tiers */}
      {[172, 190, 208, 226, 242].map((y, i) => (
        <path key={y} d={`M0 ${y}H1200`} stroke="#1a222c" strokeWidth={i < 2 ? 3 : 2} opacity="0.9" />
      ))}
      {Array.from({ length: 34 }, (_, i) => (
        <rect key={i} x={i * 36 + 6} y={186 + (i % 3) * 16} width="13" height="7" fill={i % 5 === 0 ? "#29323d" : "#151c24"} opacity="0.85" />
      ))}
      {/* pit wall */}
      <rect x="0" y="246" width="1200" height="14" fill="#080b0f" />
      <rect x="0" y="245" width="1200" height="2" fill="#3a4149" opacity="0.5" />
      {/* light towers */}
      {lamps.map((x) => (
        <g key={x}>
          <rect x={x - 3} y="18" width="6" height="180" fill="#151a20" />
          <rect x={x - 28} y="12" width="56" height="16" fill="#0b0f14" stroke="#333c46" strokeWidth="1" />
          <g fill="#f1f5fa">
            <rect x={x - 24} y="15" width="10" height="9" />
            <rect x={x - 11} y="15" width="10" height="9" />
            <rect x={x + 2} y="15" width="10" height="9" />
            <rect x={x + 15} y="15" width="9" height="9" opacity="0.75" />
          </g>
          <circle cx={x} cy="20" r="34" fill="#dbe9f7" opacity="0.14" />
          <path d={`M ${x - 26} 26 L ${x - 170} 230 L ${x - 40} 230 Z`} fill="#cfe0f2" opacity="0.055" />
        </g>
      ))}
    </svg>
  );
}

export default function TrackScene({
  mode,
  active,
  reduced,
  soundOn,
}: {
  mode: DriveMode;
  active: boolean;
  reduced: boolean;
  soundOn: boolean;
}) {
  const preset = MODE_PRESETS[mode];
  const worldRef = useRef<HTMLDivElement>(null);
  const carRef = useRef<HTMLDivElement>(null);
  const rearWrapRef = useRef<HTMLDivElement>(null);
  const frontWrapRef = useRef<HTMLDivElement>(null);
  const rearSpokesRef = useRef<SVGGElement | null>(null);
  const frontSpokesRef = useRef<SVGGElement | null>(null);
  const speedRef = useRef<HTMLSpanElement>(null);
  const rpmRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const lapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const world = worldRef.current;
    const car = carRef.current;
    const rearWrap = rearWrapRef.current;
    const frontWrap = frontWrapRef.current;
    const rearSpokes = rearSpokesRef.current;
    const frontSpokes = frontSpokesRef.current;
    if (!world || !car || !rearWrap || !frontWrap || !rearSpokes || !frontSpokes) return;

    if (reduced) {
      rearSpokes.setAttribute("transform", "rotate(-18 0 0)");
      frontSpokes.setAttribute("transform", "rotate(24 0 0)");
      world.style.setProperty("--road", "-120px");
      world.style.setProperty("--barrier", "-60px");
      world.style.setProperty("--kerb", "-54px");
      world.style.setProperty("--stands", "0px");
      return;
    }
    if (!active) return;

    const p = MODE_PRESETS[mode];
    let raf = 0;
    let last = performance.now();
    let t = 0;
    let angle = 0;
    let road = 0;
    let barrier = 0;
    let kerbAccum = 0;
    let stands = 0;
    let speed = p.trackSpeed;
    const baseRpm = p.rpm;
    const wheelBase = 3.2 + (p.trackSpeed / 286) * 10.4;

    engineAudio.setTrack(soundOn);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      speed += (p.trackSpeed - speed) * Math.min(1, dt * 1.6);
      const norm = speed / 286;

      // Rotation is tied to road speed; front wheel is smaller, so it turns slightly faster.
      angle += wheelBase * dt;
      road += speed * 5.4 * dt;
      barrier += speed * 2.7 * dt;
      kerbAccum += speed * 3.4 * dt;
      stands += speed * 0.34 * dt;

      const amp = 0.9 + norm * 2.7;
      const bumpRear = Math.sin(t * 12.7) * amp + Math.sin(t * 7.1 + 1.3) * amp * 0.45;
      const bumpFront = Math.sin(t * 11.9 + 0.8) * amp + Math.sin(t * 6.4 + 2.1) * amp * 0.45;
      const bodyBounce = (bumpRear + bumpFront) * 0.2;
      const pitch = Math.sin(t * 4.2) * 0.15 * norm + (bumpFront - bumpRear) * 0.028;
      const camX = Math.sin(t * 0.65) * 3.8 + Math.sin(t * 1.9) * 1.3;
      const camY = Math.sin(t * 0.86 + 1) * 2.2;

      car.style.transform = `translate3d(0, ${bodyBounce.toFixed(2)}px, 0) rotate(${pitch.toFixed(3)}deg)`;
      rearWrap.style.transform = `translate3d(0, ${(bumpRear * 0.85).toFixed(2)}px, 0)`;
      frontWrap.style.transform = `translate3d(0, ${(bumpFront * 0.85).toFixed(2)}px, 0)`;
      const rearDeg = (angle * 180) / Math.PI;
      const frontDeg = (angle * 1.0296 * 180) / Math.PI;
      rearSpokes.setAttribute("transform", `rotate(${rearDeg.toFixed(2)} 0 0)`);
      frontSpokes.setAttribute("transform", `rotate(${frontDeg.toFixed(2)} 0 0)`);

      world.style.setProperty("--road", `${(-(road % 420)).toFixed(1)}px`);
      world.style.setProperty("--barrier", `${(-(barrier % 480)).toFixed(1)}px`);
      world.style.setProperty("--kerb", `${(-(kerbAccum % 80)).toFixed(1)}px`);
      world.style.setProperty("--stands", `${(-(stands % Math.max(1, window.innerWidth))).toFixed(1)}px`);
      world.style.setProperty("--cam-x", `${camX.toFixed(2)}px`);
      world.style.setProperty("--cam-y", `${camY.toFixed(2)}px`);

      const liveSpeed = Math.round(speed + Math.sin(t * 1.3) * 1.1);
      const liveRpm = Math.round(baseRpm * (0.965 + 0.035 * Math.sin(t * 2.1)) + Math.sin(t * 4.3) * 90);
      if (speedRef.current) speedRef.current.textContent = String(liveSpeed);
      if (rpmRef.current) rpmRef.current.textContent = liveRpm.toLocaleString("en-US");
      if (barRef.current) barRef.current.style.transform = `scaleX(${Math.min(1, liveRpm / 9000).toFixed(3)})`;
      if (lapRef.current) {
        const lap = (mode === "track" ? 482 : mode === "sport" ? 496 : 520) + t;
        lapRef.current.textContent = `${Math.floor(lap / 60)}:${(lap % 60).toFixed(2).padStart(5, "0")}`;
      }
      engineAudio.setRpm(liveRpm, p.throttle);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      engineAudio.setTrack(false);
    };
  }, [mode, active, reduced, soundOn]);

  return (
    <>
    <div className="track__world" ref={worldRef} aria-hidden="true">
      <div className="track__sky" />
      <div className="track__stars" />
      <div className="track__horizon" />

      <div className="track__stands">
        <StandsSvg />
        <StandsSvg />
      </div>
      <div className="track__beam track__beam--a" />
      <div className="track__beam track__beam--b" />

      <div className="track__barrier" />
      <div className="track__kerb" />

      <div className="track__road">
        <span className="track__lane" />
        <span className="track__lane track__lane--fine" />
        <span className="track__glint" />
      </div>

      <div className="track__speedlines" />

      <div className="track__car-wrap" ref={carRef}>
        <img className="track__ghost" src="/images/cutouts/gt3-body.webp" alt="" draggable={false} />
        <img
          className="track__body"
          src="/images/cutouts/gt3-body.webp"
          alt=""
          draggable={false}
        />
        <span className="track__sheen" />
        <span className="track__headlight-glow" />
        <span className="track__tailglow" />

        <div className="track__wheel track__wheel--rear" ref={rearWrapRef}>
          <WheelGraphic u="r" spokesRef={rearSpokesRef} />
        </div>
        <div className="track__wheel track__wheel--front" ref={frontWrapRef}>
          <WheelGraphic u="f" spokesRef={frontSpokesRef} />
        </div>
        <span className="track__contact" />
      </div>

      <span className="track__vignette" />
    </div>

    <div className="track__hud">
      <div className="track__hud-top">
        <span>
          <i /> Live telemetry
        </span>
        <span>{preset.label} mode</span>
      </div>
      <div className="track__hud-main">
        <div className="track__speed">
          <strong>
            <span ref={speedRef}>{preset.trackSpeed}</span>
          </strong>
          <small>km/h</small>
        </div>
        <div className="track__gear">
          <span>Gear</span>
          <strong>{preset.gear}</strong>
        </div>
      </div>
      <div className="track__hud-rpm">
        <span>
          Engine{' '}
          <b>
            <span ref={rpmRef}>{preset.rpm.toLocaleString("en-US")}</span> rpm
          </b>
        </span>
        <i className="track__rpm-bar">
          <b ref={barRef} style={{ transform: `scaleX(${(preset.rpm / 9000).toFixed(3)})` }} />
        </i>
      </div>
      <div className="track__hud-lap">
        <span>Lap clock</span>
        <span ref={lapRef}>{mode === "track" ? "8:02.00" : mode === "sport" ? "8:16.00" : "8:40.00"}</span>
      </div>
    </div>
    </>
  );
}
