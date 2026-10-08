"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export default function StudioScene({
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
    let disposed = false;
    let frame = 0;
    let visible = true;
    let pointerX = 0;
    let pointerY = 0;
    let scroll = 0;
    let settledFrames = 0;
    let texturesReady = 0;
    let reportedReady = false;
    let start = 0;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch (error) {
      console.warn(
        "Studio scene unavailable; retaining the static composition.",
        error,
      );
      onError();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.dataset.testid = "studio-canvas";
    element.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
    camera.position.set(0, 0.5, 12);
    camera.lookAt(0, 0, 0);
    const environment = new RoomEnvironment();
    // Narrow studio softboxes create readable reflections on the machined edges.
    for (const [width, height, x, y, z] of [
      [7, 0.8, 0, 5, 5],
      [1.2, 5, -5, 1, 3],
      [2.5, 3, 5, 3, -3],
    ]) {
      const softbox = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color("#ffffff").multiplyScalar(3),
          side: THREE.DoubleSide,
        }),
      );
      softbox.position.set(x, y, z);
      softbox.lookAt(0, 0, 0);
      environment.add(softbox);
    }
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environmentMap = pmrem.fromScene(environment, 0.04);
    scene.environment = environmentMap.texture;
    environment.dispose();
    pmrem.dispose();
    const root = new THREE.Group();
    scene.add(root);
    const metal = new THREE.MeshPhysicalMaterial({
      color: "#a9afb4",
      metalness: 0.96,
      roughness: 0.27,
      clearcoat: 0.25,
      clearcoatRoughness: 0.3,
    });
    const rim = new THREE.MeshStandardMaterial({
      color: "#e3e7e9",
      metalness: 1,
      roughness: 0.18,
    });
    const bezel = new THREE.MeshPhysicalMaterial({
      color: "#111315",
      roughness: 0.2,
      metalness: 0.3,
      clearcoat: 0.65,
      clearcoatRoughness: 0.16,
    });
    const plinthMaterial = new THREE.MeshStandardMaterial({
      color: "#34383b",
      metalness: 0.65,
      roughness: 0.42,
    });
    const loader = new THREE.TextureLoader();
    const textures: THREE.Texture[] = [];
    const assemblyLayers: Array<{
      mesh: THREE.Mesh;
      restingZ: number;
      travel: number;
    }> = [];

    const grainData = new Uint8Array(64 * 64 * 4);
    for (let y = 0; y < 64; y += 1) {
      for (let x = 0; x < 64; x += 1) {
        const offset = (y * 64 + x) * 4;
        const value = 185 + ((y * 37 + (x % 3) * 5) % 70);
        grainData.set([value, value, value, 255], offset);
      }
    }
    const brushedRoughness = new THREE.DataTexture(grainData, 64, 64);
    brushedRoughness.wrapS = brushedRoughness.wrapT = THREE.RepeatWrapping;
    brushedRoughness.repeat.set(2, 12);
    brushedRoughness.needsUpdate = true;
    metal.roughnessMap = brushedRoughness;
    textures.push(brushedRoughness);

    function box(
      width: number,
      height: number,
      depth: number,
      radius: number,
      material: THREE.Material,
    ) {
      const mesh = new THREE.Mesh(
        new RoundedBoxGeometry(width, height, depth, 3, radius),
        material,
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    }
    function display(
      width: number,
      height: number,
      image: string,
      color: string,
    ) {
      const group = new THREE.Group();
      group.add(box(width + 0.16, height + 0.24, 0.13, 0.065, metal));
      const edge = box(width + 0.1, height + 0.18, 0.055, 0.035, rim);
      edge.position.z = 0.075;
      group.add(edge);
      assemblyLayers.push({ mesh: edge, restingZ: 0.075, travel: 0.16 });
      const surround = box(width + 0.025, height + 0.06, 0.035, 0.02, bezel);
      surround.position.z = 0.112;
      group.add(surround);
      assemblyLayers.push({ mesh: surround, restingZ: 0.112, travel: 0.26 });
      const screenMaterial = new THREE.MeshBasicMaterial({
        color: "#202722",
        toneMapped: false,
      });
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        screenMaterial,
      );
      screen.position.z = 0.135;
      group.add(screen);
      assemblyLayers.push({ mesh: screen, restingZ: 0.135, travel: 0.38 });
      const texture = loader.load(
        image,
        (loaded) => {
          if (disposed) {
            loaded.dispose();
            return;
          }
          loaded.colorSpace = THREE.SRGBColorSpace;
          loaded.anisotropy = Math.min(
            8,
            renderer.capabilities.getMaxAnisotropy(),
          );
          screenMaterial.color.set("#ffffff");
          screenMaterial.map = loaded;
          screenMaterial.needsUpdate = true;
          texturesReady += 1;
          if (texturesReady === 2) start = performance.now();
          wake();
        },
        undefined,
        (error) => {
          if (!disposed) {
            console.warn("Studio screen texture failed to load.", error);
            onError();
          }
        },
      );
      textures.push(texture);
      const indicator = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.012, 0.012),
        new THREE.MeshBasicMaterial({ color, toneMapped: false }),
      );
      indicator.position.set(-width / 2 + 0.3, -height / 2 - 0.075, 0.148);
      group.add(indicator);
      assemblyLayers.push({ mesh: indicator, restingZ: 0.148, travel: 0.38 });
      return group;
    }
    const primary = display(
      4.8,
      3.18,
      "/studio/sideout-customer.webp",
      "#74d8a1",
    );
    primary.position.set(-0.15, -0.54, 0.68);
    primary.rotation.set(-0.04, -0.18, -0.045);
    root.add(primary);
    const secondary = display(
      3.5,
      2.43,
      "/studio/draftlens-report.webp",
      "#f7bc69",
    );
    secondary.position.set(1.48, 0.92, -0.82);
    secondary.rotation.set(0.03, -0.3, 0.085);
    root.add(secondary);
    const pedestal = box(5.8, 0.24, 3.15, 0.055, plinthMaterial);
    pedestal.position.set(0.1, -2.6, 0.1);
    root.add(pedestal);
    const pedestalEdge = box(5.82, 0.035, 3.17, 0.015, metal);
    pedestalEdge.position.set(0.1, -2.46, 0.1);
    root.add(pedestalEdge);
    for (const x of [-2.12, 2.32]) {
      const foot = box(0.4, 0.13, 2.6, 0.025, bezel);
      foot.position.set(x, -2.79, 0.1);
      root.add(foot);
    }
    for (let i = 0; i < 18; i += 1) {
      const groove = box(0.018, 0.13, 0.014, 0.003, bezel);
      groove.position.set(1.28 + i * 0.065, -2.6, 1.68);
      root.add(groove);
    }
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 60),
      new THREE.ShadowMaterial({ color: "#000000", opacity: 0.28 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.86;
    floor.receiveShadow = true;
    scene.add(floor);
    scene.add(new THREE.HemisphereLight("#ffffff", "#292b31", 1));
    const key = new THREE.SpotLight("#f5f7ff", 220, 30, Math.PI / 5, 0.85, 1.6);
    key.position.set(-3, 7, 6);
    key.target.position.set(2, -1, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.001;
    scene.add(key, key.target);
    const fill = new THREE.DirectionalLight("#d4dde7", 2.1);
    fill.position.set(8, 3, -2);
    scene.add(fill);
    const back = new THREE.DirectionalLight("#ffe6c7", 1.1);
    back.position.set(-3, 2, -4);
    scene.add(back);

    let rootX = 0;
    let rootY = 0;
    function resize() {
      const { width, height } = element!.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const halfWidth =
        Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 12 * camera.aspect;
      rootX = width >= 1100 ? halfWidth * 0.46 : -0.45;
      rootY = width >= 1100 ? -0.38 : 0;
      root.scale.setScalar(
        width >= 1100 ? Math.min(0.94, camera.aspect / 1.8) : 0.9,
      );
      floor.position.y = rootY - root.scale.y * 2.87;
      wake();
    }
    function draw(now: number) {
      frame = 0;
      if (disposed || !visible || document.hidden) return;
      const intro = start ? Math.min((now - start) / 1800, 1) : 0;
      const ease = 1 - Math.pow(1 - intro, 3);
      root.position.set(rootX, rootY - (1 - ease) * 0.55, 0);
      const targetX = pointerY * 0.052;
      const targetY = THREE.MathUtils.clamp(
        pointerX * 0.042 + scroll * 0.01,
        -0.052,
        0.052,
      );
      root.rotation.x += (targetX - root.rotation.x) * 0.07;
      root.rotation.y += (targetY - root.rotation.y) * 0.07;
      primary.rotation.y = -0.18 - (1 - ease) * 0.25;
      const secondaryIntro = start
        ? THREE.MathUtils.clamp((now - start - 120) / 1680, 0, 1)
        : 0;
      const secondaryEase = 1 - Math.pow(1 - secondaryIntro, 3);
      secondary.position.y = 0.92 + (1 - secondaryEase) * 0.42;
      secondary.rotation.y = -0.3 + (1 - secondaryEase) * 0.18;
      assemblyLayers.forEach(({ mesh, restingZ, travel }) => {
        mesh.position.z = restingZ + (1 - ease) * travel;
      });
      key.intensity = 145 + ease * 75;
      camera.position.y = 0.5 + scroll * 0.18;
      camera.lookAt(0, -scroll * 0.1, 0);
      renderer.render(scene, camera);
      if (texturesReady === 2 && !reportedReady) {
        reportedReady = true;
        onReady();
      }
      const moving =
        Math.abs(targetX - root.rotation.x) +
          Math.abs(targetY - root.rotation.y) >
        0.0001;
      settledFrames =
        moving || (texturesReady === 2 && intro < 1) ? 0 : settledFrames + 1;
      if (settledFrames < 3) frame = requestAnimationFrame(draw);
    }
    function wake() {
      settledFrames = 0;
      if (!frame && !disposed && visible && !document.hidden)
        frame = requestAnimationFrame(draw);
    }
    function pointer(event: PointerEvent) {
      pointerX = THREE.MathUtils.clamp(
        (event.clientX / window.innerWidth) * 2 - 1,
        -1,
        1,
      );
      pointerY = THREE.MathUtils.clamp(
        (event.clientY / window.innerHeight) * 2 - 1,
        -1,
        1,
      );
      wake();
    }
    function updateScroll() {
      scroll = Math.min(window.scrollY / 900, 1);
      wake();
    }
    function visibility() {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else wake();
    }
    function lost(event: Event) {
      event.preventDefault();
      onError();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    intersection.observe(element);
    window.addEventListener("pointermove", pointer, { passive: true });
    window.addEventListener("scroll", updateScroll, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    renderer.domElement.addEventListener("webglcontextlost", lost);
    resize();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("scroll", updateScroll);
      document.removeEventListener("visibilitychange", visibility);
      renderer.domElement.removeEventListener("webglcontextlost", lost);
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
      renderer.domElement.remove();
    };
  }, [onReady, onError]);
  return <div className="studio-renderer" ref={host} />;
}
