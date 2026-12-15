import * as THREE from "three";

import {
  INSPECT_PRESETS,
  LANDMARKS,
  MAP_PRESET,
  STOP_ORDER,
  TOUR_PRESETS,
  type StopId,
  type WorldMode,
} from "./world-data";

const TOUR_PRESET_LIST = STOP_ORDER.map((id) => TOUR_PRESETS[id]);

export interface ProjectedPin {
  id: Exclude<StopId, "start">;
  x: number;
  y: number;
  visible: boolean;
}

export interface WorldCallbacks {
  getTourProgress: () => number;
  onReady: () => void;
  onFallback: () => void;
  onHudUpdate: (
    pins: ProjectedPin[],
    telemetry: { heading: number; altitude: number },
  ) => void;
}

export interface WorldController {
  setStop: (stop: StopId) => void;
  setMode: (mode: WorldMode, inspectProject?: "sideout" | "draftlens") => void;
  setNight: (night: boolean) => void;
  dispose: () => void;
}

const WATER_VERTEX = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uNight;
  uniform vec3 uIslands[4];
  uniform vec3 uHorizon;

  varying vec3 vWorldPos;

  void main() {
    vec2 p = vWorldPos.xz;

    float minEdge = 99.0;
    for (int i = 0; i < 4; i++) {
      float d = length(p - uIslands[i].xy) - uIslands[i].z;
      minEdge = min(minEdge, d);
    }

    vec3 deepDay = vec3(0.157, 0.494, 0.710);
    vec3 midDay = vec3(0.243, 0.624, 0.796);
    vec3 shallowDay = vec3(0.518, 0.824, 0.855);

    vec3 deepNight = vec3(0.055, 0.114, 0.255);
    vec3 midNight = vec3(0.082, 0.165, 0.345);
    vec3 shallowNight = vec3(0.155, 0.310, 0.510);

    vec3 deepCol = mix(deepDay, deepNight, uNight);
    vec3 midCol = mix(midDay, midNight, uNight);
    vec3 shallowCol = mix(shallowDay, shallowNight, uNight);

    float shallowZone = 1.0 - smoothstep(0.0, 4.4, minEdge);
    vec3 baseCol = mix(deepCol, midCol, smoothstep(12.0, 3.0, minEdge));
    baseCol = mix(baseCol, shallowCol, shallowZone * 0.85);

    // Shoreline contour rings
    float shoreWaves = sin(minEdge * 4.8 - uTime * 1.45);
    float shoreLine = smoothstep(0.76, 0.94, shoreWaves) * (1.0 - smoothstep(0.0, 4.1, minEdge));
    vec3 foamCol = mix(vec3(0.95, 0.98, 1.0), vec3(0.45, 0.72, 0.95), uNight);
    baseCol = mix(baseCol, foamCol, shoreLine * 0.55);

    // Bathymetric open-water contour bands
    float topoField =
      sin(p.x * 0.26 + cos(p.y * 0.24 + uTime * 0.28) * 1.4) +
      cos(p.y * 0.22 - uTime * 0.22);
    float contour = 1.0 - smoothstep(0.0, 0.11, abs(fract(topoField * 1.35) - 0.5));
    vec3 contourCol = mix(vec3(0.74, 0.89, 0.97), vec3(0.24, 0.42, 0.72), uNight);
    baseCol = mix(baseCol, contourCol, contour * 0.34);

    // Water glints
    float glintPattern = sin(p.x * 2.1 + uTime * 1.1) * cos(p.y * 2.3 - uTime * 0.9);
    float glint = smoothstep(0.94, 0.995, glintPattern) * smoothstep(2.0, 8.0, minEdge);
    baseCol += foamCol * glint * mix(0.26, 0.35, uNight);

    // Seamless blend into paper/sky horizon
    float dist = length(p - vec2(1.0, -13.0));
    float horizonFade = smoothstep(42.0, 108.0, dist);
    vec3 finalCol = mix(baseCol, uHorizon, horizonFade);

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

function createToonGradient(): THREE.DataTexture {
  const data = new Uint8Array([125, 200, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

export function createArchipelagoWorld(
  container: HTMLElement,
  callbacks: WorldCallbacks,
): WorldController {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const canvas = renderer.domElement;
  canvas.setAttribute("data-testid", "world-3d-canvas");
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const daySky = new THREE.Color("#dfe9f4");
  const nightSky = new THREE.Color("#0c1428");
  const currentSky = daySky.clone();
  scene.background = currentSky;
  const fog = new THREE.Fog(currentSky.clone(), 44, 118);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(42, 1, 0.2, 220);
  camera.position.set(...TOUR_PRESETS.start.position);
  const currentLookAt = new THREE.Vector3(...TOUR_PRESETS.start.lookAt);
  camera.lookAt(currentLookAt);

  // Lighting
  const hemiLight = new THREE.HemisphereLight("#f4f8ff", "#6b84a6", 0.92);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight("#fff6e6", 1.25);
  sunLight.position.set(22, 34, 24);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 95;
  sunLight.shadow.camera.left = -28;
  sunLight.shadow.camera.right = 28;
  sunLight.shadow.camera.top = 28;
  sunLight.shadow.camera.bottom = -28;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const gradientMap = createToonGradient();
  const inkLineMat = new THREE.LineBasicMaterial({
    color: "#14204f",
    transparent: true,
    opacity: 0.85,
  });

  const disposables = new Set<{ dispose: () => void }>([
    gradientMap,
    inkLineMat,
  ]);
  const toonMaterials = new Map<string, THREE.MeshToonMaterial>();
  const edgeGeometries = new Map<string, THREE.EdgesGeometry>();
  const nightWindows: THREE.MeshStandardMaterial[] = [];
  const nightGlowObjects: Array<{ mat: THREE.MeshBasicMaterial; max: number }> =
    [];

  function getToonMaterial(color: string) {
    let mat = toonMaterials.get(color);
    if (!mat) {
      mat = new THREE.MeshToonMaterial({
        color,
        gradientMap,
      });
      toonMaterials.set(color, mat);
      disposables.add(mat);
    }
    return mat;
  }

  function getEdgeGeometry(geometry: THREE.BufferGeometry, threshold: number) {
    const key = `${geometry.uuid}:${threshold}`;
    let edges = edgeGeometries.get(key);
    if (!edges) {
      edges = new THREE.EdgesGeometry(geometry, threshold);
      edgeGeometries.set(key, edges);
      disposables.add(edges);
    }
    return edges;
  }

  function addCelMesh(
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    color: string,
    opts?: {
      pos?: [number, number, number];
      rot?: [number, number, number];
      edgeThreshold?: number;
      outline?: boolean;
      castShadow?: boolean;
      receiveShadow?: boolean;
    },
  ) {
    const material = getToonMaterial(color);
    const mesh = new THREE.Mesh(geometry, material);
    if (opts?.pos) mesh.position.set(...opts.pos);
    if (opts?.rot) mesh.rotation.set(...opts.rot);
    mesh.castShadow = opts?.castShadow ?? true;
    mesh.receiveShadow = opts?.receiveShadow ?? true;
    parent.add(mesh);
    disposables.add(geometry);

    if (opts?.outline !== false) {
      const edges = getEdgeGeometry(geometry, opts?.edgeThreshold ?? 22);
      const line = new THREE.LineSegments(edges, inkLineMat);
      mesh.add(line);
    }
    return mesh;
  }

  function addLitWindow(
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    pos: [number, number, number],
    rotY = 0,
  ) {
    const geom = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({
      color: "#cbd8ea",
      emissive: "#ffcf6e",
      emissiveIntensity: 0,
      roughness: 0.4,
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(...pos);
    mesh.rotation.y = rotY;
    const edges = getEdgeGeometry(geom, 20);
    mesh.add(new THREE.LineSegments(edges, inkLineMat));
    parent.add(mesh);
    nightWindows.push(mat);
    disposables.add(geom);
    disposables.add(mat);
    return mesh;
  }

  const treeTrunkGeom = new THREE.CylinderGeometry(0.08, 0.12, 0.65, 7);
  const treeConeLowGeom = new THREE.ConeGeometry(0.46, 0.85, 7);
  const treeConeHighGeom = new THREE.ConeGeometry(0.35, 0.72, 7);

  function addTree(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    scale = 1,
    foliageColor = "#4e9d68",
  ) {
    const tree = new THREE.Group();
    tree.position.set(x, y, z);
    tree.scale.setScalar(scale);
    addCelMesh(tree, treeTrunkGeom, "#7b563c", {
      pos: [0, 0.32, 0],
      outline: true,
    });
    addCelMesh(tree, treeConeLowGeom, foliageColor, {
      pos: [0, 0.9, 0],
    });
    addCelMesh(tree, treeConeHighGeom, foliageColor, {
      pos: [0, 1.32, 0],
    });
    parent.add(tree);
  }

  const pierDeckGeom = new THREE.BoxGeometry(1.1, 0.14, 2.5);
  const pierPostGeom = new THREE.CylinderGeometry(0.07, 0.08, 0.72, 6);

  function addPier(
    parent: THREE.Object3D,
    x: number,
    z: number,
    rotY: number,
  ) {
    const pier = new THREE.Group();
    pier.position.set(x, 0.28, z);
    pier.rotation.y = rotY;
    addCelMesh(pier, pierDeckGeom, "#b58457", {
      pos: [0, 0.12, 1.2],
    });
    for (const px of [-0.45, 0.45]) {
      for (const pz of [0.55, 1.45, 2.25]) {
        addCelMesh(pier, pierPostGeom, "#6f4f36", {
          pos: [px, -0.05, pz],
        });
      }
    }
    parent.add(pier);
  }

  // Water Plane
  const waterUniforms = {
    uTime: { value: 0 },
    uNight: { value: 0 },
    uIslands: {
      value: LANDMARKS.map(
        (lm) => new THREE.Vector3(lm.pos[0], lm.pos[2], lm.radius),
      ),
    },
    uHorizon: { value: currentSky.clone() },
  };
  const waterGeom = new THREE.PlaneGeometry(260, 260, 1, 1);
  const waterMat = new THREE.ShaderMaterial({
    vertexShader: WATER_VERTEX,
    fragmentShader: WATER_FRAGMENT,
    uniforms: waterUniforms,
  });
  const water = new THREE.Mesh(waterGeom, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(1, 0, -13);
  water.castShadow = false;
  water.receiveShadow = false;
  scene.add(water);
  disposables.add(waterGeom);
  disposables.add(waterMat);

  function addSteppedIsland(
    pos: [number, number, number],
    radius: number,
    layers: Array<{ rScale: number; h: number; color: string }>,
  ) {
    const group = new THREE.Group();
    group.position.set(...pos);
    let currentY = 0;
    for (const layer of layers) {
      addCelMesh(
        group,
        new THREE.CylinderGeometry(
          radius * layer.rScale * 0.96,
          radius * layer.rScale,
          layer.h,
          20,
        ),
        layer.color,
        {
          pos: [0, currentY + layer.h / 2, 0],
          edgeThreshold: 26,
          receiveShadow: true,
        },
      );
      currentY += layer.h;
    }
    scene.add(group);
    return { group, topY: currentY };
  }

  // =========================================================================
  // 1. SIDEOUT COURT COMPLEX (Dehradun)
  // =========================================================================
  const sideout = addSteppedIsland(LANDMARKS[0].pos, LANDMARKS[0].radius, [
    { rScale: 1.0, h: 0.34, color: "#e8d6b3" },
    { rScale: 0.87, h: 0.36, color: "#79b977" },
    { rScale: 0.74, h: 0.24, color: "#e7ebe6" },
  ]);
  const sY = sideout.topY;
  addPier(sideout.group, 0.2, 4.1, 0.08);

  // Pickleball Court
  addCelMesh(
    sideout.group,
    new THREE.BoxGeometry(3.8, 0.08, 2.35),
    "#23694e",
    { pos: [-0.45, sY + 0.04, 0.15] },
  );
  addCelMesh(
    sideout.group,
    new THREE.BoxGeometry(3.1, 0.095, 1.65),
    "#2d6b9a",
    { pos: [-0.45, sY + 0.05, 0.15] },
  );
  // Kitchen zones
  addCelMesh(
    sideout.group,
    new THREE.BoxGeometry(0.95, 0.105, 1.65),
    "#d46c47",
    { pos: [-0.45, sY + 0.055, 0.15], outline: false },
  );
  // Court white lines & Net
  addCelMesh(
    sideout.group,
    new THREE.BoxGeometry(3.12, 0.11, 0.05),
    "#f7f9fb",
    { pos: [-0.45, sY + 0.06, 0.96], outline: false },
  );
  addCelMesh(
    sideout.group,
    new THREE.BoxGeometry(3.12, 0.11, 0.05),
    "#f7f9fb",
    { pos: [-0.45, sY + 0.06, -0.66], outline: false },
  );
  addCelMesh(
    sideout.group,
    new THREE.CylinderGeometry(0.035, 0.035, 0.56, 6),
    "#14204f",
    { pos: [-0.45, sY + 0.28, 1.02] },
  );
  addCelMesh(
    sideout.group,
    new THREE.CylinderGeometry(0.035, 0.035, 0.56, 6),
    "#14204f",
    { pos: [-0.45, sY + 0.28, -0.72] },
  );
  addCelMesh(
    sideout.group,
    new THREE.BoxGeometry(0.04, 0.34, 1.72),
    "#eef3f7",
    { pos: [-0.45, sY + 0.32, 0.15] },
  );

  // Animated rallying pickleball
  const rallyBall = addCelMesh(
    sideout.group,
    new THREE.SphereGeometry(0.11, 12, 10),
    "#d9f94b",
    { pos: [-0.45, sY + 0.65, 0.15], outline: true },
  );

  // Clubhouse Pavilion
  addCelMesh(
    sideout.group,
    new THREE.BoxGeometry(1.75, 1.25, 1.55),
    "#fbfaf5",
    { pos: [2.05, sY + 0.62, -0.85] },
  );
  addCelMesh(
    sideout.group,
    new THREE.ConeGeometry(1.48, 0.72, 4),
    "#d96b43",
    { pos: [2.05, sY + 1.58, -0.85], rot: [0, Math.PI / 4, 0] },
  );
  addLitWindow(sideout.group, 0.65, 0.52, 0.08, [2.05, sY + 0.72, -0.06]);
  addLitWindow(sideout.group, 0.08, 0.52, 0.65, [1.16, sY + 0.72, -0.85]);

  // Court Floodlights + Night Volumetric Cones
  for (const [fx, fz] of [
    [-2.4, -1.2],
    [1.35, 1.45],
  ] as const) {
    addCelMesh(
      sideout.group,
      new THREE.CylinderGeometry(0.05, 0.06, 2.15, 6),
      "#2b3959",
      { pos: [fx, sY + 1.07, fz] },
    );
    addCelMesh(
      sideout.group,
      new THREE.BoxGeometry(0.36, 0.16, 0.22),
      "#fff3c4",
      { pos: [fx, sY + 2.16, fz] },
    );
    const coneGeom = new THREE.ConeGeometry(1.45, 2.2, 12, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      color: "#ffe49c",
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const cone = new THREE.Mesh(coneGeom, coneMat);
    cone.position.set(fx * 0.75, sY + 1.15, fz * 0.75);
    cone.rotation.z = fx < 0 ? -0.35 : 0.35;
    sideout.group.add(cone);
    nightGlowObjects.push({ mat: coneMat, max: 0.22 });
    disposables.add(coneGeom);
    disposables.add(coneMat);
  }
  addTree(sideout.group, -2.9, sY - 0.18, 1.45, 1.05, "#479662");
  addTree(sideout.group, 2.55, sY - 0.18, 1.15, 0.9, "#5aa971");

  // =========================================================================
  // 2. DRAFTLENS VERIFICATION OBSERVATORY
  // =========================================================================
  const draftlens = addSteppedIsland(LANDMARKS[1].pos, LANDMARKS[1].radius, [
    { rScale: 1.0, h: 0.34, color: "#cbd5e1" },
    { rScale: 0.86, h: 0.38, color: "#8ba3ba" },
    { rScale: 0.72, h: 0.26, color: "#eef2f8" },
  ]);
  const dY = draftlens.topY;
  addPier(draftlens.group, -0.3, 3.9, -0.15);

  // Main Observatory Building
  addCelMesh(
    draftlens.group,
    new THREE.BoxGeometry(2.7, 1.55, 2.15),
    "#f8fafc",
    { pos: [0, dY + 0.77, -0.35] },
  );
  addCelMesh(
    draftlens.group,
    new THREE.BoxGeometry(2.92, 0.24, 2.38),
    "#364975",
    { pos: [0, dY + 1.66, -0.35] },
  );
  addLitWindow(draftlens.group, 1.9, 0.58, 0.08, [0, dY + 0.92, 0.74]);
  addLitWindow(draftlens.group, 0.08, 0.58, 1.1, [-1.36, dY + 0.92, -0.35]);

  // Rooftop pgvector Prism & Gimbal Rings
  const prismAnchor = new THREE.Group();
  prismAnchor.position.set(0, dY + 2.65, -0.35);
  draftlens.group.add(prismAnchor);
  const pgPrism = addCelMesh(
    prismAnchor,
    new THREE.OctahedronGeometry(0.62, 0),
    "#4f46e5",
    { pos: [0, 0, 0] },
  );
  const gimbalA = addCelMesh(
    prismAnchor,
    new THREE.TorusGeometry(0.95, 0.04, 8, 32),
    "#38bdf8",
    { pos: [0, 0, 0], outline: false },
  );
  const gimbalB = addCelMesh(
    prismAnchor,
    new THREE.TorusGeometry(1.12, 0.035, 8, 32),
    "#d4a44a",
    { pos: [0, 0, 0], outline: false },
  );

  // 3 Orbiting Document Slabs
  const docSlabs: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const slab = addCelMesh(
      prismAnchor,
      new THREE.BoxGeometry(0.42, 0.56, 0.07),
      i === 0 ? "#ffffff" : i === 1 ? "#dbeafe" : "#e0e7ff",
      { pos: [1.45, 0, 0] },
    );
    docSlabs.push(slab);
  }

  // Crossref & OpenAlex Telemetry Dishes
  for (const dx of [-1.75, 1.75]) {
    addCelMesh(
      draftlens.group,
      new THREE.CylinderGeometry(0.06, 0.09, 0.72, 6),
      "#475569",
      { pos: [dx, dY + 0.36, -1.6] },
    );
    addCelMesh(
      draftlens.group,
      new THREE.ConeGeometry(0.42, 0.25, 10),
      "#cbd5e1",
      {
        pos: [dx, dY + 0.8, -1.52],
        rot: [Math.PI * 0.72, 0, dx < 0 ? 0.25 : -0.25],
      },
    );
  }

  // 20-Case Eval Bar Array across Front Terrace
  const evalBarGeom = new THREE.BoxGeometry(0.095, 1, 0.14);
  const evalBarEdges = getEdgeGeometry(evalBarGeom, 20);
  disposables.add(evalBarGeom);
  const evalBars: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshStandardMaterial;
    baseHeight: number;
  }> = [];
  for (let i = 0; i < 20; i++) {
    const barH = 0.22 + ((i * 37) % 7) * 0.065;
    const mat = new THREE.MeshStandardMaterial({
      color: i % 3 === 0 ? "#38bdf8" : "#6366f1",
      emissive: i % 3 === 0 ? "#38bdf8" : "#6366f1",
      emissiveIntensity: 0.35,
      roughness: 0.35,
    });
    const bar = new THREE.Mesh(evalBarGeom, mat);
    bar.scale.y = barH;
    bar.position.set(-1.35 + i * 0.142, dY + barH / 2, 1.45);
    bar.add(new THREE.LineSegments(evalBarEdges, inkLineMat));
    draftlens.group.add(bar);
    evalBars.push({ mesh: bar, mat, baseHeight: barH });
    disposables.add(mat);
  }

  // =========================================================================
  // 3. ST. JOHN'S HARBOUR & SIGNAL STUDIO (Jellybean Row)
  // =========================================================================
  const harbour = addSteppedIsland(LANDMARKS[2].pos, LANDMARKS[2].radius, [
    { rScale: 1.0, h: 0.38, color: "#99a6b5" },
    { rScale: 0.88, h: 0.42, color: "#689f72" },
    { rScale: 0.72, h: 0.34, color: "#548a62" },
  ]);
  const hY = harbour.topY;
  addPier(harbour.group, 0.6, 3.85, 0.2);

  // 3 Colorful Jellybean Row Townhouses
  const houses = [
    { x: -1.35, z: -0.35, h: 1.45, color: "#e9b949", roof: "#2b3959" },
    { x: -0.05, z: -0.65, h: 1.75, color: "#e0582b", roof: "#1f2b47" },
    { x: 1.25, z: -0.25, h: 1.55, color: "#2d9d8f", roof: "#2b3959" },
  ];
  const smokePuffGeom = new THREE.IcosahedronGeometry(0.14, 0);
  const smokePuffs: Array<{ mesh: THREE.Mesh; basePos: [number, number, number]; offset: number }> = [];
  for (const [idx, house] of houses.entries()) {
    addCelMesh(
      harbour.group,
      new THREE.BoxGeometry(1.18, house.h, 1.35),
      house.color,
      { pos: [house.x, hY + house.h / 2, house.z] },
    );
    addCelMesh(
      harbour.group,
      new THREE.ConeGeometry(0.95, 0.68, 4),
      house.roof,
      {
        pos: [house.x, hY + house.h + 0.34, house.z],
        rot: [0, Math.PI / 4, 0],
      },
    );
    addLitWindow(harbour.group, 0.46, 0.46, 0.08, [
      house.x,
      hY + house.h * 0.56,
      house.z + 0.68,
    ]);
    if (idx === 1) {
      addCelMesh(
        harbour.group,
        new THREE.BoxGeometry(0.24, 0.52, 0.24),
        "#8d4430",
        { pos: [house.x + 0.28, hY + house.h + 0.56, house.z - 0.15] },
      );
      for (let s = 0; s < 4; s++) {
        const puff = addCelMesh(
          harbour.group,
          smokePuffGeom,
          "#f8fafc",
          { pos: [house.x + 0.28, hY + house.h + 1.0, house.z - 0.15] },
        );
        smokePuffs.push({
          mesh: puff,
          basePos: [house.x + 0.28, hY + house.h + 0.95, house.z - 0.15],
          offset: s * 0.25,
        });
      }
    }
  }

  // Moored Dory Boat beside the Wharf
  const mooredDory = new THREE.Group();
  mooredDory.position.set(1.9, 0.12, 4.4);
  mooredDory.rotation.y = -0.35;
  addCelMesh(mooredDory, new THREE.BoxGeometry(0.62, 0.24, 1.45), "#f1f5f9", {
    pos: [0, 0.06, 0],
  });
  addCelMesh(mooredDory, new THREE.BoxGeometry(0.54, 0.08, 1.25), "#e0582b", {
    pos: [0, 0.19, 0],
  });
  harbour.group.add(mooredDory);

  addTree(harbour.group, -2.35, hY - 0.2, 0.9, 1.15, "#3e7d58");
  addTree(harbour.group, 2.25, hY - 0.2, 0.75, 0.95, "#3e7d58");

  // =========================================================================
  // 4. CAPE SIGNAL LIGHTHOUSE & DISPATCH
  // =========================================================================
  const cape = addSteppedIsland(LANDMARKS[3].pos, LANDMARKS[3].radius, [
    { rScale: 1.0, h: 0.42, color: "#8d99ae" },
    { rScale: 0.86, h: 0.44, color: "#73a96b" },
    { rScale: 0.68, h: 0.34, color: "#5e9359" },
  ]);
  const cY = cape.topY;

  // Red & White Striped Tapered Lighthouse Tower
  addCelMesh(
    cape.group,
    new THREE.CylinderGeometry(0.62, 0.8, 1.15, 12),
    "#f8fafc",
    { pos: [0, cY + 0.57, 0] },
  );
  addCelMesh(
    cape.group,
    new THREE.CylinderGeometry(0.5, 0.62, 1.05, 12),
    "#dc4a38",
    { pos: [0, cY + 1.67, 0] },
  );
  addCelMesh(
    cape.group,
    new THREE.CylinderGeometry(0.4, 0.5, 1.0, 12),
    "#f8fafc",
    { pos: [0, cY + 2.69, 0] },
  );
  // Black Gallery Deck
  addCelMesh(
    cape.group,
    new THREE.CylinderGeometry(0.6, 0.58, 0.14, 12),
    "#18223d",
    { pos: [0, cY + 3.24, 0] },
  );
  // Glowing Lantern Room + Roof Cap
  const lanternMat = new THREE.MeshStandardMaterial({
    color: "#fde68a",
    emissive: "#fbbf24",
    emissiveIntensity: 0.8,
    roughness: 0.25,
  });
  const lanternGeom = new THREE.CylinderGeometry(0.32, 0.32, 0.56, 10);
  const lanternMesh = new THREE.Mesh(lanternGeom, lanternMat);
  lanternMesh.position.set(0, cY + 3.58, 0);
  const lanternEdges = new THREE.EdgesGeometry(lanternGeom, 20);
  lanternMesh.add(new THREE.LineSegments(lanternEdges, inkLineMat));
  cape.group.add(lanternMesh);
  nightWindows.push(lanternMat);
  disposables.add(lanternGeom);
  disposables.add(lanternMat);

  addCelMesh(cape.group, new THREE.ConeGeometry(0.48, 0.48, 10), "#dc4a38", {
    pos: [0, cY + 4.1, 0],
  });

  // Rotating Twin Lighthouse Volumetric Beams
  const beamRig = new THREE.Group();
  beamRig.position.set(0, cY + 3.58, 0);
  cape.group.add(beamRig);
  for (const dir of [-1, 1]) {
    const beamGeom = new THREE.ConeGeometry(1.7, 9.5, 16, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: "#fde047",
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(beamGeom, beamMat);
    beam.position.set(dir * 4.8, 0, 0);
    beam.rotation.z = dir * (Math.PI / 2);
    beamRig.add(beam);
    nightGlowObjects.push({ mat: beamMat, max: 0.26 });
    disposables.add(beamGeom);
    disposables.add(beamMat);
  }

  // Keeper's Cottage beside Lighthouse
  addCelMesh(cape.group, new THREE.BoxGeometry(1.35, 0.92, 1.1), "#f8fafc", {
    pos: [-1.45, cY + 0.46, 0.7],
  });
  addCelMesh(cape.group, new THREE.ConeGeometry(1.06, 0.55, 4), "#dc4a38", {
    pos: [-1.45, cY + 1.18, 0.7],
    rot: [0, Math.PI / 4, 0],
  });
  addLitWindow(cape.group, 0.44, 0.36, 0.08, [-1.45, cY + 0.5, 1.26]);

  // =========================================================================
  // LIVING ATMOSPHERE — Clouds, Seagulls & Coastal Shuttle Boat
  // =========================================================================
  const clouds: Array<{ group: THREE.Group; speed: number; baseX: number }> =
    [];
  const cloudSpots: Array<[number, number, number, number]> = [
    [-16, 12.8, -14, 1.1],
    [4, 13.6, -20, 1.25],
    [18, 12.6, -10, 0.95],
    [-12, 13.8, -32, 1.15],
    [12, 14.2, -34, 1.0],
  ];
  const cloudBaseGeom = new THREE.BoxGeometry(2.6, 0.55, 1.15);
  const cloudCapGeom = new THREE.BoxGeometry(1.4, 0.48, 0.95);
  for (const [cx, cy, cz, cs] of cloudSpots) {
    const cGroup = new THREE.Group();
    cGroup.position.set(cx, cy, cz);
    cGroup.scale.setScalar(cs);
    addCelMesh(cGroup, cloudBaseGeom, "#ffffff", {
      pos: [0, 0, 0],
      castShadow: false,
    });
    addCelMesh(cGroup, cloudCapGeom, "#ffffff", {
      pos: [-0.25, 0.42, 0],
      castShadow: false,
    });
    scene.add(cGroup);
    clouds.push({ group: cGroup, speed: 0.25 + cs * 0.12, baseX: cx });
  }

  // Flapping Seagulls
  const gullWingGeom = new THREE.BoxGeometry(0.32, 0.04, 0.12);
  const gulls: Array<{
    group: THREE.Group;
    left: THREE.Mesh;
    right: THREE.Mesh;
    center: [number, number, number];
    radius: number;
    speed: number;
    phase: number;
  }> = [];
  for (let i = 0; i < 6; i++) {
    const gGroup = new THREE.Group();
    const leftWing = addCelMesh(gGroup, gullWingGeom, "#ffffff", {
      pos: [-0.16, 0, 0],
      castShadow: false,
    });
    const rightWing = addCelMesh(gGroup, gullWingGeom, "#ffffff", {
      pos: [0.16, 0, 0],
      castShadow: false,
    });
    scene.add(gGroup);
    gulls.push({
      group: gGroup,
      left: leftWing,
      right: rightWing,
      center: [
        (i % 2 === 0 ? -4 : 6) + (i - 2) * 1.4,
        5.2 + (i % 3) * 0.9,
        -8 - i * 3.1,
      ],
      radius: 3.4 + (i % 3) * 1.2,
      speed: 0.42 + i * 0.06,
      phase: i * 1.2,
    });
  }

  // Cruising Coastal Shuttle Boat
  const shuttle = new THREE.Group();
  addCelMesh(shuttle, new THREE.BoxGeometry(0.7, 0.26, 1.7), "#ffffff", {
    pos: [0, 0.1, 0],
  });
  addCelMesh(shuttle, new THREE.BoxGeometry(0.46, 0.34, 0.65), "#e0582b", {
    pos: [0, 0.38, -0.15],
  });
  const wakeRing = new THREE.Mesh(
    new THREE.RingGeometry(0.35, 0.55, 16),
    new THREE.MeshBasicMaterial({
      color: "#ffffff",
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    }),
  );
  wakeRing.rotation.x = -Math.PI / 2;
  wakeRing.position.set(0, 0.04, -1.0);
  shuttle.add(wakeRing);
  disposables.add(wakeRing.geometry);
  disposables.add(wakeRing.material);
  scene.add(shuttle);

  // =========================================================================
  // CAMERA & STATE MACHINE
  // =========================================================================
  let activeStop: StopId = "start";
  let activeMode: WorldMode = "tour";
  let activeInspect: "sideout" | "draftlens" = "sideout";
  let targetNight = document.documentElement.classList.contains("dark") ? 1 : 0;
  let currentNight = targetNight;
  let nightDirty = true;

  const sunDayColor = new THREE.Color("#fff6e6");
  const sunNightColor = new THREE.Color("#7ea4e8");
  const inkDayColor = new THREE.Color("#14204f");
  const inkNightColor = new THREE.Color("#070d1f");

  const targetCamPos = new THREE.Vector3(...TOUR_PRESETS.start.position);
  const targetLookAt = new THREE.Vector3(...TOUR_PRESETS.start.lookAt);

  // Free Explore camera state
  const exploreFocus = new THREE.Vector3(0.5, 1.5, -13.0);
  let exploreYaw = 0.18;
  let explorePitch = 0.42;
  let exploreDist = 26;
  const keysPressed = new Set<string>();

  const applyPreset = () => {
    if (activeMode === "map") {
      targetCamPos.set(...MAP_PRESET.position);
      targetLookAt.set(...MAP_PRESET.lookAt);
    } else if (activeMode === "inspect") {
      const p = INSPECT_PRESETS[activeInspect];
      targetCamPos.set(...p.position);
      targetLookAt.set(...p.lookAt);
    } else if (activeMode === "tour") {
      const p = TOUR_PRESETS[activeStop];
      targetCamPos.set(...p.position);
      targetLookAt.set(...p.lookAt);
    }
  };

  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  const onPointerDown = (e: PointerEvent) => {
    if (activeMode !== "explore") return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!dragging || activeMode !== "explore") return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    exploreYaw -= dx * 0.0065;
    explorePitch = Math.max(0.18, Math.min(1.22, explorePitch + dy * 0.0055));
    lastX = e.clientX;
    lastY = e.clientY;
  };

  const onPointerUp = () => {
    dragging = false;
  };

  const onWheel = (e: WheelEvent) => {
    if (activeMode !== "explore") return;
    e.preventDefault();
    exploreDist = Math.max(9, Math.min(48, exploreDist + e.deltaY * 0.025));
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (activeMode !== "explore") return;
    keysPressed.add(e.key.toLowerCase());
  };

  const onKeyUp = (e: KeyboardEvent) => {
    keysPressed.delete(e.key.toLowerCase());
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  let viewportWidth = 1280;
  let viewportHeight = 800;

  const resize = () => {
    const rect = container.getBoundingClientRect();
    viewportWidth = Math.max(1, Math.floor(rect.width));
    viewportHeight = Math.max(1, Math.floor(rect.height));
    renderer.setSize(viewportWidth, viewportHeight, false);
    camera.aspect = viewportWidth / viewportHeight;
    camera.updateProjectionMatrix();
  };
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  let disposed = false;
  let notifiedReady = false;
  let rafId = 0;
  let elapsed = 0;
  let prevTime = performance.now();
  const projVec = new THREE.Vector3();
  const projectedPins: ProjectedPin[] = LANDMARKS.map((lm) => ({
    id: lm.id,
    x: 0,
    y: 0,
    visible: false,
  }));
  const telemetry = { heading: 0, altitude: 0 };

  const onContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(rafId);
    rafId = 0;
    callbacks.onFallback();
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  const tick = (now: number) => {
    if (disposed) return;
    if (document.hidden) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(tick);

    const dt = Math.min((now - prevTime) / 1000, 0.05);
    prevTime = now;
    elapsed += dt;
    waterUniforms.uTime.value = elapsed;

    // Day/Night smooth blend (skipped once converged)
    if (nightDirty) {
      if (Math.abs(targetNight - currentNight) < 0.0005) {
        currentNight = targetNight;
        nightDirty = false;
      } else {
        currentNight += (targetNight - currentNight) * Math.min(1, dt * 4.5);
      }

      currentSky.copy(daySky).lerp(nightSky, currentNight);
      fog.color.copy(currentSky);
      waterUniforms.uNight.value = currentNight;
      waterUniforms.uHorizon.value.copy(currentSky);

      hemiLight.intensity = THREE.MathUtils.lerp(0.95, 0.34, currentNight);
      sunLight.intensity = THREE.MathUtils.lerp(1.25, 0.48, currentNight);
      sunLight.color.copy(sunDayColor).lerp(sunNightColor, currentNight);
      inkLineMat.color.copy(inkDayColor).lerp(inkNightColor, currentNight);

      for (const mat of nightWindows) {
        mat.emissiveIntensity = THREE.MathUtils.lerp(0.05, 1.35, currentNight);
      }
      for (const item of nightGlowObjects) {
        item.mat.opacity = THREE.MathUtils.lerp(0.03, item.max, currentNight);
      }
    }

    // Landmark animations
    const rallyT = (Math.sin(elapsed * 2.6) + 1) * 0.5;
    rallyBall.position.set(
      -0.45 + Math.sin(elapsed * 2.6) * 1.1,
      sY + 0.35 + Math.sin(rallyT * Math.PI) * 0.65,
      0.15 + Math.cos(elapsed * 1.9) * 0.45,
    );

    pgPrism.rotation.y = elapsed * 0.85;
    pgPrism.rotation.x = Math.sin(elapsed * 0.6) * 0.25;
    gimbalA.rotation.x = elapsed * 0.55;
    gimbalA.rotation.y = elapsed * 0.35;
    gimbalB.rotation.z = -elapsed * 0.45;
    gimbalB.rotation.x = Math.PI * 0.35 + Math.sin(elapsed * 0.4) * 0.3;

    docSlabs.forEach((slab, idx) => {
      const angle = elapsed * 0.72 + idx * ((Math.PI * 2) / 3);
      slab.position.set(
        Math.cos(angle) * 1.48,
        Math.sin(elapsed * 1.6 + idx) * 0.16,
        Math.sin(angle) * 1.48,
      );
      slab.rotation.y = -angle;
    });

    evalBars.forEach(({ mesh, mat, baseHeight }, idx) => {
      const pulse = 0.88 + 0.22 * Math.sin(elapsed * 2.2 - idx * 0.32);
      const scaledH = baseHeight * pulse;
      mesh.scale.y = scaledH;
      mesh.position.y = dY + scaledH * 0.5;
      mat.emissiveIntensity =
        THREE.MathUtils.lerp(0.2, 0.95, currentNight) * pulse;
    });

    mooredDory.position.y = 0.12 + Math.sin(elapsed * 1.8) * 0.04;
    mooredDory.rotation.z = Math.sin(elapsed * 1.5) * 0.05;

    for (const puff of smokePuffs) {
      const cycle = (elapsed * 0.28 + puff.offset) % 1;
      puff.mesh.position.set(
        puff.basePos[0] + cycle * 0.45,
        puff.basePos[1] + cycle * 1.25,
        puff.basePos[2] - cycle * 0.18,
      );
      const s = 0.7 + Math.sin(cycle * Math.PI) * 0.65;
      puff.mesh.scale.setScalar(s);
    }

    beamRig.rotation.y = elapsed * 0.68;

    // Atmosphere animations
    for (const cloud of clouds) {
      cloud.group.position.x =
        ((cloud.baseX + elapsed * cloud.speed + 26) % 52) - 26;
    }

    for (const gull of gulls) {
      const a = elapsed * gull.speed + gull.phase;
      const gx = gull.center[0] + Math.cos(a) * gull.radius;
      const gz = gull.center[2] + Math.sin(a) * gull.radius;
      gull.group.position.set(
        gx,
        gull.center[1] + Math.sin(elapsed * 2.0 + gull.phase) * 0.25,
        gz,
      );
      gull.group.rotation.y = -a;
      const flap = Math.sin(elapsed * 7.5 + gull.phase) * 0.45;
      gull.left.rotation.z = flap;
      gull.right.rotation.z = -flap;
    }

    // Coastal shuttle boat figure-8 cruise
    const bt = elapsed * 0.22;
    const bx = Math.sin(bt) * 7.2 - 1.5;
    const bz = -11.8 + Math.sin(bt * 2) * 5.2;
    const dx = Math.cos(bt) * 7.2 * 0.22;
    const dz = Math.cos(bt * 2) * 5.2 * 2 * 0.22;
    shuttle.position.set(bx, 0.06 + Math.sin(elapsed * 2.4) * 0.03, bz);
    shuttle.rotation.y = Math.atan2(dx, dz);
    wakeRing.scale.setScalar(0.85 + ((elapsed * 1.6) % 1) * 0.8);

    // Camera movement
    if (activeMode === "tour") {
      const maxIndex = TOUR_PRESET_LIST.length - 1;
      const progress = Math.max(
        0,
        Math.min(maxIndex, callbacks.getTourProgress()),
      );
      const i0 = Math.floor(progress);
      const i1 = Math.min(maxIndex, i0 + 1);
      const t = progress - i0;
      const s = t * t * (3 - 2 * t);
      const a = TOUR_PRESET_LIST[i0];
      const b = TOUR_PRESET_LIST[i1];

      targetCamPos.set(
        a.position[0] + (b.position[0] - a.position[0]) * s,
        a.position[1] + (b.position[1] - a.position[1]) * s,
        a.position[2] + (b.position[2] - a.position[2]) * s,
      );
      targetLookAt.set(
        a.lookAt[0] + (b.lookAt[0] - a.lookAt[0]) * s,
        a.lookAt[1] + (b.lookAt[1] - a.lookAt[1]) * s,
        a.lookAt[2] + (b.lookAt[2] - a.lookAt[2]) * s,
      );
    } else if (activeMode === "explore") {
      const moveSpeed = 14 * dt;
      const forwardX = -Math.sin(exploreYaw);
      const forwardZ = -Math.cos(exploreYaw);
      const rightX = Math.cos(exploreYaw);
      const rightZ = -Math.sin(exploreYaw);

      if (keysPressed.has("w") || keysPressed.has("arrowup")) {
        exploreFocus.x += forwardX * moveSpeed;
        exploreFocus.z += forwardZ * moveSpeed;
      }
      if (keysPressed.has("s") || keysPressed.has("arrowdown")) {
        exploreFocus.x -= forwardX * moveSpeed;
        exploreFocus.z -= forwardZ * moveSpeed;
      }
      if (keysPressed.has("a") || keysPressed.has("arrowleft")) {
        exploreFocus.x -= rightX * moveSpeed;
        exploreFocus.z -= rightZ * moveSpeed;
      }
      if (keysPressed.has("d") || keysPressed.has("arrowright")) {
        exploreFocus.x += rightX * moveSpeed;
        exploreFocus.z += rightZ * moveSpeed;
      }
      exploreFocus.x = Math.max(-22, Math.min(22, exploreFocus.x));
      exploreFocus.z = Math.max(-36, Math.min(10, exploreFocus.z));

      targetLookAt.copy(exploreFocus);
      targetCamPos.set(
        exploreFocus.x + Math.sin(exploreYaw) * Math.cos(explorePitch) * exploreDist,
        exploreFocus.y + Math.sin(explorePitch) * exploreDist,
        exploreFocus.z + Math.cos(exploreYaw) * Math.cos(explorePitch) * exploreDist,
      );
    }

    const lerpFactor = Math.min(1, dt * (activeMode === "explore" ? 8.5 : 5.5));
    camera.position.lerp(targetCamPos, lerpFactor);
    currentLookAt.lerp(targetLookAt, lerpFactor);
    camera.lookAt(currentLookAt);

    renderer.render(scene, camera);

    // Project landmark pins & telemetry only when Map or Explore overlay is active
    if (activeMode === "map" || activeMode === "explore") {
      for (let i = 0; i < LANDMARKS.length; i++) {
        const lm = LANDMARKS[i];
        projVec.set(lm.pos[0], lm.pinHeight, lm.pos[2]).project(camera);
        projectedPins[i].x = (projVec.x * 0.5 + 0.5) * viewportWidth;
        projectedPins[i].y = (-projVec.y * 0.5 + 0.5) * viewportHeight;
        projectedPins[i].visible = projVec.z < 1 && projVec.z > -1;
      }

      const headingRad = Math.atan2(
        currentLookAt.x - camera.position.x,
        -(currentLookAt.z - camera.position.z),
      );
      telemetry.heading = Math.round(((headingRad * 180) / Math.PI + 360) % 360);
      telemetry.altitude = Math.round(camera.position.y * 10) / 10;
      callbacks.onHudUpdate(projectedPins, telemetry);
    }

    if (!notifiedReady) {
      notifiedReady = true;
      callbacks.onReady();
    }
  };

  const onVisibilityChange = () => {
    if (document.hidden) {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (!disposed && rafId === 0) {
      prevTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  rafId = requestAnimationFrame(tick);

  return {
    setStop(stop) {
      activeStop = stop;
      if (activeMode === "tour") applyPreset();
    },
    setMode(mode, inspectProject) {
      activeMode = mode;
      if (inspectProject) activeInspect = inspectProject;
      if (mode === "explore") {
        exploreFocus.copy(currentLookAt);
        const offset = camera.position.clone().sub(exploreFocus);
        exploreDist = Math.max(9, Math.min(48, offset.length()));
        explorePitch = Math.max(
          0.18,
          Math.min(1.22, Math.asin(offset.y / exploreDist)),
        );
        exploreYaw = Math.atan2(offset.x, offset.z);
      } else {
        applyPreset();
      }
    },
    setNight(night) {
      const next = night ? 1 : 0;
      if (next !== targetNight) {
        targetNight = next;
        nightDirty = true;
      }
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      rafId = 0;
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("webglcontextlost", onContextLost);

      for (const d of disposables) d.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) container.removeChild(canvas);
    },
  };
}
