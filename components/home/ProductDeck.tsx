"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  type PanInfo,
} from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import type { ProductScreen } from "@/lib/studio";

function ScreenPicture({
  screen,
  sizes,
  priority = false,
}: {
  screen: ProductScreen;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <picture>
      <source srcSet={screen.srcSet} sizes={sizes} type="image/webp" />
      <Image
        src={screen.src}
        alt={screen.alt}
        width={screen.width}
        height={screen.height}
        sizes={sizes}
        loading="eager"
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        draggable={false}
        unoptimized
      />
    </picture>
  );
}

export function ProductDeck({ screens }: { screens: ProductScreen[] }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const reducedMotion = useReducedMotion();

  const stageRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const expandButtonRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const overflowSnapshot = useRef("");

  const active = screens[index] ?? screens[0];

  const select = useCallback(
    (nextIndex: number) => {
      const normalized = (nextIndex + screens.length) % screens.length;
      if (normalized === index) return;
      setDirection(normalized > index ? 1 : -1);
      setIndex(normalized);
    },
    [index, screens.length],
  );

  const handleDragEnd = (
    _event: MouseEvent | globalThis.PointerEvent | TouchEvent,
    info: PanInfo,
  ) => {
    if (info.offset.x < -48 || info.velocity.x < -340) {
      select(index + 1);
    } else if (info.offset.x > 48 || info.velocity.x > 340) {
      select(index - 1);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    let target: number | null = null;
    if (event.key === "ArrowRight") target = (index + 1) % screens.length;
    else if (event.key === "ArrowLeft")
      target = (index - 1 + screens.length) % screens.length;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = screens.length - 1;
    if (target === null) return;

    event.preventDefault();
    select(target);
    if (event.currentTarget.getAttribute("role") === "tablist") {
      tabRefs.current[target]?.focus();
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType !== "mouse") return;
    const node = stageRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width;
    const ny = (event.clientY - rect.top) / rect.height;
    const rx = ((0.5 - ny) * 3.6).toFixed(2);
    const ry = ((nx - 0.5) * 3.6).toFixed(2);
    node.style.setProperty("--mx", `${(nx * 100).toFixed(1)}%`);
    node.style.setProperty("--my", `${(ny * 100).toFixed(1)}%`);
    node.style.setProperty("--rx", `${rx}deg`);
    node.style.setProperty("--ry", `${ry}deg`);
  };

  const handlePointerLeave = () => {
    const node = stageRef.current;
    if (!node) return;
    node.style.setProperty("--rx", "0deg");
    node.style.setProperty("--ry", "0deg");
  };

  const openLightbox = () => {
    const dialog = lightboxRef.current;
    if (!dialog || dialog.open) return;
    overflowSnapshot.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    setLightboxOpen(true);
  };

  const closeLightbox = useCallback(() => {
    const dialog = lightboxRef.current;
    if (dialog?.open) dialog.close();
    document.body.style.overflow = overflowSnapshot.current;
    setLightboxOpen(false);
    expandButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    const dialog = lightboxRef.current;
    return () => {
      if (dialog?.open) {
        document.body.style.overflow = overflowSnapshot.current;
      }
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="product-deck"
        data-testid="product-deck"
        data-active-id={active.id}
      >
        <div
          ref={stageRef}
          className="deck-stage"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <div className="deck-chrome">
            <div className="deck-identity">
              <span className="deck-project">{active.projectTitle}</span>
              <span className="deck-sep" aria-hidden="true">
                /
              </span>
              <span className="deck-surface">{active.surface}</span>
              <span className="deck-caption">{active.description}</span>
            </div>

            <div className="deck-controls">
              <span className="deck-counter" aria-live="polite">
                {index + 1} / {screens.length}
              </span>
              <Link
                href={`/projects/${active.project}`}
                prefetch={false}
                className="text-link deck-case-link"
              >
                Case study <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
              <div className="deck-step-buttons">
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Previous product surface"
                  onClick={() => select(index - 1)}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Next product surface"
                  onClick={() => select(index + 1)}
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
              <button
                ref={expandButtonRef}
                type="button"
                className="icon-button"
                aria-label={`Expand ${active.projectTitle} ${active.surface} preview`}
                onClick={openLightbox}
              >
                <Maximize2 size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className="deck-viewport"
            id="deck-panel"
            role="tabpanel"
            aria-labelledby={`deck-tab-${active.id}`}
            tabIndex={0}
            onKeyDown={handleKeyDown}
          >
            <AnimatePresence initial={false} mode="popLayout" custom={direction}>
              <motion.div
                key={active.id}
                custom={direction}
                className="deck-slide"
                drag={mounted && !reducedMotion ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={handleDragEnd}
                initial={
                  reducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, x: direction * 28, scale: 0.99 }
                }
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: direction * -28, scale: 0.99 }
                }
                transition={{
                  duration: reducedMotion ? 0.01 : 0.28,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <ScreenPicture
                  screen={active}
                  sizes="(max-width: 767px) 92vw, 1140px"
                  priority={active.id === screens[0]?.id}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div
          className="deck-dock"
          role="tablist"
          aria-label="Product preview surfaces"
          onKeyDown={handleKeyDown}
        >
          {screens.map((item, i) => {
            const isSelected = i === index;
            return (
              <button
                key={item.id}
                ref={(node) => {
                  tabRefs.current[i] = node;
                }}
                id={`deck-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="deck-panel"
                tabIndex={isSelected ? 0 : -1}
                className={`deck-tab${isSelected ? " is-active" : ""}`}
                onClick={() => select(i)}
              >
                {isSelected ? (
                  <motion.span
                    layoutId="deck-active-pill"
                    className="deck-tab-pill"
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 34,
                    }}
                    aria-hidden="true"
                  />
                ) : null}
                <span className="deck-tab-label">
                  <span className="deck-tab-project">{item.projectTitle}</span>
                  <span>{item.surface}</span>
                </span>
              </button>
            );
          })}
        </div>

        <dialog
          ref={lightboxRef}
          className="media-dialog"
          aria-labelledby="deck-lightbox-title"
          data-open={lightboxOpen}
          onCancel={(event) => {
            event.preventDefault();
            closeLightbox();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeLightbox();
          }}
        >
          <div className="media-dialog-inner">
            <div className="media-dialog-bar">
              <div>
                <h3 id="deck-lightbox-title">
                  {active.projectTitle} — {active.surface}
                </h3>
                <p>{active.description}</p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Close preview"
                onClick={closeLightbox}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="media-dialog-stage">
              <ScreenPicture
                screen={active}
                sizes="(max-width: 767px) 94vw, 1280px"
              />
            </div>
          </div>
        </dialog>
      </div>
    </MotionConfig>
  );
}
