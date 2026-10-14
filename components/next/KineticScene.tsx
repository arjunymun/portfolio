"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

function ribbonGeometry() {
  const positions: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  const steps = 180;
  const strips = 8;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    for (let j = 0; j <= strips; j++) {
      const v = (j / strips - 0.5) * 1.05;
      positions.push(
        (2.85 + v * Math.cos(t / 2)) * Math.cos(t),
        (2.85 + v * Math.cos(t / 2)) * Math.sin(t) * 0.53,
        v * Math.sin(t / 2) + Math.sin(t * 2) * 0.58,
      );
      uv.push(i / steps, j / strips);
      if (i < steps && j < strips) {
        const a = i * (strips + 1) + j;
        indices.push(
          a,
          a + strips + 1,
          a + 1,
          a + 1,
          a + strips + 1,
          a + strips + 2,
        );
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const normal = geometry.getAttribute("normal");
  const volumePositions: number[] = [];
  const volumeUv: number[] = [];
  const vertices = positions.length / 3;
  for (const side of [1, -1]) {
    for (let i = 0; i < vertices; i++) {
      volumePositions.push(
        positions[i * 3] + normal.getX(i) * 0.035 * side,
        positions[i * 3 + 1] + normal.getY(i) * 0.035 * side,
        positions[i * 3 + 2] + normal.getZ(i) * 0.035 * side,
      );
      volumeUv.push(uv[i * 2], uv[i * 2 + 1]);
    }
  }
  const volumeIndices = [...indices];
  for (let i = 0; i < indices.length; i += 3)
    volumeIndices.push(
      indices[i + 2] + vertices,
      indices[i + 1] + vertices,
      indices[i] + vertices,
    );
  const surfaceCount = volumeIndices.length;
  for (let i = 0; i < steps; i++) {
    for (const edge of [0, strips]) {
      const a = i * (strips + 1) + edge;
      const b = a + strips + 1;
      volumeIndices.push(a, b, a + vertices, b, b + vertices, a + vertices);
    }
  }
  const volume = new THREE.BufferGeometry();
  volume.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(volumePositions, 3),
  );
  volume.setAttribute("uv", new THREE.Float32BufferAttribute(volumeUv, 2));
  volume.setIndex(volumeIndices);
  volume.addGroup(0, surfaceCount, 0);
  volume.addGroup(surfaceCount, volumeIndices.length - surfaceCount, 1);
  volume.computeVertexNormals();
  geometry.dispose();
  return volume;
}

export default function KineticScene({
  onReady,
  onError,
}: {
  onReady: () => void;
  onError: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch (error) {
      console.warn(
        "The motion artwork is unavailable; keeping the static composition.",
        error,
      );
      onError();
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const canvas = renderer.domElement;
    canvas.dataset.testid = "studio-canvas";
    canvas.dataset.frame = "0";
    element.appendChild(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-7, 7, 4, -4, 0.1, 40);
    camera.position.set(0, 0, 12);
    const environment = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environmentMap = pmrem.fromScene(environment, 0.035);
    scene.environment = environmentMap.texture;
    environment.dispose();
    pmrem.dispose();
    const root = new THREE.Group();
    scene.add(root);
    const band = new THREE.Mesh(ribbonGeometry(), [
      new THREE.MeshPhysicalMaterial({
        color: "#c7f21f",
        metalness: 0.52,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.18,
        side: THREE.DoubleSide,
      }),
      new THREE.MeshStandardMaterial({
        color: "#98a5ab",
        metalness: 0.95,
        roughness: 0.18,
        side: THREE.DoubleSide,
      }),
    ]);
    band.rotation.set(-0.28, 0.22, -0.24);
    root.add(band);
    const textures: THREE.Texture[] = [];
    const panels: THREE.Group[] = [];
    let loaded = 0;
    let disposed = false;
    let visible = true;
    let frame = 0;
    let count = 0;
    let previous = 0;
    let announced = false;
    let pointerX = 0;
    let pointerY = 0;
    let scroll = 0;
    let baseX = 1;
    let baseY = -0.3;
    const start = performance.now();
    const loader = new THREE.TextureLoader();
    function panel(
      src: string,
      width: number,
      height: number,
      x: number,
      y: number,
      z: number,
      rz: number,
    ) {
      const group = new THREE.Group();
      group.position.set(x, y, z);
      group.rotation.set(-0.04, -0.16, rz);
      group.userData.y = y;
      group.userData.z = z;
      const frameMesh = new THREE.Mesh(
        new RoundedBoxGeometry(width + 0.1, height + 0.1, 0.13, 3, 0.055),
        new THREE.MeshStandardMaterial({
          color: "#d4ded5",
          metalness: 0.8,
          roughness: 0.22,
        }),
      );
      frameMesh.castShadow = true;
      group.add(frameMesh);
      const texture = loader.load(
        src,
        () => {
          loaded++;
          wake();
        },
        undefined,
        (error) => {
          if (disposed) return;
          console.warn(
            "A project texture could not load; retaining the static artwork.",
            error,
          );
          onError();
        },
      );
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(
        renderer.capabilities.getMaxAnisotropy(),
        4,
      );
      textures.push(texture);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
      );
      screen.position.z = 0.074;
      group.add(screen);
      root.add(group);
      panels.push(group);
    }
    panel("/studio/draftlens-report.webp", 2.65, 1.84, -1.52, 0.6, -0.4, 0.13);
    panel(
      "/studio/sideout-customer.webp",
      4.05,
      2.69,
      1.05,
      -0.12,
      0.65,
      -0.08,
    );
    panel(
      "/studio/sideout-wallet-value.webp",
      2.2,
      0.554,
      2.58,
      -0.98,
      1.1,
      0.07,
    );
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 20),
      new THREE.ShadowMaterial({ opacity: 0.12 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.45;
    floor.receiveShadow = true;
    scene.add(floor);
    scene.add(new THREE.HemisphereLight("#ffffff", "#728377", 2.5));
    const key = new THREE.SpotLight("#ffffff", 170, 35, 0.6, 0.9, 1.3);
    key.position.set(-4, 8, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.001;
    scene.add(key);
    const rim = new THREE.DirectionalLight("#ffffff", 3.5);
    rim.position.set(5, 3, -3);
    scene.add(rim);
    const modelBounds = new THREE.Box3().setFromObject(root);
    const modelSize = modelBounds.getSize(new THREE.Vector3());
    const modelCenter = modelBounds.getCenter(new THREE.Vector3());
    function resize() {
      const { width, height } = element!.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height);
      const halfHeight = (7 * height) / width;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.updateProjectionMatrix();
      // Frame the artwork inside the space left by real text, including text zoom.
      const bounds = element!.getBoundingClientRect();
      const hero = element!.closest("section");
      const title = hero?.querySelector("h1")?.getBoundingClientRect();
      const copy = hero?.querySelector(".hero-copy")?.getBoundingClientRect();
      const aside = hero?.querySelector(".hero-aside")?.getBoundingClientRect();
      const left = 24;
      const top = Math.max(20, (title?.bottom ?? bounds.top) - bounds.top + 16);
      const right = width - 24;
      const bottom = Math.max(
        top + 90,
        Math.min(copy?.top ?? bounds.bottom, aside?.top ?? bounds.bottom) -
          bounds.top -
          20,
      );
      const pixelsPerUnit = width / 14;
      const scale = Math.min(
        (right - left) / ((modelSize.x + 0.25) * pixelsPerUnit),
        (bottom - top) / ((modelSize.y + 0.35) * pixelsPerUnit),
        1.3,
      );
      baseX = ((left + right) / 2 / width - 0.5) * 14 - modelCenter.x * scale;
      baseY =
        (0.5 - (top + bottom) / 2 / height) * halfHeight * 2 -
        modelCenter.y * scale;
      root.scale.setScalar(scale);
      floor.position.y = baseY - scale * 2.45;
      wake();
    }
    function draw(now: number) {
      frame = 0;
      if (disposed || !visible || document.hidden) {
        canvas.dataset.rendering = "false";
        return;
      }
      frame = requestAnimationFrame(draw);
      if (now - previous < 1000 / 30) return;
      previous = now;
      const elapsed = (now - start) / 1000;
      const entrance = Math.pow(1 - Math.min(elapsed / 1.6, 1), 3);
      root.position.set(baseX, baseY, 0);
      root.rotation.y +=
        (pointerX * 0.05 + scroll * 0.12 - root.rotation.y) * 0.06;
      root.rotation.x += (pointerY * 0.04 - root.rotation.x) * 0.06;
      band.rotation.z = -0.24 + Math.sin(elapsed * 0.36) * 0.045;
      band.rotation.y = 0.22 + Math.sin(elapsed * 0.27) * 0.07;
      panels.forEach((item, i) => {
        item.position.y =
          item.userData.y + Math.sin(elapsed * 0.5 + i * 1.5) * 0.055;
        item.position.z = item.userData.z + entrance * (i + 1) * 0.35;
      });
      renderer.render(scene, camera);
      canvas.dataset.rendering = "true";
      canvas.dataset.frame = String(++count);
      if (loaded === 3 && !announced) {
        announced = true;
        onReady();
      }
    }
    function wake() {
      if (!frame && !disposed && visible && !document.hidden)
        frame = requestAnimationFrame(draw);
    }
    function pointer(event: PointerEvent) {
      pointerX = THREE.MathUtils.clamp(
        (event.clientX / innerWidth) * 2 - 1,
        -1,
        1,
      );
      pointerY = THREE.MathUtils.clamp(
        (event.clientY / innerHeight) * 2 - 1,
        -1,
        1,
      );
    }
    function updateScroll() {
      scroll = Math.min(scrollY / innerHeight, 1);
    }
    function visibility() {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        canvas.dataset.rendering = "false";
      } else wake();
    }
    function lost(event: Event) {
      event.preventDefault();
      onError();
    }
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(element);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
        canvas.dataset.rendering = "false";
      }
    });
    intersection.observe(element);
    window.addEventListener("pointermove", pointer, { passive: true });
    window.addEventListener("scroll", updateScroll, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    canvas.addEventListener("webglcontextlost", lost);
    resize();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("scroll", updateScroll);
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("webglcontextlost", lost);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      textures.forEach((texture) => texture.dispose());
      environmentMap.dispose();
      key.shadow.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [onReady, onError]);
  return <div className="field-renderer" ref={host} />;
}
