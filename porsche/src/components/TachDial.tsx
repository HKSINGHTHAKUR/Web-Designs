import type { CSSProperties, ReactNode, RefObject } from "react";

const CX = 120;
const CY = 120;
const R = 94;
const SWEEP = 270;
const START = -135;

type TachDialProps = {
  rpm?: number; // 0–10 (thousands)
  className?: string;
  labels?: boolean;
  ticks?: boolean;
  needle?: boolean;
  redline?: boolean;
  children?: ReactNode;
  style?: CSSProperties;
  needleRef?: RefObject<SVGGElement | null>;
};

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

function polar(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180;
  return [round2(CX + radius * Math.sin(rad)), round2(CY - radius * Math.cos(rad))];
}

function arcPath(fromRpm: number, toRpm: number, radius: number) {
  const a0 = START + (fromRpm / 10) * SWEEP;
  const a1 = START + (toRpm / 10) * SWEEP;
  const [x0, y0] = polar(a0, radius);
  const [x1, y1] = polar(a1, radius);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

/** Instrument-cluster tachometer used in the navigation, cockpit and drive-mode panels. */
export function TachDial({
  rpm = 0,
  className = "",
  labels = true,
  ticks = true,
  needle = true,
  redline = true,
  children,
  style,
  needleRef,
}: TachDialProps) {
  const value = Math.max(0, Math.min(10, rpm));
  const angle = START + (value / 10) * SWEEP;
  const tickItems = [];
  if (ticks) {
    for (let i = 0; i <= 40; i++) {
      const major = i % 4 === 0;
      const t = i / 40;
      const a = START + t * SWEEP;
      const [x0, y0] = polar(a, major ? 89 : 90);
      const [x1, y1] = polar(a, major ? 79 : 85);
      tickItems.push(
        <line
          key={i}
          x1={x0}
          y1={y0}
          x2={x1}
          y2={y1}
          stroke={i >= 36 ? "#E21B2D" : major ? "#F4F4F2" : "#7D8286"}
          strokeWidth={major ? 2 : 1}
          opacity={major ? 0.95 : 0.62}
        />,
      );
    }
  }
  const labelItems = [];
  if (labels) {
    for (let n = 0; n <= 10; n++) {
      const a = START + (n / 10) * SWEEP;
      const [x, y] = polar(a, 66);
      labelItems.push(
        <text
          key={n}
          x={x}
          y={round2(y + 4)}
          textAnchor="middle"
          fontSize="12"
          fontFamily="var(--font-mono)"
          fill={n >= 9 ? "#E21B2D" : "#C9CBCB"}
          letterSpacing="0.02em"
        >
          {n}
        </text>,
      );
    }
  }

  return (
    <div className={`tach-dial ${className}`.trim()} style={style}>
      <svg viewBox="0 0 240 240" role="img" aria-label={`Tachometer reading ${Math.round(value * 1000)} rpm`}>
        <circle cx={CX} cy={CY} r={111} fill="none" stroke="rgba(244,244,242,0.12)" strokeWidth="1" />
        <circle cx={CX} cy={CY} r={72} fill="none" stroke="rgba(244,244,242,0.07)" strokeWidth="1" />
        <path d={arcPath(0, 10, R)} fill="none" stroke="rgba(244,244,242,0.12)" strokeWidth="2.5" strokeLinecap="butt" />
        <path
          d={arcPath(0, value, R)}
          fill="none"
          stroke={value >= 9 ? "#E21B2D" : "rgba(244,244,242,0.82)"}
          strokeWidth="2.5"
          strokeLinecap="butt"
        />
        {redline && (
          <path d={arcPath(9, 10, R)} fill="none" stroke="#E21B2D" strokeWidth="5" />
        )}
        {tickItems}
        {labelItems}
        {needle && (
          <g ref={needleRef} transform={`rotate(${angle} ${CX} ${CY})`}>
            <line x1={CX} y1={CY + 12} x2={CX} y2={CY - 74} stroke="#E21B2D" strokeWidth="2.2" />
            <circle cx={CX} cy={CY} r="11" fill="#0B0C0D" stroke="#F4F4F2" strokeWidth="1.2" />
            <circle cx={CX} cy={CY} r="3" fill="#E21B2D" />
          </g>
        )}
      </svg>
      {children}
    </div>
  );
}
