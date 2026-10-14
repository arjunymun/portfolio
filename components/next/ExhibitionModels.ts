import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { ExhibitionKind } from "./exhibition-types";

export interface ExhibitionModel {
  root: THREE.Group;
  textures: THREE.Texture[];
  assets: number;
  direction: THREE.Vector3;
  animate: (time: number, progress: number, entrance: number) => void;
}

export function createExhibitionModel(
  kind: ExhibitionKind,
  onAsset: () => void,
  onError: (error: unknown) => void,
): ExhibitionModel {
  const root = new THREE.Group();
  const textures: THREE.Texture[] = [];
  let assets = 0;
  const loader = new THREE.TextureLoader();
  const grain = new Uint8Array(256 * 512 * 4);
  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 256; x++) {
      const offset = (y * 256 + x) * 4;
      const value = 118 + ((y * 73) % 61) + ((x * 17 + y * 31) % 13);
      grain[offset] = grain[offset + 1] = grain[offset + 2] = value;
      grain[offset + 3] = 255;
    }
  }
  const brushed = new THREE.DataTexture(grain, 256, 512);
  brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping;
  brushed.repeat.set(2, 2);
  brushed.minFilter = THREE.LinearMipmapLinearFilter;
  brushed.generateMipmaps = true;
  brushed.anisotropy = 4;
  brushed.needsUpdate = true;
  textures.push(brushed);
  const chrome = new THREE.MeshPhysicalMaterial({
    color: "#cbd6dc",
    metalness: 1,
    roughness: 0.3,
    roughnessMap: brushed,
    bumpMap: brushed,
    bumpScale: 0.006,
    anisotropy: 0.65,
    clearcoat: 0.4,
    clearcoatRoughness: 0.23,
  });
  const ceramic = new THREE.MeshPhysicalMaterial({
    color: "#f1f4ef",
    metalness: 0.12,
    roughness: 0.28,
    clearcoat: 0.7,
  });
  const graphite = new THREE.MeshStandardMaterial({
    color: "#19272c",
    metalness: 0.72,
    roughness: 0.32,
  });
  const coral = new THREE.MeshPhysicalMaterial({
    color: "#ff6547",
    metalness: 0.45,
    roughness: 0.2,
    clearcoat: 1,
  });
  const lime = new THREE.MeshPhysicalMaterial({
    color: "#c7f34b",
    metalness: 0.25,
    roughness: 0.25,
    clearcoat: 0.8,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#99cbe4",
    metalness: 0,
    roughness: 0.13,
    transmission: 0.5,
    thickness: 0.45,
    ior: 1.45,
    transparent: true,
    opacity: 0.7,
  });
  const emit = (color: string) =>
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 2.1,
      roughness: 0.35,
    });
  const iceLight = emit("#55dbf1");
  const orangeLight = emit("#ff784e");
  const allMaterials = [
    chrome,
    ceramic,
    graphite,
    coral,
    lime,
    glass,
    iceLight,
    orangeLight,
  ];

  function box(
    parent: THREE.Object3D,
    size: [number, number, number],
    position: [number, number, number],
    material: THREE.Material,
    radius = 0.06,
  ) {
    const geometry =
      radius <= 0.03
        ? new THREE.BoxGeometry(...size)
        : new RoundedBoxGeometry(...size, 2, radius);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // Static fasteners and net bars retain their detail without hundreds of draw calls.
  function batchStatic(group: THREE.Group) {
    const buckets = new Map<THREE.Material, THREE.Mesh[]>();
    for (const child of group.children) {
      if (!(child instanceof THREE.Mesh) || Array.isArray(child.material))
        continue;
      const bucket = buckets.get(child.material) ?? [];
      bucket.push(child);
      buckets.set(child.material, bucket);
    }
    for (const [material, meshes] of buckets) {
      if (meshes.length < 2) continue;
      const geometries = meshes.map((mesh) => {
        mesh.updateMatrix();
        const clone = mesh.geometry.clone().applyMatrix4(mesh.matrix);
        if (!clone.index) return clone;
        const flat = clone.toNonIndexed();
        clone.dispose();
        return flat;
      });
      const geometry = mergeGeometries(geometries);
      geometries.forEach((item) => item.dispose());
      if (!geometry)
        throw new Error("Static exhibition geometry could not be combined.");
      const batch = new THREE.Mesh(geometry, material);
      batch.castShadow = meshes.some((mesh) => mesh.castShadow);
      batch.receiveShadow = meshes.some((mesh) => mesh.receiveShadow);
      meshes.forEach((mesh) => {
        group.remove(mesh);
        mesh.geometry.dispose();
      });
      group.add(batch);
    }
  }
  function cylinder(
    parent: THREE.Object3D,
    radius: number,
    height: number,
    position: [number, number, number],
    material: THREE.Material,
  ) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, height, 48),
      material,
    );
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function line(
    parent: THREE.Object3D,
    points: THREE.Vector3[],
    material: THREE.Material,
    radius = 0.018,
  ) {
    const path = new THREE.CatmullRomCurve3(points, false, "centripetal");
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(path, 32, radius, 6, false),
      material,
    );
    parent.add(mesh);
    return mesh;
  }
  function printedTexture(title: string, subtitle: string, accent = "#3d626b") {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("The document artwork could not be created.");
    ctx.fillStyle = "#f4f5f0";
    ctx.fillRect(0, 0, 768, 1024);
    ctx.fillStyle = accent;
    ctx.fillRect(62, 70, 90, 10);
    ctx.fillStyle = "#1b272c";
    ctx.font = "600 76px sans-serif";
    const words = title.split(" ");
    let row = "",
      y = 190;
    for (const word of words) {
      if (ctx.measureText(`${row} ${word}`).width > 640) {
        ctx.fillText(row.trim(), 62, y);
        y += 86;
        row = word;
      } else row += ` ${word}`;
    }
    ctx.fillText(row.trim(), 62, y);
    ctx.font = "28px sans-serif";
    ctx.fillStyle = accent;
    ctx.fillText(subtitle, 62, y + 80);
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i === 4 || i === 9 ? `${accent}40` : "#d1d8d4";
      ctx.fillRect(62, 520 + i * 27, i % 4 === 3 ? 410 : 644, 10);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    textures.push(texture);
    return texture;
  }
  function screen(
    parent: THREE.Object3D,
    source: string | THREE.Texture,
    width: number,
    height: number,
    position: [number, number, number],
  ) {
    const group = new THREE.Group();
    group.position.set(...position);
    box(group, [width + 0.12, height + 0.12, 0.14], [0, 0, -0.04], chrome);
    let texture: THREE.Texture;
    if (typeof source === "string") {
      assets++;
      texture = loader.load(source, onAsset, undefined, onError);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      textures.push(texture);
    } else texture = source;
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
    );
    face.position.z = 0.04;
    group.add(face);
    parent.add(group);
    return group;
  }
  function letterShapes() {
    const a = new THREE.Shape();
    a.moveTo(-3.15, -1.65);
    a.lineTo(-1.95, 1.8);
    a.lineTo(-0.9, 1.8);
    a.lineTo(0.3, -1.65);
    a.lineTo(-0.62, -1.65);
    a.lineTo(-0.86, -0.9);
    a.lineTo(-2.01, -0.9);
    a.lineTo(-2.26, -1.65);
    a.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-1.78, -0.17);
    hole.lineTo(-1.1, -0.17);
    hole.lineTo(-1.44, 0.91);
    hole.closePath();
    a.holes.push(hole);
    const y = new THREE.Shape();
    y.moveTo(0.15, 1.8);
    y.lineTo(1.18, 1.8);
    y.lineTo(1.94, 0.42);
    y.lineTo(2.71, 1.8);
    y.lineTo(3.74, 1.8);
    y.lineTo(2.41, -0.38);
    y.lineTo(2.41, -1.65);
    y.lineTo(1.47, -1.65);
    y.lineTo(1.47, -0.38);
    y.closePath();
    return [a, y];
  }

  let animate: ExhibitionModel["animate"] = () => {};
  let direction = new THREE.Vector3(0, 1.5, 16);
  if (kind === "identity") {
    const layers: Array<{
      pose: THREE.Object3D;
      mesh: THREE.InstancedMesh | null;
      index: number;
    }> = [];
    const thin = new THREE.ExtrudeGeometry(letterShapes(), {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
      steps: 1,
    });
    const face = new THREE.ExtrudeGeometry(letterShapes(), {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 5,
      steps: 1,
    });
    const metalFins = new THREE.InstancedMesh(thin, [graphite, chrome], 19);
    const coralFins = new THREE.InstancedMesh(thin, [coral, coral], 4);
    for (const fins of [metalFins, coralFins]) {
      fins.castShadow = true;
      fins.receiveShadow = true;
      fins.frustumCulled = false;
      root.add(fins);
    }
    let metalIndex = 0,
      coralIndex = 0;
    for (let i = 0; i < 24; i++) {
      if (i === 23) {
        const front = new THREE.Mesh(face, [chrome, chrome]);
        front.castShadow = true;
        front.receiveShadow = true;
        root.add(front);
        layers.push({ pose: front, mesh: null, index: 0 });
      } else {
        const accent = i % 6 === 3;
        layers.push({
          pose: new THREE.Object3D(),
          mesh: accent ? coralFins : metalFins,
          index: accent ? coralIndex++ : metalIndex++,
        });
      }
    }
    for (const x of [-2.7, -0.65, 1.55, 2.27]) {
      const rail = cylinder(root, 0.07, 3.7, [x, -0.4, -0.2], chrome);
      rail.rotation.x = Math.PI / 2;
      for (let i = 0; i < 7; i++)
        box(
          root,
          [0.13, 0.3, 0.07],
          [x, -1.18, -0.9 + i * 0.18],
          orangeLight,
          0.01,
        );
    }
    batchStatic(root);
    const left = screen(
      root,
      "/studio/draftlens-report.webp",
      2.85,
      1.98,
      [-3.15, 0.95, -0.9],
    );
    left.rotation.set(-0.08, 0.16, 0.18);
    const right = screen(
      root,
      "/studio/sideout-customer.webp",
      3.55,
      2.36,
      [3.25, -0.45, 1.15],
    );
    right.rotation.set(0.03, -0.24, -0.09);
    const wallet = screen(
      root,
      "/studio/sideout-wallet-value.webp",
      2.7,
      0.68,
      [1.5, -1.95, 1.65],
    );
    root.rotation.set(0.09, -0.28, -0.045);
    animate = (time, progress, entrance) => {
      layers.forEach(({ pose, mesh, index }, i) => {
        pose.position.z =
          (i - 11.5) *
          (0.09 +
            Math.sin(time * 0.65) * 0.022 +
            entrance * 0.045 +
            progress * 0.05);
        pose.position.y = Math.sin(time * 0.65 + i * 0.2) * 0.085;
        pose.rotation.z =
          Math.sin(time * 0.7 + i * 0.24) * 0.015 +
          progress * (i - 11.5) * 0.0017;
        if (mesh) {
          pose.updateMatrix();
          mesh.setMatrixAt(index, pose.matrix);
        }
      });
      metalFins.instanceMatrix.needsUpdate = true;
      coralFins.instanceMatrix.needsUpdate = true;
      left.position.y = 0.95 + Math.sin(time * 0.5) * 0.16;
      right.position.y = -0.45 + Math.sin(time * 0.5 + 1.6) * 0.16;
      wallet.rotation.z = Math.sin(time * 0.45) * 0.04;
      root.rotation.y = -0.28 + Math.sin(time * 0.32) * 0.12 + progress * 0.18;
    };
  } else if (kind === "sideout") {
    direction = new THREE.Vector3(8, 11, 13);
    const court = new THREE.Group();
    root.add(court);
    box(court, [7.2, 0.35, 13.8], [0, -0.35, 0], chrome, 0.18);
    const surface = new THREE.MeshStandardMaterial({
      color: "#254f40",
      roughness: 0.75,
    });
    box(court, [6.8, 0.06, 13.4], [0, -0.14, 0], surface, 0.04);
    box(court, [5.4, 0.012, 3.78], [0, -0.098, 0], lime, 0.01);
    for (const x of [-2.7, 2.7])
      box(court, [0.045, 0.02, 11.88], [x, -0.05, 0], ceramic, 0.006);
    for (const z of [-5.94, -1.89, 1.89, 5.94])
      box(court, [5.45, 0.02, 0.045], [0, -0.05, z], ceramic, 0.006);
    for (const z of [-3.915, 3.915])
      box(court, [0.045, 0.02, 4.05], [0, -0.05, z], ceramic, 0.006);
    for (const x of [-3.1, 3.1])
      cylinder(court, 0.055, 1.1, [x, 0.48, 0], chrome);
    for (let i = 0; i <= 38; i++)
      box(
        court,
        [0.012, 0.82, 0.012],
        [-3.1 + (i * 6.2) / 38, 0.48, 0],
        graphite,
        0.002,
      );
    for (let i = 0; i <= 6; i++)
      box(court, [6.2, 0.012, 0.012], [0, 0.08 + i * 0.13, 0], graphite, 0.002);
    box(court, [6.2, 0.045, 0.035], [0, 0.9, 0], ceramic, 0.01);
    for (let i = 0; i < 12; i++)
      box(
        court,
        [0.3, 0.08, 0.025],
        [-2.75 + i * 0.5, -0.35, 6.93],
        graphite,
        0.01,
      );
    batchStatic(court);
    const paddle = new THREE.Group();
    root.add(paddle);
    const blade = cylinder(paddle, 1.03, 0.16, [0, 0, 0], graphite);
    blade.scale.z = 1.3;
    blade.rotation.x = Math.PI / 2;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.03, 0.045, 10, 80),
      coral,
    );
    rim.scale.y = 1.3;
    paddle.add(rim);
    box(paddle, [0.38, 1.35, 0.23], [0, -1.84, 0], chrome, 0.08);
    for (let i = 0; i < 8; i++)
      box(paddle, [0.41, 0.04, 0.25], [0, -1.25 - i * 0.16, 0], graphite, 0.01);
    batchStatic(paddle);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.43, 32, 24), lime);
    ball.castShadow = true;
    root.add(ball);
    const holes = new THREE.MeshBasicMaterial({ color: "#375220" });
    for (let i = 0; i < 26; i++) {
      const normal = new THREE.Vector3().setFromSphericalCoords(
        1,
        Math.acos(1 - (2 * (i + 0.5)) / 26),
        i * 2.399963,
      );
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.062, 12), holes);
      hole.position.copy(normal.multiplyScalar(0.431));
      hole.lookAt(normal.clone().multiplyScalar(2));
      ball.add(hole);
    }
    const product = screen(
      root,
      "/studio/sideout-customer.webp",
      4.5,
      2.99,
      [-2.7, 2.25, -2.1],
    );
    product.rotation.y = 0.5;
    animate = (time, progress, entrance) => {
      court.rotation.y = Math.sin(time * 0.22) * 0.07 + progress * 0.12;
      paddle.position.set(3.2, 2.5 + Math.sin(time * 0.65) * 0.25, 2.6);
      paddle.rotation.set(
        -0.35,
        -0.5 + Math.sin(time * 0.45) * 0.16,
        -0.4 + entrance * 0.5,
      );
      ball.position.set(
        Math.sin(time * 0.75) * 1.7,
        1.8 + Math.abs(Math.sin(time * 0.75)) * 1.2,
        Math.cos(time * 0.75) * 2.6,
      );
      ball.rotation.y = time * 0.4;
      product.position.y = 2.25 + Math.sin(time * 0.55) * 0.12;
    };
  } else if (kind === "draftlens" || kind === "writing") {
    const writing = kind === "writing";
    direction = new THREE.Vector3(1.7, 3, 15);
    const pages: THREE.Group[] = [];
    for (let i = 0; i < 7; i++) {
      const page = new THREE.Group();
      box(page, [3.1, 4.1, 0.045], [0, 0, 0], ceramic, 0.025);
      const texture = writing
        ? printedTexture(
            i % 2 ? "Product decisions" : "Build notes",
            "Arjun Yadav",
            i % 2 ? "#bf4c35" : "#315843",
          )
        : printedTexture("Structured evidence", "DraftLens", "#465ab5");
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(3.02, 4.02),
        new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
      );
      face.position.z = 0.027;
      page.add(face);
      page.position.set(
        (i - 3) * 0.55,
        Math.sin(i * 0.5) * 0.25,
        (i - 3) * 0.16,
      );
      page.rotation.z = (i - 3) * -0.15;
      root.add(page);
      pages.push(page);
    }
    const heroPage = screen(
      root,
      writing
        ? printedTexture(
            "Notes from the build",
            "Decisions. Tradeoffs. Lessons.",
            "#315843",
          )
        : "/studio/draftlens-report.webp",
      writing ? 3.25 : 4.9,
      writing ? 4.33 : 3.4,
      [1.65, -0.15, 1.45],
    );
    heroPage.rotation.set(0.02, -0.13, -0.05);
    const spine = cylinder(root, 0.17, 5.3, [-3.15, 0, -0.1], chrome);
    spine.rotation.z = -0.13;
    for (let i = 0; i < 9; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.045, 12, 40),
        chrome,
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(-3.05, -1.8 + i * 0.45, 0.3);
      root.add(ring);
    }
    if (!writing) {
      const detail = screen(
        root,
        "/studio/draftlens-confidence.webp",
        2.8,
        2.015,
        [-2.4, -1.9, 1.85],
      );
      detail.rotation.z = 0.08;
      for (let i = 0; i < 5; i++)
        box(
          root,
          [0.17, 0.17 + i * 0.12, 0.11],
          [3.45 + i * 0.3, -1.45, 1.6],
          i === 4 ? coral : chrome,
          0.03,
        );
    }
    animate = (time, progress, entrance) => {
      pages.forEach((page, i) => {
        const spread =
          0.55 +
          Math.sin(time * 0.45) * 0.12 +
          progress * 0.22 +
          entrance * 0.2;
        page.position.x = (i - 3) * spread;
        page.position.y = Math.sin(time * 0.5 + i * 0.4) * 0.18;
        page.rotation.y = (i - 3) * (0.045 + Math.sin(time * 0.4) * 0.025);
        page.rotation.z = (i - 3) * -0.15;
      });
      heroPage.position.y = -0.15 + Math.sin(time * 0.5 + 1) * 0.16;
      root.rotation.y = Math.sin(time * 0.3) * 0.08 + progress * 0.12;
    };
  } else if (kind === "architecture" || kind === "proof") {
    const proof = kind === "proof";
    direction = new THREE.Vector3(7, 7, 12);
    const plates: THREE.Group[] = [];
    for (let level = 0; level < 4; level++) {
      const plate = new THREE.Group();
      const y = (level - 1.5) * 0.9;
      plate.position.y = y;
      root.add(plate);
      plates.push(plate);
      box(plate, [5.1, 0.2, 4.2], [0, 0, 0], level % 2 ? chrome : glass, 0.12);
      box(
        plate,
        [2, 0.2, 1.65],
        [0, 0.18, 0],
        level === 3 ? ceramic : graphite,
        0.09,
      );
      for (const edge of [-1, 1]) {
        for (let i = 0; i < 12; i++) {
          box(
            plate,
            [0.09, 0.08, 0.3],
            [-0.92 + i * 0.17, 0.12, edge * 1.02],
            chrome,
            0.01,
          );
          box(
            plate,
            [0.3, 0.08, 0.09],
            [edge * 1.2, 0.12, -0.7 + i * 0.13],
            chrome,
            0.01,
          );
        }
      }
      for (let path = 0; path < 4; path++) {
        const side = path % 2 ? -1 : 1;
        const points = [
          new THREE.Vector3(side * 1.1, 0.13, (path - 1.5) * 0.35),
          new THREE.Vector3(side * 1.55, 0.13, (path - 1.5) * 0.35),
          new THREE.Vector3(side * 1.95, 0.13, (path - 1.5) * 0.65),
          new THREE.Vector3(side * 2.4, 0.13, (path - 1.5) * 0.65),
        ];
        line(plate, points, level % 2 ? orangeLight : iceLight, 0.014);
      }
      for (const x of [-2.23, 2.23])
        for (const z of [-1.76, 1.76])
          cylinder(plate, 0.09, 0.35, [x, 0.12, z], chrome);
      batchStatic(plate);
    }
    if (proof) {
      const guard = new THREE.Mesh(
        new THREE.TorusGeometry(3.75, 0.13, 14, 100),
        chrome,
      );
      guard.rotation.set(Math.PI / 2, 0.3, 0.1);
      root.add(guard);
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        box(
          root,
          [0.16, 0.35, 0.16],
          [Math.cos(angle) * 3.75, -0.25, Math.sin(angle) * 3.75],
          coral,
          0.04,
        );
      }
    }
    animate = (time, progress, entrance) => {
      plates.forEach((plate, i) => {
        plate.position.y =
          (i - 1.5) *
          (0.9 +
            Math.sin(time * 0.55) * 0.16 +
            progress * 0.25 +
            entrance * 0.4);
        plate.rotation.y =
          Math.sin(time * 0.45 + i * 0.3) * 0.1 + (i - 1.5) * progress * 0.08;
      });
      root.rotation.y = Math.sin(time * 0.24) * 0.12;
    };
  } else {
    const shape = new THREE.Shape();
    shape.moveTo(-3.2, -1.65);
    shape.lineTo(0.9, 2.45);
    shape.lineTo(-1.15, 2.45);
    shape.lineTo(-1.15, 3.4);
    shape.lineTo(2.85, 3.4);
    shape.lineTo(2.85, -0.6);
    shape.lineTo(1.9, -0.6);
    shape.lineTo(1.9, 1.45);
    shape.lineTo(-2.2, -2.65);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.7,
      bevelEnabled: true,
      bevelThickness: 0.15,
      bevelSize: 0.15,
      bevelSegments: 5,
    });
    const arrow = new THREE.Mesh(geometry, [chrome, chrome]);
    arrow.castShadow = true;
    root.add(arrow);
    const echo = new THREE.Mesh(geometry, coral);
    echo.position.z = -0.65;
    root.add(echo);
    root.rotation.set(0.17, -0.42, -0.07);
    animate = (time, progress, entrance) => {
      arrow.position.z = Math.sin(time * 0.6) * 0.25 + entrance * 1.2;
      echo.position.z = -0.65 - Math.sin(time * 0.6) * 0.2;
      root.rotation.y = -0.42 + Math.sin(time * 0.35) * 0.18 + progress * 0.15;
      root.rotation.z = -0.07 + Math.sin(time * 0.4) * 0.04;
    };
  }

  // Include the first authored pose in camera fitting, rather than fitting empty pivots.
  animate(2, 0, 0);
  root.userData.ownedMaterials = allMaterials;
  return { root, textures, assets, direction, animate };
}
