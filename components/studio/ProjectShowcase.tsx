"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Github,
  Maximize2,
  Play,
  X,
} from "lucide-react";
import {
  lazy,
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import type { ProjectSummary } from "@/lib/content";
import type { ShowcaseView } from "@/lib/studio";
import { useCinematicMotion } from "./useCinematicMotion";
import { StaticProjectMedia } from "./ProjectMedia";
import { SpatialChapter } from "../next/SpatialChapter";
import type {
  FilmView,
  SideoutFilmProps,
} from "../motion/SideoutFilmComposition";

const ProjectMediaMotion = lazy(() => import("./ProjectMediaMotion"));
const ProductFilmPlayer = lazy(() => import("./ProductFilmPlayer"));

class FilmBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p className="film-error" role="alert">
        The motion preview could not load. Close it to return to the project
        screenshots.
      </p>
    ) : (
      this.props.children
    );
  }
}

function filmView(view: ShowcaseView, heading: string): FilmView {
  return {
    label: view.label,
    heading,
    image: view.image.src.slice(1),
    detailImage: view.detailImage.slice(1),
    detailLabel: view.detailLabel,
    detail: view.detail,
  };
}

export function ProjectShowcase({
  project,
  views,
}: {
  project: ProjectSummary;
  views: ShowcaseView[];
  index: number;
}) {
  const [selected, setSelected] = useState(0);
  const [nearViewport, setNearViewport] = useState(false);
  const [filmOpen, setFilmOpen] = useState(false);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const stage = useRef<HTMLDivElement>(null);
  const lightbox = useRef<HTMLDialogElement>(null);
  const filmDialog = useRef<HTMLDialogElement>(null);
  const previousOverflow = useRef<string | null>(null);
  const previousFilmOverflow = useRef<string | null>(null);
  const reduced = !useCinematicMotion();
  const view = views[selected];
  const sideout = project.slug === "sideout";
  const caseStudy = project.links.find((link) => !link.external);
  const live = project.links.find((link) => /live/i.test(link.label));
  const repo = project.links.find((link) => /repo/i.test(link.label));
  const film: SideoutFilmProps | null =
    sideout && views.length === 3
      ? {
          customer: filmView(views[0], "Customer experience."),
          wallet: filmView(views[1], "Value beyond the booking."),
          operator: filmView(views[2], "The operator side."),
        }
      : null;
  useEffect(() => {
    if (reduced || !stage.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, [reduced]);
  useEffect(
    () => () => {
      if (previousOverflow.current !== null) {
        document.body.style.overflow = previousOverflow.current;
      }
      if (previousFilmOverflow.current !== null) {
        document.body.style.overflow = previousFilmOverflow.current;
      }
    },
    [],
  );
  function openScreenshot() {
    if (!lightbox.current || lightbox.current.open) return;
    previousOverflow.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lightbox.current.showModal();
  }
  function restoreScroll() {
    if (previousOverflow.current !== null) {
      document.body.style.overflow = previousOverflow.current;
      previousOverflow.current = null;
    }
  }
  function closeScreenshot() {
    restoreScroll();
    lightbox.current?.close();
  }
  function openFilm() {
    if (!filmDialog.current || filmDialog.current.open) return;
    previousFilmOverflow.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setFilmOpen(true);
    filmDialog.current.showModal();
  }
  function restoreFilm() {
    if (previousFilmOverflow.current !== null) {
      document.body.style.overflow = previousFilmOverflow.current;
      previousFilmOverflow.current = null;
    }
    setFilmOpen(false);
  }
  function closeFilm() {
    restoreFilm();
    filmDialog.current?.close();
  }
  function navigate(event: KeyboardEvent<HTMLButtonElement>, current: number) {
    let next: number;
    if (event.key === "ArrowRight") next = (current + 1) % views.length;
    else if (event.key === "ArrowLeft")
      next = (current - 1 + views.length) % views.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = views.length - 1;
    else return;
    event.preventDefault();
    setSelected(next);
    tabs.current[next]?.focus();
  }
  return (
    <article
      className={`project-showcase ${sideout ? "showcase-sideout" : "showcase-draftlens"}`}
      data-testid={`showcase-${project.slug}`}
    >
      <div className="studio-container">
        <div className="project-topline">
          <span className="studio-eyebrow">{project.kicker}</span>
          <span className="project-year">{project.year}</span>
        </div>
        <div className="project-heading-row">
          <h3>{project.title}</h3>
          <p>
            {sideout
              ? "The business behind\nthe next great game."
              : "Verified AI pipelines,\nnot black-box wrappers."}
          </p>
        </div>
        <SpatialChapter kind={sideout ? "sideout" : "draftlens"} />
        <div className="showcase-toolbar">
          <div
            role="tablist"
            aria-label={`${project.title} screenshots`}
            className="showcase-tabs"
          >
            {views.map((item, i) => (
              <button
                key={item.label}
                type="button"
                role="tab"
                id={`${project.slug}-tab-${i}`}
                aria-controls={`${project.slug}-panel`}
                aria-selected={selected === i}
                tabIndex={selected === i ? 0 : -1}
                ref={(node) => {
                  tabs.current[i] = node;
                }}
                onClick={() => setSelected(i)}
                onKeyDown={(event) => navigate(event, i)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="showcase-runtime">
            <span />
            {sideout
              ? "Primary centerpiece · Customer + operator OS"
              : "AI pipeline · FastAPI, pgvector & 20-case evals"}
          </span>
        </div>
        <div
          ref={stage}
          className="showcase-stage"
          role="tabpanel"
          id={`${project.slug}-panel`}
          aria-labelledby={`${project.slug}-tab-${selected}`}
          tabIndex={0}
        >
          <div className="showcase-stage-caption">
            <span>
              {project.title} / {view.label}
            </span>
            <div className="showcase-stage-tools">
              <span>Product interface</span>
              {film && !reduced ? (
                <button
                  type="button"
                  className="showcase-expand"
                  aria-label="Play Sideout product film"
                  title="Play product film"
                  onClick={openFilm}
                >
                  <Play size={14} />
                </button>
              ) : null}
              <button
                type="button"
                className="showcase-expand"
                aria-label={`Expand ${project.title} screenshot`}
                title="Expand screenshot"
                onClick={openScreenshot}
              >
                <Maximize2 size={14} />
              </button>
            </div>
          </div>
          <Suspense fallback={<StaticProjectMedia view={view} />}>
            {!reduced && nearViewport ? (
              <ProjectMediaMotion view={view} target={stage} />
            ) : (
              <StaticProjectMedia view={view} />
            )}
          </Suspense>
        </div>
        <p className="showcase-caption">{view.detail}</p>
        <div className="project-summary-grid">
          <div>
            <p className="studio-eyebrow">The product</p>
            <p className="project-summary">{project.summary}</p>
          </div>
          <div>
            <p className="studio-eyebrow">My contribution</p>
            <p className="project-role">{project.role}</p>
            <ul className="project-stack">
              {project.stack.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="project-actions">
            {caseStudy ? (
              <Link
                className="studio-button"
                prefetch={false}
                href={caseStudy.href}
              >
                Read case study <ArrowUpRight size={17} />
              </Link>
            ) : null}
            {live ? (
              <a
                className="studio-text-link"
                href={live.href}
                target="_blank"
                rel="noreferrer"
              >
                Live product <ArrowUpRight size={16} />
              </a>
            ) : null}
            {repo ? (
              <a
                className="studio-text-link"
                href={repo.href}
                target="_blank"
                rel="noreferrer"
              >
                <Github size={16} /> Source code <ArrowUpRight size={16} />
              </a>
            ) : null}
          </div>
        </div>
        <p className="project-honesty-note">
          {sideout
            ? "Demo and live runtime paths. Payment and messaging integrations include scaffolding; production usage is not implied."
            : "Hosted link runs the seeded demo workspace; pipeline architecture reflects the upgraded FastAPI, OpenAI Responses API, pgvector, and 20-case eval stack. Citation checks report confidence signals, not guarantees."}
        </p>
        <dialog
          ref={lightbox}
          className="showcase-lightbox"
          aria-labelledby={`${project.slug}-lightbox-title`}
          onClose={restoreScroll}
          onCancel={restoreScroll}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeScreenshot();
          }}
          onKeyDown={(event) => {
            if (event.key === "Tab") {
              const controls =
                event.currentTarget.querySelectorAll<HTMLButtonElement>(
                  "button",
                );
              const first = controls[0];
              const last = controls[controls.length - 1];
              if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last?.focus();
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first?.focus();
              }
              return;
            }
            if (event.key === "ArrowRight") {
              event.preventDefault();
              setSelected((current) => (current + 1) % views.length);
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              setSelected(
                (current) => (current - 1 + views.length) % views.length,
              );
            }
          }}
        >
          <div className="lightbox-header">
            <h4 id={`${project.slug}-lightbox-title`}>
              {project.title} / {view.label}
            </h4>
            <div className="lightbox-tools">
              <button
                type="button"
                aria-label="Previous screenshot"
                title="Previous screenshot"
                onClick={() =>
                  setSelected(
                    (current) => (current - 1 + views.length) % views.length,
                  )
                }
              >
                <ArrowLeft size={17} />
              </button>
              <button
                type="button"
                aria-label="Next screenshot"
                title="Next screenshot"
                onClick={() =>
                  setSelected((current) => (current + 1) % views.length)
                }
              >
                <ArrowRight size={17} />
              </button>
              <button
                type="button"
                aria-label="Close screenshot"
                title="Close screenshot"
                autoFocus
                onClick={closeScreenshot}
              >
                <X size={17} />
              </button>
            </div>
          </div>
          <div className="lightbox-media">
            <Image
              src={view.image.src}
              alt={view.image.alt}
              fill
              sizes="(max-width: 767px) 94vw, 1280px"
              loading="lazy"
              unoptimized
            />
          </div>
          <p className="lightbox-caption">{view.detail}</p>
        </dialog>
        {film ? (
          <dialog
            ref={filmDialog}
            className="showcase-lightbox film-dialog"
            aria-labelledby="sideout-film-title"
            onClose={restoreFilm}
            onCancel={restoreFilm}
            onClick={(event) => {
              if (event.target === event.currentTarget) closeFilm();
            }}
            onKeyDown={(event) => {
              if (event.key !== "Tab") return;
              const controls =
                event.currentTarget.querySelectorAll<HTMLElement>(
                  "button:not(:disabled), input:not(:disabled)",
                );
              const first = controls[0];
              const last = controls[controls.length - 1];
              if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last?.focus();
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first?.focus();
              }
            }}
          >
            <div className="lightbox-header">
              <h4 id="sideout-film-title">Sideout / Product film</h4>
              <div className="lightbox-tools">
                <button
                  type="button"
                  aria-label="Close product film"
                  title="Close film"
                  autoFocus
                  onClick={closeFilm}
                >
                  <X size={17} />
                </button>
              </div>
            </div>
            {filmOpen ? (
              <FilmBoundary>
                <Suspense
                  fallback={
                    <div className="film-poster">
                      <Image
                        src={views[0].image.src}
                        alt={views[0].image.alt}
                        width={1280}
                        height={850}
                        unoptimized
                      />
                      <p role="status">Loading product film...</p>
                    </div>
                  }
                >
                  <ProductFilmPlayer film={film} />
                </Suspense>
              </FilmBoundary>
            ) : null}
            <p className="lightbox-caption">
              Demo screens. Payment and messaging integrations include
              scaffolding; production usage is not implied.
            </p>
          </dialog>
        ) : null}
      </div>
    </article>
  );
}
