"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useState } from "react";
import { preload } from "react-dom";
import { SceneBoundary } from "./SceneBoundary";
import {
  disableCinematicMotion,
  useStudioMotionState,
} from "../studio/useCinematicMotion";

const ExhibitionScene = dynamic(() => import("./ExhibitionScene"), {
  ssr: false,
});

function Field({ mode }: { mode: "active" | "static" | "unavailable" }) {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => disableCinematicMotion(), []);
  return (
    <div
      className="field-shell"
      data-testid="studio-surface"
      data-scene-state={
        mode === "active" ? (ready ? "ready" : "loading") : mode
      }
      aria-hidden="true"
    >
      <div className="field-poster" data-testid="studio-poster">
        <picture>
          <source
            media="(max-width: 767px)"
            type="image/avif"
            srcSet="/studio/spatial-identity-compact.avif"
          />
          <source
            media="(min-width: 768px)"
            type="image/avif"
            srcSet="/studio/spatial-identity.avif"
          />
          <source
            media="(max-width: 767px)"
            srcSet="/studio/spatial-identity-compact.webp"
          />
          <Image
            src="/studio/spatial-identity.webp"
            alt=""
            fill
            sizes="100vw"
            unoptimized
            loading="eager"
            fetchPriority="high"
            decoding="sync"
          />
        </picture>
      </div>
      {mode === "active" && (
        <SceneBoundary onError={onError}>
          <ExhibitionScene onReady={onReady} onError={onError} />
        </SceneBoundary>
      )}
    </div>
  );
}

export function HeroField() {
  preload("/studio/spatial-identity-compact.avif", {
    as: "image",
    type: "image/avif",
    fetchPriority: "high",
    media: "(max-width: 767px)",
  });
  preload("/studio/spatial-identity.avif", {
    as: "image",
    type: "image/avif",
    fetchPriority: "high",
    media: "(min-width: 768px)",
  });
  const mode = useStudioMotionState();
  return <Field key={mode} mode={mode} />;
}
