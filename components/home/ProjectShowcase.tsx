"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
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

export function ProjectShowcase({
  project,
  screens,
  variant,
}: {
  project: ProjectSummary;
  screens: ProductScreen[];
  variant: "primary" | "secondary";
}) {
  const [selected, setSelected] = useState(0);
  const [filmOpen, setFilmOpen] = useState(false);

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const filmDialogRef = useRef<HTMLDialogElement>(null);
  const expandRef = useRef<HTMLButtonElement>(null);
  const filmTriggerRef = useRef<HTMLButtonElement>(null);
  const overflowSnapshot = useRef("");

  const active = screens[selected] ?? screens[0];
  const caseStudy = project.links.find((item) =>
    item.href.startsWith("/projects/"),
  );
  const live = project.links.find(
    (item) => item.external && !/repo/i.test(item.label),
  );
  const repo = project.links.find(
    (item) => item.external && /repo/i.test(item.label),
  );
  const isSideout = project.slug === "sideout";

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

  const openLightbox = () => {
    const dialog = lightboxRef.current;
    if (!dialog || dialog.open) return;
    overflowSnapshot.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
  };

  const closeLightbox = useCallback(() => {
    const dialog = lightboxRef.current;
    if (dialog?.open) dialog.close();
    document.body.style.overflow = overflowSnapshot.current;
    expandRef.current?.focus();
  }, []);

  const openFilm = () => {
    const dialog = filmDialogRef.current;
    if (!dialog || dialog.open) return;
    overflowSnapshot.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setFilmOpen(true);
    dialog.showModal();
  };

  const closeFilm = useCallback(() => {
    const dialog = filmDialogRef.current;
    if (dialog?.open) dialog.close();
    setFilmOpen(false);
    document.body.style.overflow = overflowSnapshot.current;
    filmTriggerRef.current?.focus();
  }, []);

  useEffect(() => {
    const lightbox = lightboxRef.current;
    const film = filmDialogRef.current;
    return () => {
      if (lightbox?.open || film?.open) {
        document.body.style.overflow = overflowSnapshot.current;
      }
    };
  }, []);

  const surfaceSwitcher = (
    <div className="showcase-bar">
      <div
        role="tablist"
        aria-label={`${project.title} surfaces`}
        className="showcase-tabs"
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
              id={`${project.slug}-tab-${i}`}
              aria-controls={`${project.slug}-panel`}
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              className={`showcase-tab${isSelected ? " is-active" : ""}`}
              onClick={() => setSelected(i)}
              onKeyDown={(event) => handleTabKeyDown(event, i)}
            >
              {isSelected ? (
                <motion.span
                  layoutId={`${project.slug}-tab-pill`}
                  className="showcase-tab-pill"
                  transition={{
                    type: "spring",
                    stiffness: 420,
                    damping: 34,
                  }}
                  aria-hidden="true"
                />
              ) : null}
              <span>{item.surface}</span>
            </button>
          );
        })}
      </div>

      <div className="showcase-bar-actions">
        {isSideout ? (
          <button
            ref={filmTriggerRef}
            type="button"
            className="button button-quiet showcase-film-btn"
            aria-label="Play Sideout product film"
            onClick={openFilm}
          >
            <Play size={14} aria-hidden="true" />
            Watch 9s film
          </button>
        ) : null}
        <button
          ref={expandRef}
          type="button"
          className="icon-button"
          aria-label={`Expand ${project.title} ${active.surface} screenshot`}
          onClick={openLightbox}
        >
          <Maximize2 size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  const screenPanel = (
    <div
      className="showcase-media"
      role="tabpanel"
      id={`${project.slug}-panel`}
      aria-labelledby={`${project.slug}-tab-${selected}`}
      tabIndex={0}
    >
      <div className="showcase-frame">
        <picture>
          <source
            srcSet={active.srcSet}
            sizes={
              variant === "primary"
                ? "(max-width: 767px) 92vw, 1120px"
                : "(max-width: 1023px) 92vw, 560px"
            }
            type="image/webp"
          />
          <Image
            src={active.src}
            alt={active.alt}
            width={active.width}
            height={active.height}
            sizes={
              variant === "primary"
                ? "(max-width: 767px) 92vw, 1120px"
                : "(max-width: 1023px) 92vw, 560px"
            }
            loading="lazy"
            unoptimized
          />
        </picture>
      </div>
      <p className="showcase-media-caption">
        <span>{active.surface}</span>
        <span aria-hidden="true">·</span>
        <span>{active.description}</span>
      </p>
    </div>
  );

  const projectLinks = (
    <div className="showcase-links">
      {caseStudy ? (
        <Link
          className={
            variant === "primary" ? "button" : "button button-quiet"
          }
          prefetch={false}
          href={caseStudy.href}
        >
          Read case study <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      ) : null}
      {live ? (
        <a
          className="text-link"
          href={live.href}
          target="_blank"
          rel="noreferrer"
        >
          {isSideout ? "Live product" : "Live demo"}{" "}
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      ) : null}
      {repo ? (
        <a
          className="text-link"
          href={repo.href}
          target="_blank"
          rel="noreferrer"
        >
          Source code <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <article
        className={`project-card project-card-${variant}`}
        data-testid={`showcase-${project.slug}`}
      >
        {variant === "primary" ? (
          <>
            <header className="showcase-header">
              <div className="showcase-title-group">
                <p className="showcase-kicker">{project.kicker}</p>
                <h3>{project.title}</h3>
              </div>
              <div className="showcase-meta">
                <span>{project.status}</span>
                <span aria-hidden="true">·</span>
                <span>{project.year}</span>
              </div>
            </header>

            {surfaceSwitcher}
            {screenPanel}

            <div className="showcase-details">
              <div>
                <p className="showcase-summary">{project.summary}</p>
                <p className="honesty-note">
                  Demo and live runtime paths. Payment and messaging
                  integrations include scaffolding; production usage is not
                  implied.
                </p>
              </div>
              <div className="showcase-aside">
                <p className="showcase-role">{project.role}</p>
                <ul className="stack-list" aria-label={`${project.title} stack`}>
                  {project.stack.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                {projectLinks}
              </div>
            </div>
          </>
        ) : (
          <div className="showcase-split">
            <div className="showcase-split-info">
              <div className="showcase-meta">
                <span>{project.kicker}</span>
                <span aria-hidden="true">·</span>
                <span>{project.year}</span>
              </div>
              <h3>{project.title}</h3>
              <p className="showcase-summary">{project.summary}</p>
              <ul className="stack-list" aria-label={`${project.title} stack`}>
                {project.stack.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="honesty-note">
                Hosted link runs the seeded demo workspace; pipeline architecture
                reflects the upgraded FastAPI, OpenAI Responses API, pgvector,
                and 20-case eval stack. Citation checks report confidence
                signals, not guarantees.
              </p>
              {projectLinks}
            </div>

            <div className="showcase-split-media">
              {surfaceSwitcher}
              {screenPanel}
            </div>
          </div>
        )}

        <dialog
          ref={lightboxRef}
          className="media-dialog"
          aria-labelledby={`${project.slug}-lightbox-title`}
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
                <h3 id={`${project.slug}-lightbox-title`}>
                  {project.title} — {active.surface}
                </h3>
                <p>{active.description}</p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Close screenshot"
                onClick={closeLightbox}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="media-dialog-stage">
              <picture>
                <source
                  srcSet={active.srcSet}
                  sizes="(max-width: 767px) 94vw, 1280px"
                  type="image/webp"
                />
                <Image
                  src={active.src}
                  alt={active.alt}
                  width={active.width}
                  height={active.height}
                  sizes="(max-width: 767px) 94vw, 1280px"
                  unoptimized
                />
              </picture>
            </div>
          </div>
        </dialog>

        {isSideout ? (
          <dialog
            ref={filmDialogRef}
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
                  <p>9-second walkthrough across customer, wallet, and operator views</p>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Close product film"
                  onClick={closeFilm}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              {filmOpen ? (
                <ProductFilmPlayer film={sideoutFilmProps} />
              ) : null}
            </div>
          </dialog>
        ) : null}
      </article>
    </MotionConfig>
  );
}
