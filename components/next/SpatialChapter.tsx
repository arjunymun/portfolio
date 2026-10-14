"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { SceneBoundary } from "./SceneBoundary";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  disableCinematicMotion,
  useStudioMotionState,
} from "../studio/useCinematicMotion";
import { exhibitionGround, type ExhibitionKind } from "./exhibition-types";

const ExhibitionScene = dynamic(() => import("./ExhibitionScene"), {
  ssr: false,
});

function Chapter({
  kind,
  mode,
}: {
  kind: Exclude<ExhibitionKind, "identity">;
  mode: "active" | "static" | "unavailable";
}) {
  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => disableCinematicMotion(), []);
  useEffect(() => {
    if (mode !== "active" || !host.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setNear(entry.isIntersecting);
        if (!entry.isIntersecting) setReady(false);
      },
      { rootMargin: "180px" },
    );
    observer.observe(host.current);
    return () => observer.disconnect();
  }, [mode]);
  return (
    <div
      ref={host}
      className={`spatial-chapter spatial-${kind}`}
      style={{ backgroundColor: exhibitionGround[kind] }}
      data-testid={`spatial-${kind}`}
      data-scene-state={
        mode === "active"
          ? near
            ? ready
              ? "ready"
              : "loading"
            : "dormant"
          : mode
      }
      aria-hidden="true"
    >
      <div className="field-poster">
        <picture>
          <source
            media="(max-width: 767px)"
            srcSet={`/studio/spatial-${kind}-compact.webp`}
          />
          <Image
            src={`/studio/spatial-${kind}.webp`}
            fill
            sizes="100vw"
            alt=""
            unoptimized
          />
        </picture>
      </div>
      {mode === "active" && near && (
        <SceneBoundary onError={onError}>
          <ExhibitionScene kind={kind} onReady={onReady} onError={onError} />
        </SceneBoundary>
      )}
    </div>
  );
}

export function SpatialChapter({
  kind,
}: {
  kind: Exclude<ExhibitionKind, "identity">;
}) {
  const mode = useStudioMotionState();
  return <Chapter key={mode} kind={kind} mode={mode} />;
}
