"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useState } from "react";
import {
  disableCinematicMotion,
  useStudioMotionState,
} from "../studio/useCinematicMotion";

const KineticScene = dynamic(() => import("./KineticScene"), { ssr: false });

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
            srcSet="/studio/field-poster-compact.webp"
          />
          <Image
            src="/studio/field-poster.webp"
            alt=""
            width={1440}
            height={760}
            unoptimized
            loading="eager"
            fetchPriority="high"
          />
        </picture>
      </div>
      {mode === "active" && (
        <KineticScene onReady={onReady} onError={onError} />
      )}
    </div>
  );
}

export function HeroField() {
  const mode = useStudioMotionState();
  return <Field key={mode} mode={mode} />;
}
