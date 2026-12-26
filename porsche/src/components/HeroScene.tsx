"use client";

import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

const CAR_ASPECT = 2300 / 1187;

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform float uTime;
  uniform vec2 uLight;
  uniform float uReflect;
  uniform float uPulse;
  varying vec2 vUv;

  float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

  void main() {
    vec4 src = texture2D(uMap, vUv);
    if (src.a < 0.015) discard;

    vec3 col = src.rgb;
    float l = lum(col);

    // Cool studio grade while keeping the body colour alive.
    col = mix(vec3(l), col, 0.9);
    col *= vec3(0.94, 0.975, 1.045);
    col += vec3(0.016, 0.02, 0.026) * smoothstep(0.52, 1.0, l);

    // Two moving softbox strips: the clearcoat catches them across the bodywork.
    float sweepPos = uLight.x + sin(uTime * 0.32) * 0.11;
    float band = exp(-pow((vUv.x - sweepPos) * 5.0, 2.0));
    float band2 = exp(-pow((vUv.x - (sweepPos - 0.29)) * 15.0, 2.0));
    float gloss = smoothstep(0.1, 0.82, l);
    float vertical = 0.5 + vUv.y * 0.65;
    col += vec3(0.72, 0.84, 1.0) * (band * 0.3 + band2 * 0.1) * gloss * vertical;

    // Rear light signature breathes with the "pulse".
    float red = smoothstep(0.17, 0.5, col.r - max(col.g, col.b) * 1.04);
    float rearZone = smoothstep(0.16, 0.34, vUv.x) * (1.0 - smoothstep(0.76, 0.96, vUv.x));
    col += vec3(1.0, 0.09, 0.13) * red * rearZone * (0.25 + 0.75 * uPulse) * 1.4;

    // Subtle edge light.
    float edge = smoothstep(0.0, 0.16, vUv.x) * smoothstep(0.0, 0.16, 1.0 - vUv.x);
    col += vec3(0.07, 0.085, 0.11) * (1.0 - edge) * 0.35;

    if (uReflect > 0.5) {
      float fade = pow(1.0 - vUv.y, 2.0);
      col = mix(vec3(lum(col)), col, 0.55) * 0.86;
      gl_FragColor = vec4(col, src.a * fade * 0.3);
      return;
    }
    gl_FragColor = vec4(col, src.a);
  }
`;

type SceneProps = {
  active: boolean;
  yawRef: RefObject<number>;
  pointerRef: RefObject<{ x: number; y: number }>;
  reduced: boolean;
};

function CarRig({ yawRef, pointerRef, reduced }: Omit<SceneProps, "active">) {
  const group = useRef<THREE.Group>(null);
  const dustRef = useRef<THREE.Points>(null);
  const { size, camera } = useThree();
  const texture = useTexture("/images/cutouts/gt3-hero-opt.webp");

  useEffect(() => {
    texture.colorSpace = THREE.NoColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
  }, [texture]);

  const layout = useMemo(() => {
    const aspect = size.width / size.height;
    const wide = aspect >= 0.82;
    const fov = 32;
    const camZ = wide ? 8.9 : 13.4;
    const visH = 2 * camZ * Math.tan((fov * Math.PI) / 360);
    const visW = visH * aspect;
    const w = wide ? visW * 0.675 : visW * 0.99;
    const h = w / CAR_ASPECT;
    return {
      wide,
      aspect,
      camZ,
      fov,
      w,
      h,
      // Desktop: car sits right and low, so the headline can rise behind its roofline.
      ox: wide ? visW * 0.16 : 0,
      oy: wide ? -visH * 0.125 : 0.62,
    };
  }, [size.width, size.height]);

  const [carMaterial, reflectionMaterial] = useMemo(() => {
    const uniforms = {
      uMap: { value: texture },
      uTime: { value: 0 },
      uLight: { value: new THREE.Vector2(0.5, 0.5) },
      uPulse: { value: 0.5 },
    };
    const car = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: { ...uniforms, uReflect: { value: 0 } },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const reflection = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: { ...uniforms, uReflect: { value: 1 } },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    return [car, reflection];
  }, [texture]);

  useEffect(() => {
    return () => {
      carMaterial.dispose();
      reflectionMaterial.dispose();
    };
  }, [carMaterial, reflectionMaterial]);

  const dust = useMemo(() => {
    const count = size.width < 760 ? 90 : 190;
    const arr = new Float32Array(count * 3);
    let seed = 1837;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (rand() - 0.5) * 12;
      arr[i * 3 + 1] = (rand() - 0.5) * 6;
      arr[i * 3 + 2] = (rand() - 0.5) * 3 - 0.5;
    }
    return arr;
  }, [size.width]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const d = Math.min(delta, 0.05);
    const ptr = pointerRef.current || { x: 0, y: 0 };
    const yawTarget = (yawRef.current || 0) + ptr.x * 0.045;
    const cam = camera as THREE.PerspectiveCamera;

    if (cam.fov !== layout.fov) {
      cam.fov = layout.fov;
      cam.updateProjectionMatrix();
    }

    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, yawTarget, 1 - Math.pow(0.001, d));
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -ptr.y * 0.03, 1 - Math.pow(0.01, d));
      group.current.position.y = layout.oy + Math.sin(t * 0.75) * (reduced ? 0 : 0.022);
    }

    const drift = reduced ? 0 : Math.sin(t * 0.22) * 0.1;
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, ptr.x * 0.42 + drift, 1 - Math.pow(0.02, d));
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, 0.36 - ptr.y * 0.2, 1 - Math.pow(0.02, d));
    cam.position.z = layout.camZ;
    cam.lookAt(layout.ox * 0.36, layout.oy * 0.35, 0);

    const lightX = 0.5 + ptr.x * 0.33 + Math.sin(t * 0.12) * 0.06;
    const pulse = reduced ? 0.65 : 0.5 + 0.5 * Math.sin(t * 2.1);
    const uniforms = carMaterial.uniforms;
    uniforms.uTime.value = t;
    uniforms.uLight.value.set(lightX, 0.5 + ptr.y * 0.2);
    uniforms.uPulse.value = pulse;
    const ru = reflectionMaterial.uniforms;
    ru.uTime.value = t;
    ru.uLight.value.copy(uniforms.uLight.value);
    ru.uPulse.value = pulse;

    if (dustRef.current) {
      dustRef.current.rotation.y = t * 0.018;
      dustRef.current.position.y = Math.sin(t * 0.16) * 0.08;
    }
  });

  return (
    <>
      <group ref={group} position={[layout.ox, layout.oy, 0]}>
        <mesh material={carMaterial} renderOrder={2}>
          <planeGeometry args={[layout.w, layout.h, 1, 1]} />
        </mesh>
        <mesh
          material={reflectionMaterial}
          position={[0, -layout.h, 0.015]}
          scale={[1, -1, 1]}
          renderOrder={1}
        >
          <planeGeometry args={[layout.w, layout.h, 1, 1]} />
        </mesh>
      </group>
      <points ref={dustRef} position={[layout.ox, layout.oy, -1.5]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dust, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#d8e3ef"
          size={0.022}
          sizeAttenuation
          transparent
          opacity={0.42}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}

export default function HeroScene({ active, reduced, yawRef, pointerRef }: SceneProps) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, reduced ? 1 : 1.7]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0.36, 8.9], fov: 32, near: 0.1, far: 60 }}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        <CarRig yawRef={yawRef} pointerRef={pointerRef} reduced={reduced} />
      </Suspense>
    </Canvas>
  );
}
