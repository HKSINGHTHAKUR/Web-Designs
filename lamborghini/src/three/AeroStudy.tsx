import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Line, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { useMediaQuery, useReducedMotion } from '../hooks/useMediaQuery'
import { cn } from '../utils/cn'

type FlapMode = 'low' | 'high'

/* Streamline paths above the blade, flowing front (+X) to rear (-X). */
const FLOW_CURVES: THREE.CatmullRomCurve3[] = [
  [-0.62, 0.52, 0.78],
  [-0.2, 0.7, 0.72],
  [0.24, 0.68, 0.7],
  [0.62, 0.5, 0.82],
].map(([z, y0, arc]) => {
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(3.3, y0, z),
    new THREE.Vector3(1.95, y0 + 0.12, z),
    new THREE.Vector3(0.8, y0 + arc * 0.55, z),
    new THREE.Vector3(-0.6, y0 + arc, z),
    new THREE.Vector3(-2.0, y0 + arc * 0.96, z),
    new THREE.Vector3(-3.3, y0 + arc * 0.5, z),
  ])
})

const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  curve: i % FLOW_CURVES.length,
  offset: i / 20,
  speed: 0.07 + (i % 3) * 0.012,
}))

function FlowLines() {
  const lines = useMemo(() => FLOW_CURVES.map((curve) => curve.getPoints(44)), [])
  return (
    <>
      {lines.map((points, i) => (
        <Line key={i} points={points} color={i === 2 ? '#efeee9' : '#e9bd28'} lineWidth={1} transparent opacity={i === 2 ? 0.28 : 0.36} />
      ))}
    </>
  )
}

function FlowParticles({ paused = false }: { paused?: boolean }) {
  const group = useRef<THREE.Group>(null)
  const point = useMemo(() => new THREE.Vector3(), [])

  useFrame(({ clock }) => {
    const group3d = group.current
    if (!group3d || paused) return
    const t = clock.getElapsedTime()
    group3d.children.forEach((child, i) => {
      const spec = PARTICLES[i]
      const u = (t * spec.speed + spec.offset) % 1
      FLOW_CURVES[spec.curve].getPointAt(u, point)
      child.position.copy(point)
      const scale = Math.sin(Math.PI * u)
      child.scale.setScalar(0.55 + scale * 0.65)
    })
  })

  return (
    <group ref={group}>
      {PARTICLES.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[i % 4 === 0 ? 0.04 : 0.026, 10, 10]} />
          <meshBasicMaterial color={i % 4 === 0 ? '#f7e5a6' : '#e9bd28'} transparent opacity={0.9} />
        </mesh>
      ))}
    </group>
  )
}

function AeroBlade({ mode }: { mode: FlapMode }) {
  const flap = useRef<THREE.Group>(null)

  const bladeGeo = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-2.25, -0.12)
    shape.lineTo(1.9, -0.06)
    shape.lineTo(2.35, 0.02)
    shape.lineTo(1.95, 0.14)
    shape.lineTo(0.45, 0.34)
    shape.lineTo(-0.9, 0.58)
    shape.lineTo(-2.3, 0.2)
    shape.closePath()
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.5,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 2,
      curveSegments: 1,
    })
    geo.translate(0, 0, -0.75)
    geo.computeVertexNormals()
    return geo
  }, [])

  useFrame((_, delta) => {
    if (!flap.current) return
    const target = mode === 'high' ? 0.42 : 0.05
    flap.current.rotation.z = THREE.MathUtils.damp(flap.current.rotation.z, target, 5.5, Math.min(delta, 0.05))
  })

  return (
    <group position={[0, 0.1, 0]}>
      {/* Main angular blade */}
      <mesh geometry={bladeGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#2c3137" metalness={0.78} roughness={0.3} />
      </mesh>

      {/* Leading-edge accent */}
      <mesh position={[1.92, 0.1, 0]} rotation={[0, 0, -0.18]} castShadow>
        <boxGeometry args={[0.52, 0.034, 1.58]} />
        <meshStandardMaterial color="#e9bd28" metalness={0.9} roughness={0.22} emissive="#3a2c05" emissiveIntensity={0.45} />
      </mesh>

      {/* Two carbon endplates */}
      {[-0.79, 0.79].map((z) => (
        <mesh key={z} position={[-0.7, 0.42, z]} castShadow>
          <boxGeometry args={[1.9, 0.42, 0.05]} />
          <meshStandardMaterial color="#0d0e10" metalness={0.55} roughness={0.42} />
        </mesh>
      ))}

      {/* Active rear flap */}
      <group ref={flap} position={[-2.0, 0.42, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.72, 0.05, 1.62]} />
          <meshStandardMaterial color="#15171a" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[-0.37, 0.004, 0]}>
          <boxGeometry args={[0.05, 0.056, 1.63]} />
          <meshStandardMaterial color="#e9bd28" metalness={0.9} roughness={0.25} emissive="#3a2c05" emissiveIntensity={0.4} />
        </mesh>
      </group>

      {/* Central support pylon connecting blade to the floor */}
      <mesh position={[0.35, -0.5, 0]} castShadow>
        <boxGeometry args={[0.2, 0.92, 0.28]} />
        <meshStandardMaterial color="#0c0d0f" metalness={0.6} roughness={0.5} />
      </mesh>
      <mesh position={[0.35, -0.94, 0]}>
        <boxGeometry args={[0.9, 0.05, 0.7]} />
        <meshStandardMaterial color="#0c0d0f" metalness={0.5} roughness={0.55} />
      </mesh>
    </group>
  )
}

function Scene({ mode, coarse, reduced }: { mode: FlapMode; coarse: boolean; reduced: boolean }) {
  const rig = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (coarse && !reduced && rig.current) rig.current.rotation.y += Math.min(delta, 0.05) * 0.16
  })

  return (
    <>
      <color attach="background" args={['#0c0e10']} />
      <fog attach="fog" args={['#0c0e10', 8.5, 16]} />

      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 6, 5]} intensity={3.2} color="#fff1cc" />
      <directionalLight position={[-3, 2.2, 6]} intensity={1.8} color="#c9d7e5" />
      <directionalLight position={[-5, 3, -2]} intensity={1.2} color="#f1f4f8" />
      <pointLight position={[-3.6, 1.4, -2.2]} intensity={34} distance={11} color="#e9bd28" />

      <group ref={rig}>
        <AeroBlade mode={mode} />
      </group>

      <FlowLines />
      <FlowParticles paused={reduced} />

      {/* Floor + contact shadow keep the study physically grounded */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.965, 0]} receiveShadow>
        <circleGeometry args={[4.2, 56]} />
        <meshStandardMaterial color="#0b0c0e" metalness={0.35} roughness={0.72} />
      </mesh>
      <ContactShadows position={[0, -0.955, 0]} opacity={0.72} scale={8} blur={2.3} far={3.2} frames={1} color="#000000" />

      <OrbitControls
        enabled={!coarse}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        target={[0, 0.15, 0]}
        minPolarAngle={0.68}
        maxPolarAngle={1.42}
        minAzimuthAngle={-1.2}
        maxAzimuthAngle={1.2}
      />
    </>
  )
}

/**
 * Lazy-loaded R3F form study. Mounted only when the aerodynamics panel is active
 * and on screen; unmounting releases the WebGL context.
 */
export default function AeroStudy() {
  const [mode, setMode] = useState<FlapMode>('low')
  const coarse = useMediaQuery('(pointer: coarse)')
  const reduced = useReducedMotion()

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0c0e10]">
      <Canvas
        camera={{ position: [4.5, 2.7, 5.7], fov: 30, near: 0.1, far: 40 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        style={{ position: 'absolute', inset: 0, touchAction: coarse ? 'pan-y' : 'none' }}
      >
        <Scene mode={mode} coarse={coarse} reduced={reduced} />
      </Canvas>

      {/* Soft edge vignette blends the canvas into the exhibition frame */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,transparent_46%,rgba(8,8,8,0.6)_100%)]" />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-5">
        <span className="kicker text-[8px] text-giallo">R3F form study · Aero blade</span>
        <span className="kicker hidden text-right text-[8px] leading-relaxed text-ivory/40 sm:block">
          Illustrative — not CFD data
          <br />
          {coarse ? 'Auto orbit' : 'Drag to orbit · scroll safe'}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-end justify-between gap-3 pb-6 pl-5 pr-14 sm:pr-20">
        <div className="flex flex-col gap-2">
          <span className="kicker text-[8px] text-ivory/45">Rear flap position</span>
          <div role="group" aria-label="Rear flap position" className="flex border border-ivory/20 bg-obsidian/75 backdrop-blur-sm">
            {(
              [
                ['low', 'Low drag'],
                ['high', 'High downforce'],
              ] as [FlapMode, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                aria-pressed={mode === id}
                className={cn(
                  'kicker min-h-10 px-3.5 py-2 text-[8.5px] transition-colors',
                  mode === id ? 'bg-giallo text-obsidian' : 'text-ivory/70 hover:bg-ivory/10 hover:text-ivory',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <p className="kicker max-w-[30ch] text-right text-[8px] leading-relaxed text-ivory/45">
          Abstract study — not a technical diagram.
        </p>
      </div>

      <div aria-live="polite" className="sr-only">
        Rear flap set to {mode === 'high' ? 'high downforce' : 'low drag'}.
      </div>
    </div>
  )
}
