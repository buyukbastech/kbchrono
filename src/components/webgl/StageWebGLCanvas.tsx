"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useStage } from "@/components/providers/StageProvider";
import { SCENES } from "@/lib/scenes";
import { prefersReducedMotion } from "@/lib/motion";

const VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAG = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uMix;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 uv = vUv;
    float d = distance(uv, uMouse);
    float ripple = exp(-d * 5.0) * 0.022 * sin(d * 22.0 - uTime * 2.2);
    vec2 warped = uv + vec2(ripple);

    float n = noise(warped * 3.2 + vec2(uTime * 0.08, -uTime * 0.05));
    float silk = smoothstep(0.15, 0.85, n);
    vec3 base = mix(uColorA, uColorB, smoothstep(0.0, 1.0, uMix + (silk - 0.5) * 0.35));

    // Subtle tonal depth gradient
    float glow = exp(-distance(uv, vec2(0.5, 0.42)) * 1.8) * 0.06;
    vec3 col = base + vec3(glow);

    gl_FragColor = vec4(col, 0.48);
  }
`;

function SilkPlane({ targetHex }: { targetHex: string }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const currentHex = useRef(targetHex);
  const mixVal = useRef(1);
  const mouse = useRef(new THREE.Vector2(0.5, 0.5));

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uColorA: { value: new THREE.Color(targetHex) },
      uColorB: { value: new THREE.Color(targetHex) },
      uMix: { value: 1 },
    }),
    []
  );

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.set(
        e.clientX / window.innerWidth,
        1 - e.clientY / window.innerHeight
      );
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    if (!matRef.current || currentHex.current === targetHex) return;
    matRef.current.uniforms.uColorA.value.set(currentHex.current);
    matRef.current.uniforms.uColorB.value.set(targetHex);
    mixVal.current = 0;
    currentHex.current = targetHex;
  }, [targetHex]);

  useFrame((_, delta) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
    matRef.current.uniforms.uMouse.value.lerp(mouse.current, 0.07);
    if (mixVal.current < 1) {
      mixVal.current = Math.min(1, mixVal.current + delta * 1.35);
      matRef.current.uniforms.uMix.value = mixVal.current;
    }
  });

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Single shared full-screen WebGL canvas behind the DOM (lazy-mounted after first paint).
 */
export function StageWebGLCanvas() {
  const { scene } = useStage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  if (!mounted) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{ opacity: 0.9 }}
    >
      <Canvas
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
        orthographic
      >
        <SilkPlane targetHex={SCENES[scene].bg} />
      </Canvas>
    </div>
  );
}
