type AeroFallbackProps = {
  message?: string
  /** Hide the caption bar when the fallback is used as a loading placeholder. */
  loading?: boolean
}

/**
 * Static, clearly-labelled illustration used when WebGL cannot start.
 * It is an abstract form study, not a CFD plot or a technical diagram.
 */
export default function AeroFallback({ message, loading = false }: AeroFallbackProps) {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#0b0d0f]">
      <div aria-hidden className="pointer-events-none absolute inset-0 blueprint opacity-70" />
      <div className="flex items-start justify-between gap-3 p-5">
        <span className="kicker text-[8px] text-giallo">Aerodynamic form study</span>
        <span className="kicker hidden text-[8px] text-ivory/40 sm:block">Illustrative · not CFD data</span>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-2">
        <svg viewBox="0 0 640 380" className="h-full max-h-[360px] w-full" role="img" aria-label="Abstract illustration of airflow lines passing over an angular aerodynamic blade">
          <defs>
            <linearGradient id="aero-wedge" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2a2e33" />
              <stop offset="55%" stopColor="#17191c" />
              <stop offset="100%" stopColor="#0d0e10" />
            </linearGradient>
            <linearGradient id="aero-edge" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#e9bd28" />
              <stop offset="100%" stopColor="#f5e3a7" />
            </linearGradient>
            <linearGradient id="aero-flow" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="#efeee9" stopOpacity="0" />
              <stop offset="30%" stopColor="#efeee9" stopOpacity="0.55" />
              <stop offset="75%" stopColor="#e9bd28" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#e9bd28" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Reference grid */}
          {[80, 160, 240, 320, 400, 480, 560].map((x) => (
            <line key={`v${x}`} x1={x} y1="30" x2={x} y2="350" stroke="rgba(239,238,233,0.06)" strokeWidth="1" />
          ))}
          {[80, 160, 240, 320].map((y) => (
            <line key={`h${y}`} x1="30" y1={y} x2="610" y2={y} stroke="rgba(239,238,233,0.06)" strokeWidth="1" />
          ))}

          {/* Flow lines */}
          {[
            'M 612 128 C 520 120, 470 118, 410 142 S 270 226, 166 238 S 70 250, 26 262',
            'M 612 164 C 520 152, 478 146, 404 170 S 260 244, 160 256 S 76 272, 26 286',
            'M 612 204 C 522 190, 480 176, 400 196 S 262 260, 168 270 S 82 288, 26 304',
            'M 612 246 C 532 228, 482 206, 396 218 S 270 280, 182 288 S 92 304, 26 322',
            'M 612 86 C 530 86, 484 94, 430 118 S 336 172, 252 190 S 128 204, 64 216',
          ].map((d, i) => (
            <path key={d} d={d} fill="none" stroke="url(#aero-flow)" strokeWidth={i === 4 ? 1.1 : 1.4} strokeDasharray={i === 2 ? '3 7' : undefined} opacity={i === 4 ? 0.5 : 0.95} />
          ))}

          {/* Abstract angular blade */}
          <polygon points="150,262 404,196 488,212 452,232 362,246 206,292 128,284" fill="url(#aero-wedge)" stroke="rgba(239,238,233,0.25)" strokeWidth="1.2" />
          <polygon points="404,196 488,212 452,232 378,214" fill="url(#aero-edge)" opacity="0.92" />
          <polygon points="150,262 378,214 362,246 206,292" fill="rgba(239,238,233,0.04)" />
          <line x1="128" y1="284" x2="206" y2="292" stroke="#e9bd28" strokeWidth="2" strokeOpacity="0.7" />
          <line x1="488" y1="212" x2="504" y2="232" stroke="rgba(239,238,233,0.35)" strokeWidth="1" />
          <line x1="404" y1="196" x2="404" y2="168" stroke="rgba(239,238,233,0.28)" strokeWidth="1" strokeDasharray="2 4" />

          {/* Reference markers */}
          <g fill="#e9bd28">
            <circle cx="488" cy="212" r="2.6" />
            <circle cx="404" cy="168" r="2.2" />
          </g>
          <text x="500" y="204" fill="rgba(239,238,233,0.55)" fontFamily="JetBrains Mono Variable, monospace" fontSize="10" letterSpacing="1.4">
            +0.00
          </text>
          <text x="412" y="160" fill="rgba(233,189,40,0.85)" fontFamily="JetBrains Mono Variable, monospace" fontSize="10" letterSpacing="1.4">
            ΔY
          </text>
        </svg>
      </div>

      <div className="relative flex flex-col gap-1 px-5 pb-5">
        <span className="kicker text-[8.5px] leading-relaxed text-ivory/60">
          {loading ? 'Preparing interactive form study…' : message ?? 'Interactive WebGL study unavailable — showing a static illustration.'}
        </span>
        <span className="kicker text-[8px] text-ivory/35">Abstract form study. Not CFD data and not a Lamborghini technical diagram.</span>
      </div>
    </div>
  )
}
