"use client";

import { useSyncExternalStore } from "react";

const motionQuery =
  "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
let webglUnavailable = false;
let motionPaused = false;
const subscribers = new Set<() => void>();
const subscribe = (callback: () => void) => {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", callback);
  subscribers.add(callback);
  return () => {
    query.removeEventListener("change", callback);
    subscribers.delete(callback);
  };
};
const viewportSnapshot = () => window.matchMedia(motionQuery).matches;
const snapshot = () => !motionPaused && viewportSnapshot();
const cinematicSnapshot = () => !webglUnavailable && snapshot();
const serverSnapshot = () => false;
const studioSnapshot = () =>
  webglUnavailable ? "unavailable" : snapshot() ? "active" : "static";
const studioServerSnapshot = () => "static" as const;

export function useCinematicMotion() {
  return useSyncExternalStore(subscribe, cinematicSnapshot, serverSnapshot);
}

export function useStudioMotionState() {
  return useSyncExternalStore(subscribe, studioSnapshot, studioServerSnapshot);
}

export function disableCinematicMotion() {
  webglUnavailable = true;
  subscribers.forEach((callback) => callback());
}

export function useMotionControl() {
  const available = useSyncExternalStore(
    subscribe,
    () => !webglUnavailable && viewportSnapshot(),
    serverSnapshot,
  );
  const paused = useSyncExternalStore(
    subscribe,
    () => motionPaused,
    serverSnapshot,
  );
  return { available, paused };
}

export function toggleCinematicMotion() {
  motionPaused = !motionPaused;
  subscribers.forEach((callback) => callback());
}
