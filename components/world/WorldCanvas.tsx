"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MutableRefObject,
} from "react";

import {
  LANDMARKS,
  type StopId,
  type WorldMode,
} from "./world-data";
import type {
  ProjectedPin,
  WorldController,
} from "./ArchipelagoScene";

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

function getCanRender3D() {
  return (
    window.matchMedia("(min-width: 768px)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function WorldCanvas({
  stop,
  mode,
  inspectProject,
  pinRefs,
  telemetryRef,
  tourProgressRef,
}: {
  stop: StopId;
  mode: WorldMode;
  inspectProject: "sideout" | "draftlens";
  pinRefs: MutableRefObject<
    Partial<Record<Exclude<StopId, "start">, HTMLButtonElement | null>>
  >;
  telemetryRef: MutableRefObject<HTMLSpanElement | null>;
  tourProgressRef: MutableRefObject<number>;
}) {
  const canRender3D = useSyncExternalStore(
    subscribeMedia,
    getCanRender3D,
    () => false,
  );
  const hostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<WorldController | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const show3D = canRender3D && !failed;

  useEffect(() => {
    if (!show3D) return;
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let instance: WorldController | null = null;
    let lastTelemetry = "";

    import("./ArchipelagoScene")
      .then(({ createArchipelagoWorld }) => {
        if (cancelled) return;
        instance = createArchipelagoWorld(host, {
          getTourProgress: () => tourProgressRef.current,
          onReady: () => {
            if (!cancelled) setReady(true);
          },
          onFallback: () => {
            if (!cancelled) {
              setFailed(true);
              setReady(false);
            }
          },
          onHudUpdate: (pins: ProjectedPin[], telemetry) => {
            for (const pin of pins) {
              const el = pinRefs.current[pin.id];
              if (!el) continue;
              el.style.transform = `translate3d(${pin.x.toFixed(1)}px, ${pin.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
              el.style.opacity = pin.visible ? "1" : "0";
            }
            if (telemetryRef.current) {
              const nextTelemetry = `HDG ${String(telemetry.heading).padStart(3, "0")}° · ALT ${telemetry.altitude.toFixed(1)}m`;
              if (nextTelemetry !== lastTelemetry) {
                lastTelemetry = nextTelemetry;
                telemetryRef.current.textContent = nextTelemetry;
              }
            }
          },
        });
        controllerRef.current = instance;
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    const themeObserver = new MutationObserver(() => {
      controllerRef.current?.setNight(
        document.documentElement.classList.contains("dark"),
      );
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      cancelled = true;
      themeObserver.disconnect();
      instance?.dispose();
      controllerRef.current = null;
    };
  }, [pinRefs, show3D, telemetryRef, tourProgressRef]);

  useEffect(() => {
    controllerRef.current?.setStop(stop);
  }, [stop]);

  useEffect(() => {
    controllerRef.current?.setMode(mode, inspectProject);
  }, [inspectProject, mode]);

  return (
    <div
      className="world-canvas-wrap"
      data-world-ready={show3D && ready ? "true" : "false"}
      aria-hidden="true"
    >
      {/* Illustrated Bathymetric Chart Fallback (Instant SSR + Mobile + Reduced Motion) */}
      <div className="world-chart-fallback" data-testid="world-chart-fallback">
        <svg
          className="world-chart-svg"
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <rect width="1200" height="800" fill="var(--sea)" />
          <g stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.2">
            <path d="M-40 160 C 260 110, 420 260, 740 180 C 980 120, 1120 220, 1260 170" />
            <path d="M-40 310 C 220 360, 500 220, 780 340 C 990 430, 1120 290, 1260 350" />
            <path d="M-40 490 C 240 430, 470 570, 760 470 C 960 400, 1120 540, 1260 480" />
            <path d="M-40 660 C 280 710, 560 580, 860 680 C 1020 730, 1160 630, 1260 660" />
          </g>
          {LANDMARKS.map((lm, i) => {
            const cx = [290, 870, 320, 900][i];
            const cy = [260, 290, 560, 540][i];
            const fill = ["#79b977", "#8ba3ba", "#e9b949", "#dc4a38"][i];
            return (
              <g key={lm.id} transform={`translate(${cx}, ${cy})`}>
                <circle r="118" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="6 6" />
                <circle r="86" stroke="#ffffff" strokeOpacity="0.34" strokeWidth="1.5" />
                <ellipse cx="0" cy="0" rx="64" ry="48" fill="#e8d6b3" stroke="#14204f" strokeWidth="2" />
                <ellipse cx="0" cy="-6" rx="46" ry="34" fill={fill} stroke="#14204f" strokeWidth="2" />
              </g>
            );
          })}
        </svg>
      </div>

      {show3D ? <div ref={hostRef} className="world-3d-host" /> : null}
    </div>
  );
}
