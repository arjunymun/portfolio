export type StopId = "start" | "sideout" | "draftlens" | "about" | "contact";

export type WorldMode = "tour" | "inspect" | "map" | "explore";

export interface LandmarkDef {
  id: Exclude<StopId, "start">;
  number: string;
  label: string;
  subtitle: string;
  pos: [number, number, number];
  radius: number;
  pinHeight: number;
}

export interface CameraPreset {
  position: [number, number, number];
  lookAt: [number, number, number];
}

export const LANDMARKS: LandmarkDef[] = [
  {
    id: "sideout",
    number: "01",
    label: "Sideout",
    subtitle: "Venue OS · Dehradun",
    pos: [-8.5, 0, -2.0],
    radius: 4.5,
    pinHeight: 4.4,
  },
  {
    id: "draftlens",
    number: "02",
    label: "DraftLens",
    subtitle: "AI Verification Observatory",
    pos: [10.0, 0, -9.0],
    radius: 4.3,
    pinHeight: 5.2,
  },
  {
    id: "about",
    number: "03",
    label: "St. John's",
    subtitle: "Harbour Studio · NL",
    pos: [-7.5, 0, -22.5],
    radius: 4.4,
    pinHeight: 4.6,
  },
  {
    id: "contact",
    number: "04",
    label: "Cape Signal",
    subtitle: "Writing & Dispatch",
    pos: [10.5, 0, -25.5],
    radius: 4.0,
    pinHeight: 6.2,
  },
];

export const TOUR_PRESETS: Record<StopId, CameraPreset> = {
  start: {
    position: [0.8, 11.4, 22.0],
    lookAt: [0.4, 1.5, -11.5],
  },
  sideout: {
    position: [-1.4, 6.1, 7.6],
    lookAt: [-5.6, 1.35, -2.0],
  },
  draftlens: {
    position: [16.8, 6.3, 0.6],
    lookAt: [12.9, 1.75, -9.0],
  },
  about: {
    position: [-0.8, 5.9, -12.6],
    lookAt: [-4.6, 1.55, -22.5],
  },
  contact: {
    position: [17.2, 6.7, -15.2],
    lookAt: [13.4, 2.35, -25.5],
  },
};

export const INSPECT_PRESETS: Record<"sideout" | "draftlens", CameraPreset> = {
  sideout: {
    position: [-3.4, 5.1, 5.0],
    lookAt: [-6.8, 1.25, -2.0],
  },
  draftlens: {
    position: [14.8, 5.4, -1.8],
    lookAt: [11.6, 1.75, -9.0],
  },
};

export const MAP_PRESET: CameraPreset = {
  position: [1.2, 49.0, -14.5],
  lookAt: [1.2, 0.0, -16.2],
};

export const STOP_ORDER: StopId[] = [
  "start",
  "sideout",
  "draftlens",
  "about",
  "contact",
];

export const STOP_LABELS: Record<StopId, string> = {
  start: "Overview",
  sideout: "Sideout",
  draftlens: "DraftLens",
  about: "St. John's",
  contact: "Dispatch",
};
