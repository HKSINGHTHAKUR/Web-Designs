"use client";

import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useTexture } from "@react-three/drei";
import * as THREE from "three";
import type { Paint, WheelStyle } from "@/data/config";

const W = 10;
const H = (792 / 2536) * W;

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform sampler2D uMask;
  uniform vec3 uPaint;
  uniform float uSweep;
  uniform float uMetal;
  uniform float uCarbon;
  varying vec2 vUv;

  float box2(vec2 p, vec2 a, vec2 b) {
    vec2 s = step(a, p) * step(p, b);
    return s.x * s.y;
  }

  void main() {
    vec4 src = texture2D(uMap, vUv);
    if (src.a < 0.01) discard;

    float m = smoothstep(0.32, 0.68, texture2D(uMask, vUv).r);
    float lum = dot(src.rgb, vec3(0.299, 0.587, 0.114));

    // Re-light the paint using the luminance already present in the studio photograph.
    vec3 paint = uPaint * (0.22 + lum * (1.52 + uMetal * 0.36));
    paint = mix(paint, uPaint * 1.14, smoothstep(0.18, 0.52, lum) * 0.24);
    paint = mix(paint, mix(uPaint, vec3(1.0), 0.58), smoothstep(0.58, 0.96, lum) * (0.55 + uMetal * 0.28));

    // Non-painted parts: desaturate the source blue so glass, carbon and decals stay neutral.
    vec3 detail = mix(src.rgb, vec3(lum) * vec3(0.93, 0.97, 1.0), 0.6);
    vec3 col = mix(detail, paint, m);

    // Weissach-style carbon zones: roof, bonnet, rear wing.
    float cz = clamp(
      box2(vUv, vec2(0.415, 0.035), vec2(0.605, 0.19)) +
      box2(vUv, vec2(0.69, 0.27), vec2(0.89, 0.42)) +
      box2(vUv, vec2(0.02, 0.03), vec2(0.205, 0.2)),
      0.0, 1.0
    );
    float weave = 0.5 + 0.5 * sin(vUv.x * 1450.0 + vUv.y * 160.0) * sin(vUv.x * 1450.0 - vUv.y * 160.0);
    vec3 carbon = vec3(0.07, 0.078, 0.088) * (0.62 + 0.5 * weave);
    col = mix(col, carbon, cz * uCarbon * m * 0.82);

    // Clearcoat light band that travels across the bodywork.
    float band = exp(-pow((vUv.x * 1.18 - vUv.y * 0.1 - uSweep) * 3.3, 2.0));
    col += vec3(1.0) * band * (0.045 + 0.25 * smoothstep(0.25, 0.9, lum)) * m;

    // Grounding falloff at the sills.
    col *= mix(1.0, 0.8, smoothstep(0.82, 1.0, vUv.y));
    gl_FragColor = vec4(col, src.a);
  }
`;

function hexToVec(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(256, 64, 8, 256, 64, 250);
      g.addColorStop(0, "rgba(0,0,0,0.82)");
      g.addColorStop(0.45, "rgba(0,0,0,0.5)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 128);
    }
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }, []);
}

function useDecalTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, 256, 256);
      ctx.fillStyle = "#f2f2ef";
      ctx.beginPath();
      ctx.arc(128, 128, 112, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0a0b0c";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(128, 128, 96, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#0a0b0c";
      ctx.font = "700 118px 'Arial Narrow', 'Barlow Condensed', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("84", 128, 136);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.NoColorSpace;
    t.needsUpdate = true;
    return t;
  }, []);
}

function Wheel({
  position,
  radius,
  wheel,
  caliperHex,
  reduced,
}: {
  position: [number, number, number];
  radius: number;
  wheel: WheelStyle;
  caliperHex: string;
  reduced: boolean;
}) {
  const spin = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!spin.current || reduced) return;
    spin.current.rotation.z -= Math.min(delta, 0.05) * 0.42;
  });
  const spokes = useMemo(() => Array.from({ length: wheel.spokes }, (_, i) => (i / wheel.spokes) * Math.PI * 2), [wheel.spokes]);

  return (
    <group position={position}>
      {/* tyre */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.02]}>
        <cylinderGeometry args={[radius * 1.01, radius * 1.01, 0.3, 64]} />
        <meshStandardMaterial color={wheel.tire} roughness={0.88} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0, 0.185]}>
        <ringGeometry args={[radius * 0.87, radius * 0.985, 64]} />
        <meshStandardMaterial color="#111316" roughness={0.74} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0, 0.19]} rotation={[0, 0, 0.6]}>
        <ringGeometry args={[radius * 0.935, radius * 0.95, 48, 1, 0.5, 0.7]} />
        <meshStandardMaterial color="#c8cac8" roughness={0.6} metalness={0.1} />
      </mesh>

      {/* rotating rim, disc and spokes */}
      <group ref={spin} position={[0, 0, 0.205]}>
        <mesh position={[0, 0, 0.0]}>
          <circleGeometry args={[radius * 0.76, 64]} />
          <meshStandardMaterial color={wheel.rim} metalness={0.94} roughness={0.3} envMapIntensity={1.2} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <ringGeometry args={[radius * 0.61, radius * 0.8, 64]} />
          <meshStandardMaterial color={wheel.rimHi} metalness={1} roughness={0.18} envMapIntensity={1.4} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.025]}>
          <cylinderGeometry args={[radius * 0.6, radius * 0.6, 0.07, 48]} />
          <meshStandardMaterial color="#5a6065" metalness={0.9} roughness={0.38} />
        </mesh>
        {spokes.map((a) => (
          <group key={a} rotation={[0, 0, a]}>
            <mesh position={[radius * 0.46, 0, 0.085]}>
              <boxGeometry args={[radius * 0.6, radius * 0.085, 0.055]} />
              <meshStandardMaterial color={wheel.rimHi} metalness={0.98} roughness={0.2} envMapIntensity={1.35} />
            </mesh>
            <mesh position={[radius * 0.46, radius * 0.03, 0.115]}>
              <boxGeometry args={[radius * 0.56, radius * 0.022, 0.02]} />
              <meshStandardMaterial color={wheel.rim} metalness={0.9} roughness={0.3} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0, 0.13]}>
          <circleGeometry args={[radius * 0.2, 32]} />
          <meshStandardMaterial color="#0b0c0d" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.145]}>
          <circleGeometry args={[radius * 0.075, 20]} />
          <meshStandardMaterial color="#d6d7d4" metalness={0.7} roughness={0.3} />
        </mesh>
      </group>

      {/* fixed caliper */}
      <group position={[radius * 0.58, 0, 0.3]} rotation={[0, 0, 0.08]}>
        <mesh>
          <boxGeometry args={[radius * 0.2, radius * 0.56, radius * 0.16]} />
          <meshStandardMaterial color={caliperHex} metalness={0.35} roughness={0.36} envMapIntensity={0.9} />
        </mesh>
        <mesh position={[radius * 0.02, radius * 0.17, radius * 0.085]}>
          <circleGeometry args={[radius * 0.035, 14]} />
          <meshStandardMaterial color="#0a0a0b" roughness={0.5} />
        </mesh>
        <mesh position={[radius * 0.02, -radius * 0.17, radius * 0.085]}>
          <circleGeometry args={[radius * 0.035, 14]} />
          <meshStandardMaterial color="#0a0a0b" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

function Car({
  paint,
  wheel,
  caliperHex,
  carbon,
  decal,
  drs,
  reduced,
  pointerRef,
}: {
  paint: Paint;
  wheel: WheelStyle;
  caliperHex: string;
  carbon: boolean;
  decal: boolean;
  drs: boolean;
  reduced: boolean;
  pointerRef: RefObject<{ x: number; y: number }>;
}) {
  const [map, mask] = useTexture(["/images/cutouts/gt3-body.webp", "/images/cutouts/gt3-body-mask.webp"]);
  const shadowTex = useShadowTexture();
  const decalTex = useDecalTexture();
  const root = useRef<THREE.Group>(null);
  const { camera, size } = useThree();

  const material = useMemo(() => {
    map.colorSpace = THREE.NoColorSpace;
    mask.colorSpace = THREE.NoColorSpace;
    map.anisotropy = 8;
    mask.anisotropy = 8;
    return new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uMap: { value: map },
        uMask: { value: mask },
        uPaint: { value: hexToVec(paint.hex) },
        uSweep: { value: 0.6 },
        uMetal: { value: paint.metalness },
        uCarbon: { value: carbon ? 1 : 0 },
      },
      transparent: true,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, mask]);

  useEffect(() => {
    return () => {
      material.dispose();
      shadowTex.dispose();
      decalTex.dispose();
    };
  }, [material, shadowTex, decalTex]);

  useEffect(() => {
    material.uniforms.uPaint.value.copy(hexToVec(paint.hex));
    material.uniforms.uMetal.value = paint.metalness;
    material.uniforms.uCarbon.value = carbon ? 1 : 0;
  }, [material, paint.hex, paint.metalness, carbon]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const d = Math.min(delta, 0.05);
    const mobile = size.width < 720;
    const zoom = (size.width * (mobile ? 0.94 : 0.88)) / W;
    const cam = camera as THREE.OrthographicCamera;
    if (Math.abs(cam.zoom - zoom) > 0.01) {
      cam.zoom = zoom;
      cam.updateProjectionMatrix();
    }
    const k = 1 - Math.pow(0.002, d);
    if (root.current) {
      root.current.position.x = THREE.MathUtils.lerp(root.current.position.x, pointerRef.current ? -pointerRef.current.x * 0.12 : 0, k);
      root.current.position.y = THREE.MathUtils.lerp(root.current.position.y, 0.08 + (pointerRef.current ? pointerRef.current.y * 0.06 : 0), k);
    }
    if (reduced) {
      material.uniforms.uSweep.value = 0.64;
    } else {
      material.uniforms.uSweep.value = 0.55 + Math.sin(t * 0.34) * 0.42 + (pointerRef.current ? pointerRef.current.x * 0.22 : 0);
    }
  });

  return (
    <group ref={root} position={[0, 0.08, 0]}>
      {/* studio shadow under the tyres */}
      <mesh position={[0.25, -1.47, -0.1]} scale={[7.6, 1.15, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.9} />
      </mesh>

      {/* body plane */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[W, H]} />
        <primitive object={material} attach="material" />
      </mesh>

      {/* door roundel (decal styling option) */}
      {decal && (
        <mesh position={[1.3, -0.3, 0.045]}>
          <planeGeometry args={[0.56, 0.56]} />
          <meshBasicMaterial map={decalTex} transparent depthWrite={false} />
        </mesh>
      )}

      {/* active DRS flap (styling option) */}
      {drs && (
        <group position={[-3.96, 1.16, 0.08]} rotation={[0, 0, 0.16]}>
          <mesh>
            <boxGeometry args={[0.56, 0.07, 0.82]} />
            <meshStandardMaterial color="#15181c" metalness={0.55} roughness={0.3} envMapIntensity={1.2} />
          </mesh>
          <mesh position={[-0.29, 0, 0]}>
            <boxGeometry args={[0.035, 0.085, 0.86]} />
            <meshStandardMaterial color="#e21b2d" metalness={0.4} roughness={0.35} emissive="#e21b2d" emissiveIntensity={0.35} />
          </mesh>
        </group>
      )}

      <Wheel position={[-2.4367, -0.591, 0.02]} radius={0.824} wheel={wheel} caliperHex={caliperHex} reduced={reduced} />
      <Wheel position={[3.092, -0.599, 0.02]} radius={0.8005} wheel={wheel} caliperHex={caliperHex} reduced={reduced} />
    </group>
  );
}

export default function ConfiguratorScene({
  paint,
  wheel,
  caliper,
  carbon,
  decal,
  drs,
  reduced = false,
  active = true,
}: {
  paint: Paint;
  wheel: WheelStyle;
  caliper: { hex: string };
  carbon: boolean;
  decal: boolean;
  drs: boolean;
  reduced?: boolean;
  active?: boolean;
}) {
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = document.querySelector<HTMLElement>(".configurator__stagearea");
      if (!el) return;
      const r = el.getBoundingClientRect();
      pointerRef.current = {
        x: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)),
        y: Math.max(-1, Math.min(1, -(((e.clientY - r.top) / r.height) * 2 - 1))),
      };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      orthographic
      dpr={[1, reduced ? 1 : 1.7]}
      camera={{ position: [0, 0, 10], zoom: 80, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NoToneMapping;
      }}
      aria-label="Interactive 3D material preview of the Porsche 911 GT3 RS side profile"
    >
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={5} position={[0, 5, 3]} scale={[12, 3, 1]} color="#f0f4fa" />
        <Lightformer form="rect" intensity={3} position={[-6, 1, 3]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} color="#9db4cb" />
        <Lightformer form="rect" intensity={3} position={[6, 0, 3]} rotation-y={-Math.PI / 2} scale={[7, 4, 1]} color="#e21b2d" />
        <Lightformer form="ring" intensity={3} position={[2, 3, 6]} scale={2.4} color="#ffffff" />
      </Environment>
      <ambientLight intensity={0.32} />
      <directionalLight position={[3, 5, 7]} intensity={1.15} color="#f2f6fc" />
      <directionalLight position={[-4, 1, 5]} intensity={0.55} color="#ff4040" />
      <Suspense fallback={null}>
        <Car
          paint={paint}
          wheel={wheel}
          caliperHex={caliper.hex}
          carbon={carbon}
          decal={decal}
          drs={drs}
          reduced={reduced}
          pointerRef={pointerRef}
        />
      </Suspense>
    </Canvas>
  );
}
