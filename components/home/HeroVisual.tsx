"use client";

import dynamic from "next/dynamic";
import { useCallback, useState, useSyncExternalStore } from "react";

const HeroCanvas3D = dynamic(() => import("./HeroCanvas3D"), {
  ssr: false,
});

function subscribeMedia(callback: () => void) {
  const wide = window.matchMedia("(min-width: 768px)");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  wide.addEventListener("change", callback);
  reduced.addEventListener("change", callback);
  return () => {
    wide.removeEventListener("change", callback);
    reduced.removeEventListener("change", callback);
  };
}

function getCanMount3D() {
  return (
    window.matchMedia("(min-width: 768px)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function HeroVisual() {
  const canMount3D = useSyncExternalStore(
    subscribeMedia,
    getCanMount3D,
    () => false,
  );
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleReady = useCallback(() => setReady(true), []);
  const handleFallback = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);

  const show3D = canMount3D && !failed;

  return (
    <div
      className="hero-visual-stage"
      data-3d-ready={show3D && ready ? "true" : "false"}
      aria-hidden="true"
    >
      <div
        className="hero-visual-fallback"
        data-testid="hero-visual-fallback"
      >
        <div className="hero-orb-glow" />
        <svg
          className="hero-orb-rings"
          viewBox="0 0 360 360"
          fill="none"
        >
          <defs>
            <linearGradient id="orbGradA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.6" />
              <stop offset="50%" stopColor="var(--accent-teal)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="var(--accent-indigo)" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <circle
            cx="180"
            cy="180"
            r="142"
            stroke="url(#orbGradA)"
            strokeWidth="1"
          />
          <circle
            cx="180"
            cy="180"
            r="108"
            stroke="var(--accent-teal)"
            strokeOpacity="0.32"
            strokeWidth="1"
            strokeDasharray="4 7"
          />
          <circle
            cx="180"
            cy="180"
            r="64"
            stroke="var(--accent-indigo)"
            strokeOpacity="0.36"
            strokeWidth="1"
          />
        </svg>
        <div className="hero-orb-core" />
      </div>

      {show3D ? (
        <HeroCanvas3D onReady={handleReady} onFallback={handleFallback} />
      ) : null}

      {show3D && ready ? (
        <span className="hero-3d-hint">Interactive 3D · Drag to orbit</span>
      ) : null}
    </div>
  );
}
