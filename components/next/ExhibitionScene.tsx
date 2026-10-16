"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { loadStudioLighting } from "./studio-lighting";
import { createRenderBudget } from "./render-budget";
import {
  createExhibitionModel,
  type ExhibitionModel,
} from "./ExhibitionModels";
import { exhibitionGround, type ExhibitionKind } from "./exhibition-types";

export default function ExhibitionScene({
  kind = "identity",
  onReady,
  onError,
}: {
  kind?: ExhibitionKind;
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
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch (error) {
      console.warn(
        "The 3D exhibition is unavailable; retaining the rendered still.",
        error,
      );
      onError();
      return;
    }
    let pixelRatio = Math.min(devicePixelRatio, 1.5);
    const budget = createRenderBudget(pixelRatio);
    renderer.setPixelRatio(pixelRatio);
    renderer.transmissionResolutionScale = 0.5;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    const canvas = renderer.domElement;
    canvas.dataset.testid =
      kind === "identity" ? "studio-canvas" : `canvas-${kind}`;
    canvas.dataset.frame = "0";
    canvas.dataset.kind = kind;
    canvas.dataset.pixelRatio = pixelRatio.toFixed(2);
    element.appendChild(canvas);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(exhibitionGround[kind]);
    const camera = new THREE.OrthographicCamera(-7, 7, 4, -4, 0.1, 80);
    let environmentMap: THREE.DataTexture | undefined;
    scene.environmentIntensity = 0.75;
    let disposed = false,
      loaded = 0,
      visible = true,
      frame = 0,
      count = 0;
    let previous = 0,
      announced = false,
      elapsed = 0;
    let pointerX = 0,
      pointerY = 0,
      targetProgress = 0,
      progress = 0;
    const dialogs = Array.from(
      document.querySelectorAll<HTMLDialogElement>("dialog"),
    );
    let modalOpen = dialogs.some((dialog) => dialog.open);
    const pivot = new THREE.Group();
    scene.add(pivot);
    const fail = (error: unknown) => {
      if (disposed) return;
      console.warn(
        "The exhibition artwork could not load; retaining its still.",
        error,
      );
      onError();
    };
    let model: ExhibitionModel;
    try {
      model = createExhibitionModel(
        kind,
        () => {
          loaded++;
          wake();
        },
        fail,
      );
    } catch (error) {
      environmentMap?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      fail(error);
      return;
    }
    pivot.add(model.root);
    const bounds = new THREE.Box3().setFromObject(model.root);
    const center = bounds.getCenter(new THREE.Vector3());
    model.root.position.sub(center);
    camera.position.copy(model.direction);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const dark = kind === "identity" || kind === "proof";
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(70, 70),
      new THREE.ShadowMaterial({ opacity: dark ? 0.26 : 0.18 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = bounds.min.y - center.y - 0.35;
    floor.receiveShadow = true;
    scene.add(floor);
    scene.add(new THREE.HemisphereLight("#eef7ff", "#39454a", 0.9));
    const key = new THREE.DirectionalLight("#fff7ec", 2.2);
    key.position.set(-5, 10, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -10;
    key.shadow.camera.right = 10;
    key.shadow.camera.top = 10;
    key.shadow.camera.bottom = -10;
    key.shadow.normalBias = 0.04;
    key.shadow.radius = 4;
    key.shadow.bias = -0.0003;
    scene.add(key);
    const rim = new THREE.DirectionalLight(
      dark ? "#83d7ec" : "#ffffff",
      dark ? 2.2 : 1.6,
    );
    rim.position.set(5, 4, -7);
    scene.add(rim);
    const warm = new THREE.DirectionalLight("#ff9d71", dark ? 0.7 : 0.4);
    warm.position.set(6, -1, 4);
    scene.add(warm);
    const projected = new THREE.Box3();
    model.root.updateMatrixWorld(true);
    // Fit actual mesh extents in camera space, not the empty corners of a world AABB.
    model.root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      if (object instanceof THREE.InstancedMesh) object.computeBoundingBox();
      else object.geometry.computeBoundingBox();
      const box =
        object instanceof THREE.InstancedMesh
          ? object.boundingBox
          : object.geometry.boundingBox;
      if (!box) return;
      for (const x of [box.min.x, box.max.x])
        for (const y of [box.min.y, box.max.y])
          for (const z of [box.min.z, box.max.z])
            projected.expandByPoint(
              new THREE.Vector3(x, y, z)
                .applyMatrix4(object.matrixWorld)
                .applyMatrix4(camera.matrixWorldInverse),
            );
    });
    const size = projected.getSize(new THREE.Vector3());
    const projectedCenter = projected.getCenter(new THREE.Vector3());
    function resetFrameClock() {
      previous = 0;
      budget.reset();
    }
    function resize() {
      const { width, height } = element!.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height);
      const halfHeight = (7 * height) / width;
      camera.left = projectedCenter.x - 7;
      camera.right = projectedCenter.x + 7;
      camera.top = projectedCenter.y + halfHeight;
      camera.bottom = projectedCenter.y - halfHeight;
      camera.zoom =
        Math.min(14 / (size.x + 0.8), (halfHeight * 2) / (size.y + 0.7)) * 0.95;
      camera.updateProjectionMatrix();
      updateScroll();
      wake();
    }
    function draw(now: number) {
      frame = 0;
      if (disposed || !visible || document.hidden || modalOpen) {
        canvas.dataset.rendering = "false";
        resetFrameClock();
        return;
      }
      if (!environmentMap || loaded !== model.assets) {
        resetFrameClock();
        return;
      }
      frame = requestAnimationFrame(draw);
      if (previous && now - previous < 1000 / 40) return;
      if (previous) {
        const nextRatio = budget.sample(now - previous);
        if (nextRatio !== pixelRatio) {
          pixelRatio = nextRatio;
          renderer.setPixelRatio(pixelRatio);
          canvas.dataset.pixelRatio = pixelRatio.toFixed(2);
        }
      }
      elapsed += previous ? Math.min((now - previous) / 1000, 0.1) : 1 / 40;
      previous = now;
      const entrance = Math.pow(1 - Math.min(elapsed / 2, 1), 3);
      progress += (targetProgress - progress) * 0.07;
      pivot.rotation.y += (pointerX * 0.12 - pivot.rotation.y) * 0.05;
      pivot.rotation.x += (pointerY * 0.055 - pivot.rotation.x) * 0.05;
      model.animate(elapsed, progress, entrance);
      renderer.render(scene, camera);
      canvas.dataset.rendering = "true";
      canvas.dataset.frame = String(++count);
      canvas.dataset.drawCalls = String(renderer.info.render.calls);
      canvas.dataset.triangles = String(renderer.info.render.triangles);
      canvas.dataset.progress = progress.toFixed(3);
      if (loaded === model.assets && !announced) {
        announced = true;
        onReady();
      }
    }
    function wake() {
      if (!frame && !disposed && visible && !document.hidden && !modalOpen)
        frame = requestAnimationFrame(draw);
    }
    function pointer(event: PointerEvent) {
      const rect = element!.getBoundingClientRect();
      pointerX = THREE.MathUtils.clamp(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -1,
        1,
      );
      pointerY = THREE.MathUtils.clamp(
        ((event.clientY - rect.top) / rect.height) * 2 - 1,
        -1,
        1,
      );
    }
    function updateScroll() {
      const rect = element!.getBoundingClientRect();
      targetProgress = THREE.MathUtils.clamp(
        (innerHeight - rect.top) / (innerHeight + rect.height),
        0,
        1,
      );
    }
    function visibility() {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        resetFrameClock();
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
        resetFrameClock();
        canvas.dataset.rendering = "false";
      }
    });
    intersection.observe(element);
    const modalObserver = new MutationObserver(() => {
      modalOpen = dialogs.some((dialog) => dialog.open);
      if (modalOpen) {
        cancelAnimationFrame(frame);
        frame = 0;
        resetFrameClock();
        canvas.dataset.rendering = "false";
      } else wake();
    });
    dialogs.forEach((dialog) =>
      modalObserver.observe(dialog, {
        attributes: true,
        attributeFilter: ["open"],
      }),
    );
    window.addEventListener("pointermove", pointer, { passive: true });
    window.addEventListener("scroll", updateScroll, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    canvas.addEventListener("webglcontextlost", lost);
    loadStudioLighting()
      .then((texture) => {
        if (disposed) {
          texture.dispose();
          return;
        }
        environmentMap = texture;
        scene.environment = texture;
        wake();
      })
      .catch(fail);
    resize();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersection.disconnect();
      modalObserver.disconnect();
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("scroll", updateScroll);
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("webglcontextlost", lost);
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>(
        model.root.userData.ownedMaterials,
      );
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          if (object instanceof THREE.InstancedMesh) object.dispose();
          geometries.add(object.geometry);
          (Array.isArray(object.material)
            ? object.material
            : [object.material]
          ).forEach((material) => materials.add(material));
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      model.textures.forEach((texture) => texture.dispose());
      environmentMap?.dispose();
      key.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [kind, onReady, onError]);
  return <div className="field-renderer" ref={host} />;
}
