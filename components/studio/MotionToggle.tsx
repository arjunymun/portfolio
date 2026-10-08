"use client";

import { Pause, Play } from "lucide-react";
import { toggleCinematicMotion, useMotionControl } from "./useCinematicMotion";

export function MotionToggle() {
  const { available, paused } = useMotionControl();
  if (!available) return null;
  const label = paused ? "Resume motion" : "Pause motion";
  return (
    <button
      type="button"
      className="hero-motion-toggle"
      aria-label={label}
      aria-pressed={paused}
      title={label}
      onClick={toggleCinematicMotion}
    >
      {paused ? <Play size={14} /> : <Pause size={14} />}
    </button>
  );
}
