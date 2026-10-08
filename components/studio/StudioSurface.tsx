"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useState } from "react";
import {
  disableCinematicMotion,
  useStudioMotionState,
} from "./useCinematicMotion";

const StudioScene = dynamic(() => import("./StudioScene"), { ssr: false });

function SurfaceContent({
  mode,
}: {
  mode: "active" | "static" | "unavailable";
}) {
  const eligible = mode === "active";
  const [state, setState] = useState<"loading" | "ready" | "unavailable">(
    "loading",
  );
  const onReady = useCallback(() => setState("ready"), []);
  const onError = useCallback(() => {
    setState("unavailable");
    disableCinematicMotion();
  }, []);

  return (
    <div
      className="studio-surface"
      data-testid="studio-surface"
      data-scene-state={
        mode === "unavailable" ? mode : eligible ? state : "static"
      }
      aria-hidden="true"
    >
      <div className="studio-poster" data-testid="studio-poster">
        <picture>
          <source
            media="(min-width: 1100px)"
            srcSet="/studio/poster-wide.webp"
          />
          <source
            media="(min-width: 768px)"
            srcSet="/studio/poster-tablet.webp"
          />
          <Image
            src="/studio/poster-compact.webp"
            alt=""
            width={1000}
            height={583}
            unoptimized
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </div>
      {eligible && state !== "unavailable" ? (
        <StudioScene onReady={onReady} onError={onError} />
      ) : null}
    </div>
  );
}

export function StudioSurface() {
  const mode = useStudioMotionState();
  return <SurfaceContent key={mode} mode={mode} />;
}
