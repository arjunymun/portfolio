"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const KNOT_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    float wave =
      sin(position.x * 2.2 + uTime * 1.15) *
      cos(position.y * 2.1 - uTime * 0.85) * 0.042 +
      sin(position.z * 2.6 + uTime * 0.9) * 0.022;

    vec3 displaced = position + normal * wave;
    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);

    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    vLocalPos = displaced;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const KNOT_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uDark;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);

    vec3 keyDir = normalize(vec3(0.75, 0.85, 0.95));
    vec3 fillDir = normalize(vec3(-0.85, -0.35, 0.65));

    float diffKey = max(dot(N, keyDir), 0.0);
    float diffFill = max(dot(N, fillDir), 0.0);

    vec3 halfKey = normalize(keyDir + V);
    float specKey = pow(max(dot(N, halfKey), 0.0), 68.0);

    vec3 halfFill = normalize(fillDir + V);
    float specFill = pow(max(dot(N, halfFill), 0.0), 36.0);

    float fresnel = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 2.35);

    vec3 cyan = vec3(0.220, 0.741, 0.973);
    vec3 teal = vec3(0.176, 0.831, 0.749);
    vec3 indigo = vec3(0.506, 0.549, 0.973);

    float band = 0.5 + 0.5 * sin(vLocalPos.y * 1.55 + vLocalPos.x * 1.15 + uTime * 0.65);
    float band2 = 0.5 + 0.5 * cos(vLocalPos.z * 1.4 - uTime * 0.45);
    vec3 iridescence = mix(mix(cyan, teal, band), indigo, band2 * 0.6);

    vec3 darkCore = vec3(0.032, 0.052, 0.115);
    vec3 lightCore = vec3(0.11, 0.17, 0.30);
    vec3 baseCore = mix(lightCore, darkCore, uDark);

    vec3 darkBodyTint = vec3(0.08, 0.16, 0.28);
    vec3 lightBodyTint = vec3(0.16, 0.30, 0.52);
    vec3 bodyShade = mix(lightBodyTint, darkBodyTint, uDark);

    vec3 col = baseCore + bodyShade * (diffKey * 0.68 + diffFill * 0.34);
    col += iridescence * (fresnel * mix(0.95, 1.18, uDark) + diffFill * 0.22);
    col += mix(vec3(0.95, 0.98, 1.0), cyan, 0.36) * (specKey * 1.05 + specFill * 0.42);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const PARTICLE_VERTEX = /* glsl */ `
  attribute float aScale;
  attribute float aColorMix;

  varying float vColorMix;

  void main() {
    vColorMix = aColorMix;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aScale * (44.0 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
  uniform float uDark;
  varying float vColorMix;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float alpha = smoothstep(0.5, 0.08, dist) * mix(0.68, 0.88, uDark);
    vec3 cyan = vec3(0.220, 0.741, 0.973);
    vec3 teal = vec3(0.176, 0.831, 0.749);
    vec3 indigo = vec3(0.506, 0.549, 0.973);

    vec3 col = vColorMix < 0.5
      ? mix(cyan, teal, vColorMix * 2.0)
      : mix(teal, indigo, (vColorMix - 0.5) * 2.0);

    gl_FragColor = vec4(col, alpha);
  }
`;

export default function HeroCanvas3D({
  onReady,
  onFallback,
}: {
  onReady: () => void;
  onFallback: () => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      onFallback();
      return;
    }

    const canvas = renderer.domElement;
    canvas.setAttribute("data-testid", "hero-3d-canvas");
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    host.appendChild(canvas);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 40);
    camera.position.set(0, 0, 5.95);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const isDark = () =>
      document.documentElement.classList.contains("dark") ? 1 : 0;

    // 1. Sculpted Torus-Knot Core
    const knotGeometry = new THREE.TorusKnotGeometry(1.06, 0.31, 220, 48, 2, 3);
    const knotUniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uDark: { value: isDark() },
    };
    const knotMaterial = new THREE.ShaderMaterial({
      vertexShader: KNOT_VERTEX,
      fragmentShader: KNOT_FRAGMENT,
      uniforms: knotUniforms,
    });
    const knotMesh = new THREE.Mesh(knotGeometry, knotMaterial);
    rootGroup.add(knotMesh);

    // 2. Orbital Luminous Rings
    const ring1Geom = new THREE.TorusGeometry(2.08, 0.014, 16, 140);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: isDark() ? 0.38 : 0.42,
    });
    const ring1 = new THREE.Mesh(ring1Geom, ring1Mat);
    ring1.rotation.set(Math.PI * 0.36, Math.PI * 0.18, 0);
    rootGroup.add(ring1);

    const ring2Geom = new THREE.TorusGeometry(2.38, 0.01, 16, 140);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: isDark() ? 0.3 : 0.34,
    });
    const ring2 = new THREE.Mesh(ring2Geom, ring2Mat);
    ring2.rotation.set(-Math.PI * 0.28, -Math.PI * 0.22, Math.PI * 0.15);
    rootGroup.add(ring2);

    // 3. Particle Constellation
    const count = 200;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const mixes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // Deterministic Fibonacci-sphere distribution + subtle radial jitter
      const t = (i + 0.5) / count;
      const phi = Math.acos(1 - 2 * t);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 1.85 + ((i * 37) % 100) / 85;
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
      scales[i] = 0.65 + ((i * 19) % 10) * 0.14;
      mixes[i] = (i % 17) / 16;
    }
    const particleGeom = new THREE.BufferGeometry();
    particleGeom.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3),
    );
    particleGeom.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    particleGeom.setAttribute("aColorMix", new THREE.BufferAttribute(mixes, 1));
    const particleUniforms = { uDark: { value: isDark() } };
    const particleMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      uniforms: particleUniforms,
      transparent: true,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeom, particleMat);
    rootGroup.add(particles);

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    const themeObserver = new MutationObserver(() => {
      const dark = isDark();
      knotUniforms.uDark.value = dark;
      particleUniforms.uDark.value = dark;
      ring1Mat.opacity = dark ? 0.38 : 0.42;
      ring2Mat.opacity = dark ? 0.3 : 0.34;
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // Pointer parallax & drag-to-orbit
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let dragRotX = 0;
    let dragRotY = 0;
    let velX = 0;
    let velY = 0;
    let dragging = false;
    let lastClientX = 0;
    let lastClientY = 0;

    const onWindowPointerMove = (event: PointerEvent) => {
      pointerX = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerY = -((event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);

      if (dragging) {
        const dx = event.clientX - lastClientX;
        const dy = event.clientY - lastClientY;
        velY = dx * 0.008;
        velX = dy * 0.008;
        dragRotY += velY;
        dragRotX += velX;
        lastClientX = event.clientX;
        lastClientY = event.clientY;
      }
    };

    const onHostPointerDown = (event: PointerEvent) => {
      dragging = true;
      lastClientX = event.clientX;
      lastClientY = event.clientY;
      host.setPointerCapture?.(event.pointerId);
    };

    const onPointerUp = () => {
      dragging = false;
    };

    window.addEventListener("pointermove", onWindowPointerMove, {
      passive: true,
    });
    host.addEventListener("pointerdown", onHostPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    let inView = true;
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        inView = entry?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(host);

    let disposed = false;
    let notifiedReady = false;
    let rafId = 0;
    let elapsed = 0;
    let prevTime = performance.now();

    const onContextLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(rafId);
      onFallback();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    const tick = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);

      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      if (document.hidden || !inView) return;

      elapsed += dt;
      smoothX += (pointerX - smoothX) * 0.06;
      smoothY += (pointerY - smoothY) * 0.06;

      if (!dragging) {
        dragRotX += velX;
        dragRotY += velY;
        velX *= 0.94;
        velY *= 0.94;
      }

      knotUniforms.uTime.value = elapsed;
      knotUniforms.uPointer.value.set(smoothX, smoothY);

      knotMesh.rotation.y = elapsed * 0.24 + smoothX * 0.35 + dragRotY;
      knotMesh.rotation.x = Math.sin(elapsed * 0.28) * 0.16 - smoothY * 0.24 + dragRotX;

      ring1.rotation.z = elapsed * 0.18;
      ring1.rotation.y = Math.PI * 0.18 + smoothX * 0.18;
      ring2.rotation.z = -elapsed * 0.14;
      ring2.rotation.x = -Math.PI * 0.28 - smoothY * 0.15;

      particles.rotation.y = -elapsed * 0.06 + smoothX * 0.08;
      particles.rotation.x = smoothY * 0.06;

      renderer.render(scene, camera);

      if (!notifiedReady) {
        notifiedReady = true;
        onReady();
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onWindowPointerMove);
      host.removeEventListener("pointerdown", onHostPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("webglcontextlost", onContextLost);

      knotGeometry.dispose();
      knotMaterial.dispose();
      ring1Geom.dispose();
      ring1Mat.dispose();
      ring2Geom.dispose();
      ring2Mat.dispose();
      particleGeom.dispose();
      particleMat.dispose();
      renderer.dispose();

      if (canvas.parentNode === host) {
        host.removeChild(canvas);
      }
    };
  }, [onFallback, onReady]);

  return <div ref={hostRef} className="hero-3d-host" />;
}
