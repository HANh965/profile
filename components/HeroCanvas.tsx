"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const INK = "#171716";
const ACCENT = "#2F4B39";
const MAX_TILT = (12 * Math.PI) / 180;
const AUTO_ROTATE_SPEED = 0.05;

const LINE_VERTEX_SHADER = /* glsl */ `
  uniform vec2 uPointer;
  uniform float uHover;
  varying float vProximity;

  void main() {
    vec3 pos = position;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vec4 clipPos = projectionMatrix * mvPos;
    vec2 ndc = clipPos.xy / clipPos.w;
    float dist = distance(ndc, uPointer);
    float influence = smoothstep(0.65, 0.0, dist) * uHover;
    pos -= normalize(pos) * influence * 0.22;
    vProximity = influence;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const LINE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uAccent;
  varying float vProximity;

  void main() {
    vec3 col = mix(uInk, uAccent, vProximity * 0.65);
    float alpha = mix(0.25, 0.55, vProximity);
    gl_FragColor = vec4(col, alpha);
  }
`;

const POINT_VERTEX_SHADER = /* glsl */ `
  uniform vec2 uPointer;
  uniform float uHover;
  uniform float uPixelRatio;
  varying float vProximity;

  void main() {
    vec3 pos = position;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vec4 clipPos = projectionMatrix * mvPos;
    vec2 ndc = clipPos.xy / clipPos.w;
    float dist = distance(ndc, uPointer);
    float influence = smoothstep(0.65, 0.0, dist) * uHover;
    pos -= normalize(pos) * influence * 0.22;
    vProximity = influence;
    gl_PointSize = mix(2.2, 4.4, influence) * uPixelRatio;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const POINT_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uAccent;
  varying float vProximity;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;
    vec3 col = mix(uInk, uAccent, vProximity);
    float alpha = mix(0.38, 0.95, vProximity);
    gl_FragColor = vec4(col, alpha);
  }
`;

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") || canvas.getContext("webgl")
    );
  } catch {
    return false;
  }
}

function StaticWireframeSvg() {
  return (
    <svg
      viewBox="0 0 320 320"
      aria-hidden="true"
      className="h-full w-full max-w-[440px] select-none"
      fill="none"
    >
      <g stroke={INK} strokeOpacity="0.25" strokeWidth="1">
        <polygon points="160,24 278,92 278,228 160,296 42,228 42,92" />
        <polygon points="160,24 234,142 86,142" />
        <polygon points="160,296 234,178 86,178" />
        <line x1="278" y1="92" x2="234" y2="142" />
        <line x1="42" y1="92" x2="86" y2="142" />
        <line x1="278" y1="228" x2="234" y2="178" />
        <line x1="42" y1="228" x2="86" y2="178" />
        <line x1="234" y1="142" x2="234" y2="178" />
        <line x1="86" y1="142" x2="86" y2="178" />
        <line x1="160" y1="24" x2="160" y2="108" />
        <line x1="160" y1="296" x2="160" y2="212" />
        <line x1="86" y1="142" x2="160" y2="108" />
        <line x1="234" y1="142" x2="160" y2="108" />
        <line x1="86" y1="178" x2="160" y2="212" />
        <line x1="234" y1="178" x2="160" y2="212" />
        <line x1="160" y1="108" x2="160" y2="212" />
        <line x1="42" y1="92" x2="160" y2="108" />
        <line x1="278" y1="92" x2="160" y2="108" />
        <line x1="42" y1="228" x2="160" y2="212" />
        <line x1="278" y1="228" x2="160" y2="212" />
      </g>
      <g fill={ACCENT} fillOpacity="0.85">
        <circle cx="160" cy="108" r="3" />
        <circle cx="234" cy="142" r="2.5" />
        <circle cx="160" cy="24" r="2.5" />
      </g>
    </svg>
  );
}

export function HeroCanvas() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    if (isMobile || isCoarse || !canUseWebGL()) {
      setFallback(true);
      return;
    }

    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 20);
    camera.position.set(0, 0, 5.5);

    const group = new THREE.Group();
    scene.add(group);

    // Detail 2 = 162 vertices (well below 3,000 vertices)
    const ico = new THREE.IcosahedronGeometry(1.45, 2);
    const wireGeo = new THREE.WireframeGeometry(ico);

    const uniforms = {
      uPointer: { value: new THREE.Vector2(0, 0) },
      uHover: { value: 0 },
      uPixelRatio: { value: dpr },
      uInk: { value: new THREE.Color(INK) },
      uAccent: { value: new THREE.Color(ACCENT) },
    };

    const lineMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: LINE_VERTEX_SHADER,
      fragmentShader: LINE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    });

    const pointMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: POINT_VERTEX_SHADER,
      fragmentShader: POINT_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    });

    const lines = new THREE.LineSegments(wireGeo, lineMat);
    const points = new THREE.Points(ico, pointMat);
    group.add(lines);
    group.add(points);

    const resize = () => {
      const { width, height } = wrapper.getBoundingClientRect();
      if (width === 0 || height === 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrapper);

    if (reducedMotion) {
      group.rotation.set(0.25, 0.4, 0);
      renderer.render(scene, camera);
      return () => {
        resizeObserver.disconnect();
        ico.dispose();
        wireGeo.dispose();
        lineMat.dispose();
        pointMat.dispose();
        renderer.dispose();
      };
    }

    // Interaction target & smoothed state
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    let targetHover = 0;
    let currentHover = 0;

    const heroEl = wrapper.closest("section") ?? wrapper;

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrapper.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetPointer.x = Math.max(-1.4, Math.min(1.4, nx));
      targetPointer.y = Math.max(-1.4, Math.min(1.4, ny));
      targetHover = 1;
    };

    const onPointerLeave = () => {
      targetHover = 0;
      targetPointer.x = 0;
      targetPointer.y = 0;
    };

    heroEl.addEventListener("pointermove", onPointerMove);
    heroEl.addEventListener("pointerleave", onPointerLeave);

    let inView = true;
    let tabVisible = !document.hidden;
    let rafId = 0;
    let lastTime = performance.now();
    let fpsTimer = 0;
    let frameCount = 0;
    let autoAngle = 0.4;

    const tick = (now: number) => {
      if (!inView || !tabVisible) {
        rafId = 0;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // FPS guard: drop DPR to 1 if avg drops below 45fps
      fpsTimer += dt;
      frameCount += 1;
      if (fpsTimer >= 1.5 && dpr > 1) {
        const avgFps = frameCount / fpsTimer;
        if (avgFps < 45) {
          dpr = 1;
          renderer.setPixelRatio(dpr);
          uniforms.uPixelRatio.value = dpr;
          resize();
        }
        fpsTimer = 0;
        frameCount = 0;
      }

      const ease = 1 - Math.exp(-8 * dt);
      currentPointer.x += (targetPointer.x - currentPointer.x) * ease;
      currentPointer.y += (targetPointer.y - currentPointer.y) * ease;
      currentHover += (targetHover - currentHover) * ease;

      uniforms.uPointer.value.set(currentPointer.x, currentPointer.y);
      uniforms.uHover.value = currentHover;

      autoAngle += AUTO_ROTATE_SPEED * dt;
      group.rotation.y = autoAngle + currentPointer.x * MAX_TILT * currentHover;
      group.rotation.x = 0.22 - currentPointer.y * MAX_TILT * currentHover;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && inView && tabVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) startLoop();
        else stopLoop();
      },
      { threshold: 0 }
    );
    io.observe(wrapper);

    const onVisibility = () => {
      tabVisible = !document.hidden;
      if (tabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      heroEl.removeEventListener("pointermove", onPointerMove);
      heroEl.removeEventListener("pointerleave", onPointerLeave);
      ico.dispose();
      wireGeo.dispose();
      lineMat.dispose();
      pointMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="relative flex aspect-square w-full items-center justify-center"
    >
      {fallback ? (
        <StaticWireframeSvg />
      ) : (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none block h-full w-full"
        />
      )}
    </div>
  );
}
