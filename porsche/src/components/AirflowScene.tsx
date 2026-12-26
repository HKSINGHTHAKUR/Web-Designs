"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { clamp } from "@/lib/hooks";

const VERT = /* glsl */ `
  attribute vec4 aSeed;
  attribute float aEnd;
  uniform float uTime;
  uniform float uSpeed;
  varying float vPressure;
  varying float vWake;
  varying float vAlpha;

  float hump(float x) {
    float h = 0.2;
    h += 1.06 * exp(-pow((x + 0.12) / 1.05, 4.0));
    h += 0.52 * exp(-pow((x + 1.62) / 0.7, 2.0));
    h += 0.44 * exp(-pow((x - 1.55) / 0.65, 2.0));
    h -= 0.3 * exp(-pow((x - 2.08) / 0.4, 2.0));
    h += 0.3 * exp(-pow((x + 2.12) / 0.24, 2.0));
    return clamp(h, 0.15, 1.55);
  }

  void main() {
    float speed = (1.0 + aSeed.w * 0.55) * uSpeed;
    float xraw = mod(aSeed.x + uTime * speed, 12.4);
    float x = 6.4 - xraw;
    float len = 0.24 + aSeed.w * 0.4;
    x += aEnd * len;

    float y = aSeed.y;
    float z = aSeed.z;

    float zone = smoothstep(-2.82, -2.3, x) * (1.0 - smoothstep(2.18, 2.46, x));
    float h = hump(x);
    float clearance = h + 0.11;
    float under = (1.0 - smoothstep(clearance, clearance + 0.38, y)) * zone;
    float lift = max(clearance + 0.035 - y, 0.0) * under;
    y += lift;
    z += sign(aSeed.z + 0.0001) * under * 0.2;

    float wake = smoothstep(-2.4, -3.15, x) * (1.0 - smoothstep(0.15, 1.55, y));
    y += wake * 0.13 * sin(x * 5.2 - uTime * 5.5 + aSeed.w * 6.283) * (0.5 + 0.5 * (1.0 - abs(z) / 1.8));

    vPressure = under;
    vWake = wake;
    vAlpha = (1.0 - aEnd) * (0.3 + aSeed.w * 0.52);

    vec4 mv = modelViewMatrix * vec4(x, y, z, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying float vPressure;
  varying float vWake;
  varying float vAlpha;

  void main() {
    vec3 laminar = vec3(0.7, 0.8, 0.9);
    vec3 pressure = vec3(1.0, 0.16, 0.22);
    vec3 col = mix(laminar, pressure, smoothstep(0.2, 0.7, vPressure) * 0.95);
    col = mix(col, vec3(0.34, 0.44, 0.56), vWake * 0.78);
    float a = vAlpha * mix(1.0, 0.45, vWake);
    gl_FragColor = vec4(col, a);
  }
`;

function carShape() {
  const s = new THREE.Shape();
  s.moveTo(-2.3, 0.16);
  s.lineTo(-2.28, 0.86);
  s.quadraticCurveTo(-2.2, 0.95, -1.95, 0.93);
  s.bezierCurveTo(-1.55, 1.0, -1.3, 1.15, -0.9, 1.24);
  s.bezierCurveTo(-0.55, 1.34, -0.1, 1.34, 0.28, 1.24);
  s.bezierCurveTo(0.68, 1.12, 0.95, 0.86, 1.25, 0.76);
  s.bezierCurveTo(1.65, 0.68, 2.02, 0.62, 2.22, 0.46);
  s.quadraticCurveTo(2.34, 0.36, 2.34, 0.16);
  s.lineTo(2.2, 0.1);
  s.lineTo(-2.15, 0.1);
  s.closePath();
  return s;
}

function CarMesh() {
  const { geometry, edges } = useMemo(() => {
    const shape = carShape();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.64,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.07,
      bevelThickness: 0.07,
      curveSegments: 20,
    });
    geo.translate(0, 0, -0.82);
    geo.computeVertexNormals();
    return { geometry: geo, edges: new THREE.EdgesGeometry(geo, 32) };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      edges.dispose();
    };
  }, [geometry, edges]);

  const wheels = [
    [-1.4, 0.36],
    [1.42, 0.36],
  ];
  return (
    <group>
      <mesh geometry={geometry} castShadow>
        <meshPhysicalMaterial
          color="#232a32"
          metalness={0.92}
          roughness={0.24}
          clearcoat={1}
          clearcoatRoughness={0.1}
          envMapIntensity={1.55}
        />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#aab6c2" transparent opacity={0.22} />
      </lineSegments>

      {/* glazing strip */}
      <RoundedBox args={[1.55, 0.045, 1.38]} radius={0.02} smoothness={2} position={[0.05, 1.192, 0]} rotation={[0, 0, 0.01]}>
        <meshPhysicalMaterial color="#06080b" metalness={0.4} roughness={0.08} clearcoat={1} clearcoatRoughness={0.04} />
      </RoundedBox>
      <RoundedBox args={[0.42, 0.04, 0.06]} radius={0.015} smoothness={2} position={[-0.24, 1.14, 0.835]} rotation={[0.24, 0, 0.2]}>
        <meshPhysicalMaterial color="#07090c" metalness={0.5} roughness={0.1} clearcoat={1} />
      </RoundedBox>

      {/* wheels, both sides */}
      {wheels.map(([x, y]) =>
        [0.9, -0.9].map((z) => (
          <group key={`${x}-${z}`} position={[x, y, z]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.37, 0.37, 0.2, 32]} />
              <meshStandardMaterial color="#090a0b" metalness={0.25} roughness={0.72} />
            </mesh>
            <mesh position={[0, 0, Math.sign(z) * 0.105]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.24, 0.24, 0.025, 28]} />
              <meshStandardMaterial color="#8d9499" metalness={0.96} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0, Math.sign(z) * 0.122]}>
              <torusGeometry args={[0.235, 0.025, 10, 32]} />
              <meshStandardMaterial color="#c8ccce" metalness={0.95} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0, Math.sign(z) * 0.128]}>
              <circleGeometry args={[0.075, 20]} />
              <meshStandardMaterial color="#e21b2d" metalness={0.5} roughness={0.3} />
            </mesh>
            {[0, 1, 2, 3, 4].map((i) => {
              const a = (i / 5) * Math.PI * 2;
              return (
                <mesh key={i} position={[Math.cos(a) * 0.14, Math.sin(a) * 0.14, Math.sign(z) * 0.123]} rotation={[0, 0, a + Math.PI / 2]}>
                  <boxGeometry args={[0.035, 0.2, 0.024]} />
                  <meshStandardMaterial color="#aeb3b7" metalness={0.95} roughness={0.2} />
                </mesh>
              );
            })}
          </group>
        )),
      )}

      {/* rear wing + DRS flap + endplates */}
      <RoundedBox args={[0.46, 0.055, 1.9]} radius={0.025} smoothness={3} position={[-2.1, 1.44, 0]} rotation={[0, 0, 0.14]}>
        <meshPhysicalMaterial color="#0d0f12" metalness={0.55} roughness={0.26} clearcoat={1} clearcoatRoughness={0.16} />
      </RoundedBox>
      <RoundedBox args={[0.23, 0.045, 1.78]} radius={0.02} smoothness={3} position={[-2.33, 1.55, 0]} rotation={[0, 0, 0.22]}>
        <meshPhysicalMaterial color="#14171b" metalness={0.55} roughness={0.26} clearcoat={1} clearcoatRoughness={0.16} />
      </RoundedBox>
      {[-0.955, 0.955].map((z) => (
        <group key={z} position={[-2.2, 1.45, z]}>
          <RoundedBox args={[0.58, 0.42, 0.045]} radius={0.02} smoothness={2}>
            <meshPhysicalMaterial color="#0b0d10" metalness={0.5} roughness={0.28} clearcoat={0.9} />
          </RoundedBox>
          <mesh position={[-0.26, 0.02, 0]}>
            <boxGeometry args={[0.025, 0.32, 0.05]} />
            <meshStandardMaterial color="#e21b2d" metalness={0.4} roughness={0.32} emissive="#e21b2d" emissiveIntensity={0.3} />
          </mesh>
        </group>
      ))}
      {[-0.36, 0.36].map((z) => (
        <RoundedBox key={z} args={[0.07, 0.52, 0.09]} radius={0.02} smoothness={2} position={[-1.85, 1.2, z]} rotation={[0, 0, -0.22]}>
          <meshStandardMaterial color="#2e3237" metalness={0.9} roughness={0.25} />
        </RoundedBox>
      ))}

      {/* front splitter */}
      <RoundedBox args={[0.62, 0.045, 1.88]} radius={0.02} smoothness={2} position={[2.1, 0.055, 0]} rotation={[0, 0, -0.05]}>
        <meshPhysicalMaterial color="#0b0d10" metalness={0.5} roughness={0.28} clearcoat={0.9} />
      </RoundedBox>
      {[-0.94, 0.94].map((z) => (
        <RoundedBox key={z} args={[0.5, 0.15, 0.045]} radius={0.02} smoothness={2} position={[2.05, 0.15, z]}>
          <meshPhysicalMaterial color="#101317" metalness={0.5} roughness={0.28} clearcoat={0.9} />
        </RoundedBox>
      ))}
      <mesh position={[2.4, 0.06, 0]}>
        <boxGeometry args={[0.03, 0.03, 1.78]} />
        <meshStandardMaterial color="#e21b2d" metalness={0.4} roughness={0.3} emissive="#e21b2d" emissiveIntensity={0.35} />
      </mesh>

      {/* side intake and bonnet vent */}
      <mesh position={[-0.58, 0.74, 0.835]} rotation={[0, 0, -0.1]}>
        <boxGeometry args={[0.52, 0.3, 0.05]} />
        <meshStandardMaterial color="#040506" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[1.52, 0.66, 0]} rotation={[0, 0, -0.17]}>
        <boxGeometry args={[0.38, 0.03, 0.92]} />
        <meshStandardMaterial color="#040506" metalness={0.5} roughness={0.35} />
      </mesh>
    </group>
  );
}

function Airflow({ count, speed = 1 }: { count: number; speed?: number }) {
  const { geometry, material } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 2 * 3);
    const seeds = new Float32Array(count * 2 * 4);
    const ends = new Float32Array(count * 2);
    let s = 9271;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      const seed = [rand() * 12.4, 0.14 + rand() * 2.1, (rand() - 0.5) * 2.9, rand()];
      for (let e = 0; e < 2; e++) {
        const v = i * 2 + e;
        seeds.set(seed, v * 4);
        ends[v] = e;
      }
    }
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
    geo.setAttribute("aEnd", new THREE.BufferAttribute(ends, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 12);
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: speed },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    return { geometry: geo, material: mat };
  }, [count, speed]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return <lineSegments geometry={geometry} material={material} frustumCulled={false} />;
}

function Rig({ progressRef, reduced, count }: { progressRef: RefObject<number>; reduced: boolean; count: number }) {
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
    const k = 1 - Math.pow(0.005, d);
    const p = clamp(progressRef.current ?? 0.2);
    const cam = camera as THREE.PerspectiveCamera;
    const arc = Math.sin(p * Math.PI);
    const targetX = mobile ? 0 : 1.48;
    const targetLookX = mobile ? 0 : 0.72;

    if (root.current) {
      const baseRot = mobile ? -0.18 : -0.3;
      root.current.rotation.y = THREE.MathUtils.lerp(
        root.current.rotation.y,
        baseRot + pointer.current.x * (mobile ? 0.1 : 0.18) + (reduced ? 0 : Math.sin(t * 0.2) * 0.035),
        k,
      );
      root.current.rotation.x = THREE.MathUtils.lerp(root.current.rotation.x, 0.02 - pointer.current.y * 0.035, k);
      root.current.position.x = targetX;
    }

    cam.position.x = THREE.MathUtils.lerp(cam.position.x, (mobile ? 0 : 0.1) + pointer.current.x * 0.45 - arc * 0.5, k * 0.6);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, (mobile ? 1.9 : 1.5) - pointer.current.y * 0.22 + arc * 0.3, k * 0.6);
    cam.position.z = (mobile ? 9.6 : 7.9) - arc * 0.8;
    cam.lookAt(targetLookX - arc * 0.16, mobile ? 0.72 : 0.8, 0);
  });

  return (
    <group ref={root} position={[mobile ? 0 : 1.48, mobile ? 0.16 : -0.05, 0]} scale={mobile ? 0.85 : 0.9}>
      <CarMesh />
      <Airflow count={count} speed={1} />
    </group>
  );
}

export default function AirflowScene({
  progressRef,
  reduced = false,
  active,
}: {
  progressRef: RefObject<number>;
  reduced?: boolean;
  active: boolean;
}) {
  const [count, setCount] = useState(reduced ? 600 : 1500);
  useEffect(() => {
    setCount(window.innerWidth < 880 ? 700 : reduced ? 650 : 1500);
  }, [reduced]);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, reduced ? 1 : 1.65]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0.1, 1.5, 7.9], fov: 33, near: 0.1, far: 60 }}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
      aria-hidden="true"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
      }}
    >
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={5} position={[0, 5, 2]} scale={[11, 3, 1]} color="#e4edf8" />
        <Lightformer form="rect" intensity={3} position={[-5, 1, 3]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} color="#8398ae" />
        <Lightformer form="rect" intensity={3.5} position={[5, 0, 2]} rotation-y={-Math.PI / 2} scale={[7, 4, 1]} color="#e21b2d" />
        <Lightformer form="ring" intensity={2.5} position={[2, 3, 5]} scale={2.2} color="#ffffff" />
      </Environment>
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 6, 5]} intensity={2.4} color="#e9f1fb" />
      <pointLight position={[-4, 1, 3]} intensity={40} color="#e21b2d" distance={11} decay={2} />
      <Suspense fallback={null}>
        <Rig progressRef={progressRef} reduced={reduced} count={count} />
      </Suspense>
    </Canvas>
  );
}

