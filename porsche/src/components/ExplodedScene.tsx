"use client";

import { Suspense, useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { smoothstep } from "@/lib/hooks";

const STEEL = "#8b9298";
const STEEL_LIGHT = "#c8ccce";
const DARK = "#1a1c1f";
const DARKER = "#0e0f11";
const RED = "#e21b2d";
const CARBON = "#111316";

type V3 = [number, number, number];

function explodeAmount(p: number) {
  if (p <= 0.54) return smoothstep(0.035, 0.54, p);
  return 1 - smoothstep(0.62, 0.985, p);
}

function lerpNum(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/* ------------------------------- primitives ------------------------------- */

type StrutProps = {
  a: V3;
  b: V3;
  r?: number;
  color?: string;
  metalness?: number;
  roughness?: number;
  radial?: number;
  emissive?: string;
};

function Strut({ a, b, r = 0.035, color = STEEL, metalness = 0.9, roughness = 0.3, radial = 12, emissive }: StrutProps) {
  const ax = a[0];
  const ay = a[1];
  const az = a[2];
  const bx = b[0];
  const by = b[1];
  const bz = b[2];
  const { position, quaternion, length } = useMemo(() => {
    const va = new THREE.Vector3(ax, ay, az);
    const vb = new THREE.Vector3(bx, by, bz);
    const dir = vb.clone().sub(va);
    const len = Math.max(0.001, dir.length());
    const mid = va.clone().add(vb).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return { position: mid, quaternion: q, length: len };
  }, [ax, ay, az, bx, by, bz]);

  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[r, r * 0.94, length, radial]} />
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
        emissive={emissive || "#000000"}
        emissiveIntensity={emissive ? 0.35 : 0}
      />
    </mesh>
  );
}

function Helix({
  position,
  rotation = [0, 0, 0.24],
  height = 0.72,
  radius = 0.106,
  turns = 5.5,
  color = RED,
}: {
  position: V3;
  rotation?: V3;
  height?: number;
  radius?: number;
  turns?: number;
  color?: string;
}) {
  const geometry = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const count = Math.round(turns * 22);
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const a = t * turns * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(a) * radius, (t - 0.5) * height, Math.sin(a) * radius));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    return new THREE.TubeGeometry(curve, count * 2, 0.018, 7, false);
  }, [height, radius, turns]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh position={position} rotation={rotation} geometry={geometry}>
      <meshStandardMaterial color={color} metalness={0.65} roughness={0.28} />
    </mesh>
  );
}

/* ---------------------------------- parts --------------------------------- */

function Engine() {
  const cylinders: { x: number; z: number; bank: number; i: number }[] = [];
  for (let bank = -1; bank <= 1; bank += 2) {
    for (let i = 0; i < 3; i++) {
      cylinders.push({ x: -0.38 + i * 0.38, z: bank * 0.5, bank, i });
    }
  }
  return (
    <group>
      {/* crankcase */}
      <RoundedBox args={[1.38, 0.42, 0.64]} radius={0.08} smoothness={3}>
        <meshStandardMaterial color="#4a4f54" metalness={0.92} roughness={0.32} />
      </RoundedBox>
      <RoundedBox args={[1.46, 0.08, 0.72]} radius={0.03} smoothness={2} position={[0, -0.2, 0]}>
        <meshStandardMaterial color={DARKER} metalness={0.6} roughness={0.45} />
      </RoundedBox>

      {/* flat-six cylinder banks, two sides */}
      {cylinders.map((c) => (
        <group key={`${c.bank}-${c.i}`} position={[c.x, 0.05, c.z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.17, 0.185, 0.46, 24]} />
            <meshStandardMaterial color="#7d848a" metalness={0.93} roughness={0.28} />
          </mesh>
          {/* cylinder head cap and concentric combustion-chamber ring */}
          <mesh position={[0, 0, c.bank * 0.236]}>
            <circleGeometry args={[0.158, 24]} />
            <meshStandardMaterial color="#2b2f33" metalness={0.86} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, c.bank * 0.24]}>
            <ringGeometry args={[0.07, 0.1, 24]} />
            <meshStandardMaterial color="#a7adb2" metalness={0.95} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, c.bank * 0.242]}>
            <circleGeometry args={[0.028, 14]} />
            <meshStandardMaterial color={STEEL_LIGHT} metalness={0.96} roughness={0.18} />
          </mesh>
        </group>
      ))}

      {/* red cam covers */}
      {[-1, 1].map((bank) => (
        <group key={bank} position={[0, 0.2, bank * 0.74]}>
          <RoundedBox args={[1.24, 0.15, 0.26]} radius={0.055} smoothness={3}>
            <meshStandardMaterial color={RED} metalness={0.55} roughness={0.3} />
          </RoundedBox>
          <RoundedBox args={[1.08, 0.022, 0.085]} radius={0.02} smoothness={2} position={[0, 0.09, 0]}>
            <meshStandardMaterial color="#ff5c69" metalness={0.4} roughness={0.35} emissive={RED} emissiveIntensity={0.12} />
          </RoundedBox>
          {[-0.42, -0.14, 0.14, 0.42].map((x) => (
            <mesh key={x} position={[x, 0.085, 0]}>
              <cylinderGeometry args={[0.028, 0.028, 0.04, 10]} />
              <meshStandardMaterial color={DARKER} metalness={0.8} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}

      {/* intake plenum and six runners */}
      <RoundedBox args={[1.05, 0.24, 0.34]} radius={0.09} smoothness={3} position={[0, 0.47, 0]}>
        <meshStandardMaterial color="#a8adb1" metalness={0.95} roughness={0.2} />
      </RoundedBox>
      <RoundedBox args={[0.24, 0.14, 0.5]} radius={0.04} smoothness={2} position={[0.02, 0.52, 0]}>
        <meshStandardMaterial color={DARK} metalness={0.8} roughness={0.3} />
      </RoundedBox>
      {[-0.42, -0.14, 0.14, 0.42].map((x) =>
        [-1, 1].map((bank) => (
          <Strut
            key={`${x}-${bank}`}
            a={[x, 0.42, bank * 0.15]}
            b={[x, 0.24, bank * 0.55]}
            r={0.036}
            color="#b7bbbe"
            metalness={0.9}
            roughness={0.22}
          />
        )),
      )}

      {/* exhaust headers */}
      {[-1, 1].map((bank) =>
        [-0.38, 0, 0.38].map((x, i) => (
          <group key={`${bank}-${i}`}>
            <Strut a={[x, 0.08, bank * 0.82]} b={[x, -0.12, bank * 0.95]} r={0.034} color="#66584f" metalness={0.85} roughness={0.36} />
            <Strut a={[x, -0.12, bank * 0.95]} b={[x + 0.24, -0.34, bank * 0.82]} r={0.034} color="#66584f" metalness={0.85} roughness={0.36} />
          </group>
        )),
      )}

      {/* pulley and front accessory drive */}
      <mesh position={[-0.74, -0.06, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.15, 0.15, 0.09, 24]} />
        <meshStandardMaterial color={DARK} metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[-0.795, -0.06, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.1, 18]} />
        <meshStandardMaterial color={STEEL_LIGHT} metalness={0.95} roughness={0.2} />
      </mesh>
      <mesh position={[-0.7, 0.18, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.08, 18]} />
        <meshStandardMaterial color={STEEL} metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

function Transmission() {
  return (
    <group>
      {/* bell housing */}
      <mesh position={[-0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.5, 0.58, 0.56, 28]} />
        <meshStandardMaterial color="#60666b" metalness={0.92} roughness={0.3} />
      </mesh>
      <mesh position={[-0.7, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.6, 0.6, 0.045, 28]} />
        <meshStandardMaterial color={DARK} metalness={0.85} roughness={0.36} />
      </mesh>

      {/* PDK casing */}
      <RoundedBox args={[1.2, 0.56, 0.62]} radius={0.12} smoothness={3} position={[0.48, 0, 0]}>
        <meshStandardMaterial color="#8a9197" metalness={0.94} roughness={0.24} />
      </RoundedBox>
      {[0.1, 0.32, 0.54, 0.76, 0.98].map((x) => (
        <RoundedBox key={x} args={[0.045, 0.64, 0.7]} radius={0.018} smoothness={2} position={[x, 0, 0]}>
          <meshStandardMaterial color="#454a4f" metalness={0.9} roughness={0.3} />
        </RoundedBox>
      ))}

      {/* mechatronics cover */}
      <RoundedBox args={[0.52, 0.17, 0.38]} radius={0.04} smoothness={2} position={[0.42, 0.35, 0.12]}>
        <meshStandardMaterial color={DARK} metalness={0.72} roughness={0.34} />
      </RoundedBox>
      <RoundedBox args={[0.2, 0.045, 0.2]} radius={0.015} smoothness={2} position={[0.42, 0.45, 0.12]}>
        <meshStandardMaterial color={RED} metalness={0.6} roughness={0.3} />
      </RoundedBox>

      {/* exposed gear set at the tail */}
      {[0.1, 0.24, 0.38].map((x, i) => (
        <mesh key={x} position={[x, 0.12, -0.46]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.24 - i * 0.035, 0.05, 10, 28]} />
          <meshStandardMaterial color={i === 1 ? "#d4a24a" : STEEL_LIGHT} metalness={0.95} roughness={0.2} />
        </mesh>
      ))}
      <Strut a={[0.45, -0.33, 0.22]} b={[1.15, -0.33, 0.22]} r={0.085} color="#adb2b6" metalness={0.95} roughness={0.2} radial={18} />
      <Strut a={[0.45, -0.33, -0.2]} b={[1.15, -0.33, -0.2]} r={0.085} color="#8e9499" metalness={0.95} roughness={0.22} radial={18} />
      <mesh position={[1.17, -0.33, 0.22]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.16, 0.16, 0.08, 22]} />
        <meshStandardMaterial color={DARK} metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[1.17, -0.33, -0.2]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.16, 0.16, 0.08, 22]} />
        <meshStandardMaterial color={DARK} metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}

function Suspension() {
  return (
    <group>
      {/* upright */}
      <RoundedBox args={[0.2, 0.62, 0.22]} radius={0.05} smoothness={3} position={[0.2, 0.02, 0]}>
        <meshStandardMaterial color={STEEL} metalness={0.94} roughness={0.24} />
      </RoundedBox>
      <mesh position={[0.2, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.3, 20]} />
        <meshStandardMaterial color={DARK} metalness={0.85} roughness={0.3} />
      </mesh>

      {/* teardrop aero wishbones, upper and lower */}
      <Strut a={[0.16, 0.3, 0.02]} b={[-0.58, 0.36, 0.28]} r={0.056} color="#b4b8bb" />
      <Strut a={[0.16, 0.3, -0.02]} b={[-0.58, 0.36, -0.28]} r={0.056} color="#8f959a" />
      <Strut a={[0.16, -0.28, 0.02]} b={[-0.64, -0.32, 0.34]} r={0.064} color="#b4b8bb" />
      <Strut a={[0.16, -0.28, -0.02]} b={[-0.64, -0.32, -0.34]} r={0.064} color="#8f959a" />
      {/* inboard mounting blocks */}
      <RoundedBox args={[0.16, 0.26, 0.72]} radius={0.04} smoothness={2} position={[-0.62, 0.34, 0]}>
        <meshStandardMaterial color={DARK} metalness={0.8} roughness={0.32} />
      </RoundedBox>
      <RoundedBox args={[0.16, 0.28, 0.82]} radius={0.04} smoothness={2} position={[-0.67, -0.31, 0]}>
        <meshStandardMaterial color={DARK} metalness={0.8} roughness={0.32} />
      </RoundedBox>

      {/* coilover */}
      <group position={[-0.2, 0.5, 0]} rotation={[0, 0, -0.16]}>
        <mesh>
          <cylinderGeometry args={[0.045, 0.045, 0.95, 16]} />
          <meshStandardMaterial color={STEEL_LIGHT} metalness={0.96} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.54, 18]} />
          <meshStandardMaterial color={DARK} metalness={0.82} roughness={0.3} />
        </mesh>
        <Helix position={[0, -0.05, 0]} rotation={[0, 0, 0]} height={0.58} radius={0.108} turns={6} />
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.15, 0.13, 0.09, 22]} />
          <meshStandardMaterial color={DARK} metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.49, 0]}>
          <cylinderGeometry args={[0.085, 0.07, 0.07, 18]} />
          <meshStandardMaterial color={DARK} metalness={0.85} roughness={0.3} />
        </mesh>
      </group>

      {/* track rod + ARB link */}
      <Strut a={[0.25, 0.02, 0.12]} b={[-0.5, 0.08, 0.55]} r={0.028} color="#c5c8ca" />
      <Strut a={[-0.36, 0.3, -0.35]} b={[-0.24, -0.22, -0.5]} r={0.022} color={RED} metalness={0.6} roughness={0.3} />
      <mesh position={[0.27, 0.02, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.1, 16]} />
        <meshStandardMaterial color={DARK} metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}

function Brakes() {
  const holes: [number, number][] = [];
  for (let ring = 0; ring < 2; ring++) {
    const radius = 0.35 + ring * 0.055;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + ring * 0.22;
      holes.push([Math.cos(a) * radius, Math.sin(a) * radius]);
    }
  }
  return (
    <group>
      {/* carbon-ceramic rotor */}
      <mesh>
        <torusGeometry args={[0.345, 0.125, 14, 64]} />
        <meshStandardMaterial color="#404448" metalness={0.86} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0, 0.035]}>
        <torusGeometry args={[0.345, 0.08, 10, 64]} />
        <meshStandardMaterial color="#1b1d20" metalness={0.75} roughness={0.46} />
      </mesh>
      {holes.map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.11]}>
          <circleGeometry args={[0.017, 10]} />
          <meshBasicMaterial color="#08090a" />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.225, 0.225, 0.13, 36]} />
        <meshStandardMaterial color="#24272a" metalness={0.82} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0, 0.09]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.09, 28]} />
        <meshStandardMaterial color={STEEL} metalness={0.93} roughness={0.25} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.145]}>
            <cylinderGeometry args={[0.024, 0.024, 0.025, 6]} />
            <meshStandardMaterial color={DARKER} metalness={0.8} roughness={0.3} />
          </mesh>
        );
      })}

      {/* six-piston monobloc caliper, straddling the upper-left of the rotor */}
      <group rotation={[0, 0, 0.82]}>
        <mesh>
          <torusGeometry args={[0.365, 0.085, 10, 22, Math.PI * 0.44]} />
          <meshStandardMaterial color={RED} metalness={0.55} roughness={0.28} emissive={RED} emissiveIntensity={0.1} />
        </mesh>
        <mesh position={[0, 0, 0.105]}>
          <torusGeometry args={[0.365, 0.065, 8, 22, Math.PI * 0.44]} />
          <meshStandardMaterial color="#f13a4a" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, -0.105]}>
          <torusGeometry args={[0.365, 0.065, 8, 22, Math.PI * 0.44]} />
          <meshStandardMaterial color="#9e1421" metalness={0.55} roughness={0.32} />
        </mesh>
      </group>
      {[-0.17, -0.06, 0.05].map((z, i) => (
        <mesh key={z} position={[-0.135, 0.33, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.12, 12]} />
          <meshStandardMaterial color={STEEL_LIGHT} metalness={0.95} roughness={0.2} />
        </mesh>
      ))}

      {/* brake line */}
      <Strut a={[-0.36, 0.27, 0.16]} b={[-0.58, 0.05, 0.16]} r={0.018} color={RED} metalness={0.4} roughness={0.4} />
      <Strut a={[-0.58, 0.05, 0.16]} b={[-0.54, -0.24, 0.16]} r={0.018} color={RED} metalness={0.4} roughness={0.4} />
    </group>
  );
}

function RearWing() {
  return (
    <group>
      {/* main plane and DRS flap */}
      <RoundedBox args={[1.86, 0.065, 0.48]} radius={0.03} smoothness={3} rotation={[-0.06, 0, -0.1]} position={[0, 0, 0]}>
        <meshPhysicalMaterial color={CARBON} metalness={0.55} roughness={0.28} clearcoat={1} clearcoatRoughness={0.18} />
      </RoundedBox>
      <RoundedBox args={[1.76, 0.05, 0.23]} radius={0.024} smoothness={3} rotation={[-0.08, 0, -0.22]} position={[0, 0.15, -0.1]}>
        <meshPhysicalMaterial color="#191c20" metalness={0.5} roughness={0.26} clearcoat={1} clearcoatRoughness={0.16} />
      </RoundedBox>
      {/* endplates */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.94, 0.05, 0]}>
          <RoundedBox args={[0.055, 0.46, 0.62]} radius={0.02} smoothness={2}>
            <meshPhysicalMaterial color={CARBON} metalness={0.5} roughness={0.3} clearcoat={0.9} clearcoatRoughness={0.22} />
          </RoundedBox>
          <mesh position={[s * 0.03, 0.02, 0.15]}>
            <boxGeometry args={[0.012, 0.34, 0.05]} />
            <meshStandardMaterial color={RED} metalness={0.5} roughness={0.3} emissive={RED} emissiveIntensity={0.14} />
          </mesh>
        </group>
      ))}
      {/* swan-neck uprights */}
      {[-0.38, 0.38].map((x) => (
        <group key={x}>
          <RoundedBox args={[0.07, 0.46, 0.1]} radius={0.025} smoothness={2} position={[x, -0.17, 0.03]} rotation={[0.2, 0, 0]}>
            <meshStandardMaterial color="#303438" metalness={0.9} roughness={0.26} />
          </RoundedBox>
          <mesh position={[x, 0.09, 0.1]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.055, 0.12, 16]} />
            <meshStandardMaterial color={STEEL} metalness={0.92} roughness={0.22} />
          </mesh>
        </group>
      ))}
      {/* DRS actuator */}
      <Strut a={[0.02, 0.05, 0.03]} b={[0.02, 0.16, -0.08]} r={0.03} color={RED} metalness={0.6} roughness={0.3} />
    </group>
  );
}

function Splitter() {
  return (
    <group rotation={[0.04, 0, 0]}>
      <RoundedBox args={[1.92, 0.05, 0.62]} radius={0.022} smoothness={2}>
        <meshPhysicalMaterial color={CARBON} metalness={0.5} roughness={0.3} clearcoat={0.9} clearcoatRoughness={0.2} />
      </RoundedBox>
      <mesh position={[0, 0.032, -0.27]}>
        <boxGeometry args={[1.78, 0.012, 0.045]} />
        <meshStandardMaterial color={RED} metalness={0.45} roughness={0.32} emissive={RED} emissiveIntensity={0.12} />
      </mesh>
      {[-0.92, 0.92].map((x) => (
        <group key={x} position={[x, 0.11, -0.02]}>
          <RoundedBox args={[0.05, 0.2, 0.58]} radius={0.02} smoothness={2}>
            <meshPhysicalMaterial color="#17191c" metalness={0.5} roughness={0.3} clearcoat={0.9} clearcoatRoughness={0.22} />
          </RoundedBox>
          <mesh position={[-Math.sign(x) * 0.12, -0.01, 0.12]} rotation={[0, Math.sign(x) * 0.25, 0]}>
            <boxGeometry args={[0.24, 0.028, 0.36]} />
            <meshStandardMaterial color={CARBON} metalness={0.5} roughness={0.32} />
          </mesh>
        </group>
      ))}
      {/* splitter support stays */}
      {[-0.56, 0.56].map((x) => (
        <Strut key={x} a={[x, 0.03, -0.16]} b={[x * 0.86, 0.26, -0.34]} r={0.024} color={DARK} metalness={0.8} roughness={0.3} />
      ))}
    </group>
  );
}

/* ----------------------------- part controller ---------------------------- */

type PartProps = {
  assembled: V3;
  explode: V3;
  progressRef: RefObject<number>;
  active?: boolean;
  children: ReactNode;
};

function Part({ assembled, explode, progressRef, active = false, children }: PartProps) {
  const ref = useRef<THREE.Group>(null);
  const scaleRef = useRef(1);

  useFrame((_, delta) => {
    const g = ref.current;
    if (!g) return;
    const d = Math.min(delta, 0.05);
    const e = explodeAmount(progressRef.current ?? 0);
    const k = 1 - Math.pow(0.001, d);
    g.position.x = lerpNum(g.position.x, assembled[0] + explode[0] * e, k);
    g.position.y = lerpNum(g.position.y, assembled[1] + explode[1] * e, k);
    g.position.z = lerpNum(g.position.z, assembled[2] + explode[2] * e, k);
    const targetScale = active ? 1.045 : 1;
    scaleRef.current = lerpNum(scaleRef.current, targetScale, k);
    g.scale.setScalar(scaleRef.current);
  });

  return (
    <group ref={ref} position={assembled}>
      {children}
    </group>
  );
}

/* -------------------------------- assembly -------------------------------- */

type AssemblyProps = {
  progressRef: RefObject<number>;
  activePart: number;
  reduced: boolean;
};

function Assembly({ progressRef, activePart, reduced }: AssemblyProps) {
  const root = useRef<THREE.Group>(null);
  const { size, camera } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const mobile = size.width < 880;

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const d = Math.min(delta, 0.05);
    const cam = camera as THREE.PerspectiveCamera;
    const k = 1 - Math.pow(0.01, d);
    if (root.current) {
      const baseRotY = mobile ? -0.1 : -0.3;
      const targetY = baseRotY + pointer.current.x * (mobile ? 0.1 : 0.22) + (reduced ? 0 : Math.sin(t * 0.22) * 0.05);
      const targetX = 0.04 - pointer.current.y * 0.06;
      root.current.rotation.y = lerpNum(root.current.rotation.y, targetY, k);
      root.current.rotation.x = lerpNum(root.current.rotation.x, targetX, k);
    }
    cam.position.x = lerpNum(cam.position.x, pointer.current.x * (mobile ? 0.2 : 0.5), k * 0.7);
    cam.position.y = lerpNum(cam.position.y, mobile ? 1.25 : 1.35 - pointer.current.y * 0.25, k * 0.7);
    cam.position.z = mobile ? 10.7 : 9.2;
    cam.lookAt(mobile ? 0 : 1.1, mobile ? 0.45 : 0.3, 0);
  });

  return (
    <>
      <Environment resolution={mobile ? 64 : 128} frames={1}>
        <Lightformer form="rect" intensity={5} position={[0, 5, -4]} scale={[11, 4, 1]} color="#dfe9f6" />
        <Lightformer form="rect" intensity={3} position={[-5, 1, 3]} rotation-y={Math.PI / 2} scale={[8, 5, 1]} color="#8da3ba" />
        <Lightformer form="rect" intensity={4} position={[5, 0, 2]} rotation-y={-Math.PI / 2} scale={[7, 4, 1]} color="#e21b2d" />
        <Lightformer form="ring" intensity={3} position={[2, 4, 5]} scale={2.2} color="#ffffff" />
        <Lightformer form="rect" intensity={3.2} position={[0, 0.5, 5]} scale={[9, 4, 1]} color="#eef4ff" />
        <Lightformer form="rect" intensity={2} position={[0, -4, 2]} rotation-x={-Math.PI / 2} scale={[9, 5, 1]} color="#2b3037" />
      </Environment>

      <ambientLight intensity={0.42} />
      <directionalLight position={[4, 6, 6]} intensity={2.6} color="#eaf2ff" />
      <pointLight position={[-4, 0.5, 3]} intensity={45} color="#e21b2d" distance={11} decay={2} />
      <pointLight position={[3, 2, 4]} intensity={26} color="#9fc1ff" distance={12} decay={2} />

      <group ref={root} position={[mobile ? 0 : 1.62, mobile ? 0.5 : 0.02, 0]} scale={mobile ? 0.72 : 1}>
        {/* display plinth */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.05, 0]}>
          <circleGeometry args={[3.5, 72]} />
          <meshStandardMaterial color="#070809" metalness={0.55} roughness={0.68} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.03, 0]}>
          <ringGeometry args={[2.82, 2.85, 80]} />
          <meshBasicMaterial color={RED} transparent opacity={0.55} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.025, 0]}>
          <ringGeometry args={[2.05, 2.062, 80]} />
          <meshBasicMaterial color="#6f767c" transparent opacity={0.35} />
        </mesh>
        <gridHelper args={[10, 20, "#262a2e", "#17191c"]} position={[0, -2.07, 0]} />

        {/* datum lines */}
        <mesh position={[0, 0.0, -0.5]}>
          <boxGeometry args={[5.6, 0.008, 0.012]} />
          <meshBasicMaterial color="#4e555c" transparent opacity={0.32} />
        </mesh>
        <mesh position={[0, 0.0, 0.5]}>
          <boxGeometry args={[5.6, 0.008, 0.012]} />
          <meshBasicMaterial color="#4e5459" transparent opacity={0.2} />
        </mesh>

        <Part assembled={[-0.34, 0.14, 0]} explode={[-1.65, 0.9, 0.95]} progressRef={progressRef} active={activePart === 0}>
          <Engine />
        </Part>
        <Part assembled={[0.86, -0.04, 0]} explode={[1.5, 0.86, 0.38]} progressRef={progressRef} active={activePart === 1}>
          <Transmission />
        </Part>
        <Part assembled={[-0.42, 1.28, -0.12]} explode={[-0.22, 0.92, -0.6]} progressRef={progressRef} active={activePart === 2}>
          <RearWing />
        </Part>
        <Part assembled={[1.55, -0.86, 0.55]} explode={[0.72, -0.6, 0.42]} progressRef={progressRef} active={activePart === 2}>
          <Splitter />
        </Part>
        <Part assembled={[-1.3, -0.68, 0.62]} explode={[-1.05, -0.34, 0.42]} progressRef={progressRef} active={activePart === 3}>
          <Suspension />
        </Part>
        <Part assembled={[1.32, -0.68, 0.76]} explode={[0.12, -1.02, 0.52]} progressRef={progressRef} active={activePart === 4}>
          <Brakes />
        </Part>
      </group>
    </>
  );
}

export default function ExplodedScene({ progressRef, activePart, reduced, active }: AssemblyProps & { active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, reduced ? 1 : 1.7]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 1.35, 9.2], fov: 35, near: 0.1, far: 60 }}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
      aria-hidden="true"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.12;
      }}
    >
      <Suspense fallback={null}>
        <Assembly progressRef={progressRef} activePart={activePart} reduced={reduced} />
      </Suspense>
    </Canvas>
  );
}
