"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Maximize2, Play, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import type { ProjectSummary } from "@/lib/content";
import type { ProductScreen } from "@/lib/studio";
import type { SideoutFilmProps } from "../motion/SideoutFilmComposition";

const ProductFilmPlayer = dynamic(
  () => import("../studio/ProductFilmPlayer"),
  {
    ssr: false,
    loading: () => (
      <div className="film-loading" role="status">
        Loading product film...
      </div>
    ),
  },
);

const sideoutFilmProps: SideoutFilmProps = {
  customer: {
    label: "Customer",
    heading: "Three surfaces, one system.",
    image: "/studio/sideout-customer.webp",
    detailImage: "/studio/sideout-booking-rules.webp",
    detailLabel: "Booking rules",
    detail: "Booking rules, member value, and offers in one view.",
  },
  wallet: {
    label: "Wallet",
    heading: "Value beyond the booking.",
    image: "/studio/sideout-wallet.webp",
    detailImage: "/studio/sideout-wallet-value.webp",
    detailLabel: "Wallet value",
    detail: "Credits, packs, and memberships as part of booking.",
  },
  operator: {
    label: "Operator",
    heading: "Built for repeat play.",
    image: "/studio/sideout-operator.webp",
    detailImage: "/studio/sideout-approvals.webp",
    detailLabel: "Request approvals",
    detail: "Approvals, occupancy, and retention for venue staff.",
  },
};

export function ProductInspector({
  project,
  screens,
  open,
  onClose,
}: {
  project: ProjectSummary | null;
  screens: ProductScreen[];
  open: boolean;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [filmOpen, setFilmOpen] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const zoomRef = useRef<HTMLDialogElement>(null);
  const filmRef = useRef<HTMLDialogElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const overflowSnapshot = useRef("");

  const active = screens[selected] ?? screens[0];
  const isSideout = project?.slug === "sideout";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && project) {
      if (!dialog.open) {
        overflowSnapshot.current = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialog.showModal();
      }
    } else if (!open && dialog.open) {
      dialog.close();
      document.body.style.overflow = overflowSnapshot.current;
    }

    return () => {
      if (dialog.open) {
        dialog.close();
        document.body.style.overflow = overflowSnapshot.current;
      }
    };
  }, [open, project]);

  const closeZoom = useCallback(() => {
    const z = zoomRef.current;
    if (z?.open) z.close();
    setZoomOpen(false);
  }, []);

  const closeFilm = useCallback(() => {
    const f = filmRef.current;
    if (f?.open) f.close();
    setFilmOpen(false);
  }, []);

  const handleClose = useCallback(() => {
    closeZoom();
    closeFilm();
    onClose();
  }, [closeFilm, closeZoom, onClose]);

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    current: number,
  ) => {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (current + 1) % screens.length;
    else if (event.key === "ArrowLeft")
      next = (current - 1 + screens.length) % screens.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = screens.length - 1;
    if (next === null) return;

    event.preventDefault();
    setSelected(next);
    tabRefs.current[next]?.focus();
  };

  if (!project || !active) return null;

  const caseStudy = project.links.find((l) => l.href.startsWith("/projects/"));
  const live = project.links.find((l) => l.external && !/repo/i.test(l.label));

  return (
    <>
      <dialog
        ref={dialogRef}
        className="inspector-dialog"
        aria-label={`${project.title} surface inspector`}
        onCancel={(event) => {
          event.preventDefault();
          handleClose();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) handleClose();
        }}
      >
        <div className="inspector-sheet" data-testid="product-inspector">
          <div className="inspector-head">
            <div>
              <p className="card-kicker">{project.kicker}</p>
              <h2>{project.title}</h2>
            </div>
            <button
              type="button"
              className="chart-btn"
              onClick={handleClose}
              aria-label="Step outside inspector"
            >
              <X size={15} aria-hidden="true" />
              Step outside
            </button>
          </div>

          <div className="inspector-bar">
            <div
              role="tablist"
              aria-label={`${project.title} surfaces`}
              className="inspector-tabs"
            >
              {screens.map((item, i) => {
                const isSelected = selected === i;
                return (
                  <button
                    key={item.id}
                    ref={(node) => {
                      tabRefs.current[i] = node;
                    }}
                    type="button"
                    role="tab"
                    id={`insp-tab-${item.id}`}
                    aria-controls="inspector-panel"
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    className={`inspector-tab${isSelected ? " is-active" : ""}`}
                    onClick={() => setSelected(i)}
                    onKeyDown={(event) => handleTabKeyDown(event, i)}
                  >
                    {item.surface}
                  </button>
                );
              })}
            </div>

            <div className="inspector-tools">
              {isSideout ? (
                <button
                  type="button"
                  className="chart-btn inspector-film-btn"
                  aria-label="Play Sideout product film"
                  onClick={() => {
                    setFilmOpen(true);
                    filmRef.current?.showModal();
                  }}
                >
                  <Play size={14} aria-hidden="true" />
                  Watch 9s film
                </button>
              ) : null}
              <button
                type="button"
                className="icon-button"
                aria-label={`Expand ${project.title} ${active.surface} screenshot`}
                onClick={() => {
                  setZoomOpen(true);
                  zoomRef.current?.showModal();
                }}
              >
                <Maximize2 size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className="inspector-panel"
            role="tabpanel"
            id="inspector-panel"
            aria-labelledby={`insp-tab-${active.id}`}
            tabIndex={0}
          >
            <div className="inspector-frame">
              <picture>
                <source
                  srcSet={active.srcSet}
                  sizes="(max-width: 767px) 92vw, 720px"
                  type="image/webp"
                />
                <Image
                  src={active.src}
                  alt={active.alt}
                  width={active.width}
                  height={active.height}
                  sizes="(max-width: 767px) 92vw, 720px"
                  unoptimized
                />
              </picture>
            </div>
            <p className="inspector-caption">
              <strong>{active.surface}</strong> — {active.description}
            </p>
          </div>

          <p className="inspector-summary">{project.summary}</p>

          <ul className="card-stack" aria-label={`${project.title} stack`}>
            {project.stack.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>

          <div className="inspector-footer">
            {caseStudy ? (
              <Link
                href={caseStudy.href}
                prefetch={false}
                className="chart-btn chart-btn-primary"
                onClick={handleClose}
              >
                Read case study <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            ) : null}
            {live ? (
              <a
                href={live.href}
                target="_blank"
                rel="noreferrer"
                className="chart-btn"
              >
                {isSideout ? "Live product" : "Live demo"}{" "}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
      </dialog>

      <dialog
        ref={zoomRef}
        className="media-dialog"
        aria-label={`${project.title} — ${active.surface}`}
        data-open={zoomOpen}
        onCancel={(event) => {
          event.preventDefault();
          closeZoom();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeZoom();
        }}
      >
        <div className="media-dialog-inner">
          <div className="media-dialog-bar">
            <div>
              <h3>
                {project.title} — {active.surface}
              </h3>
              <p>{active.description}</p>
            </div>
            <button
              type="button"
              className="icon-button"
              aria-label="Close screenshot"
              onClick={closeZoom}
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>
          <div className="media-dialog-stage">
            <picture>
              <source
                srcSet={active.srcSet}
                sizes="(max-width: 767px) 94vw, 1180px"
                type="image/webp"
              />
              <Image
                src={active.src}
                alt={active.alt}
                width={active.width}
                height={active.height}
                sizes="(max-width: 767px) 94vw, 1180px"
                unoptimized
              />
            </picture>
          </div>
        </div>
      </dialog>

      {isSideout ? (
        <dialog
          ref={filmRef}
          className="media-dialog film-dialog"
          aria-label="Sideout / Product film"
          onCancel={(event) => {
            event.preventDefault();
            closeFilm();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeFilm();
          }}
        >
          <div className="media-dialog-inner">
            <div className="media-dialog-bar">
              <div>
                <h3>Sideout / Product film</h3>
                <p>
                  9-second walkthrough across customer, wallet, and operator
                  views
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Close product film"
                onClick={closeFilm}
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>
            {filmOpen ? <ProductFilmPlayer film={sideoutFilmProps} /> : null}
          </div>
        </dialog>
      ) : null}
    </>
  );
}
