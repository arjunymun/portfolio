"use client";

import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Compass,
  List,
  Map as MapIcon,
  Menu,
  Plus,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { ThemeToggle } from "@/components/layout/ThemeToggle";
import type { BlogPost } from "@/lib/blog";
import type { CapabilityGroup, ProjectSummary } from "@/lib/content";
import { site } from "@/lib/site";
import { screensFor } from "@/lib/studio";
import { CopyEmailButton } from "./CopyEmailButton";
import { IndexSheet } from "./IndexSheet";
import { ProductInspector } from "./ProductInspector";
import { WorldCanvas } from "./WorldCanvas";
import {
  LANDMARKS,
  STOP_LABELS,
  STOP_ORDER,
  type StopId,
  type WorldMode,
} from "./world-data";

export function PortfolioWorld({
  sideout,
  draftlens,
  projects,
  capabilities,
  posts,
}: {
  sideout: ProjectSummary | null;
  draftlens: ProjectSummary | null;
  projects: ProjectSummary[];
  capabilities: CapabilityGroup[];
  posts: BlogPost[];
}) {
  const [activeStop, setActiveStop] = useState<StopId>("start");
  const [mode, setMode] = useState<WorldMode>("tour");
  const [inspectorProject, setInspectorProject] = useState<
    "sideout" | "draftlens" | null
  >(null);
  const [indexOpen, setIndexOpen] = useState(false);

  const stopRefs = useRef<Partial<Record<StopId, HTMLElement | null>>>({});
  const pinRefs = useRef<
    Partial<Record<Exclude<StopId, "start">, HTMLButtonElement | null>>
  >({});
  const telemetryRef = useRef<HTMLSpanElement | null>(null);
  const tourProgressRef = useRef(0);
  const savedScrollYRef = useRef(0);
  const prevModeRef = useRef<WorldMode>("tour");
  const pendingScrollStopRef = useRef<StopId | null>(null);
  const programmaticTargetRef = useRef<{
    stop: StopId;
    targetY: number;
    until: number;
  } | null>(null);

  const computeScrollProgress = useCallback(() => {
    const tops = STOP_ORDER.map((id) => stopRefs.current[id]?.offsetTop ?? 0);
    const last = tops.length - 1;
    const y = window.scrollY;
    let progress = 0;

    if (y <= tops[0]) {
      progress = 0;
    } else if (y >= tops[last]) {
      progress = last;
    } else {
      for (let i = 0; i < last; i++) {
        if (y >= tops[i] && y <= tops[i + 1]) {
          const span = Math.max(1, tops[i + 1] - tops[i]);
          progress = i + (y - tops[i]) / span;
          break;
        }
      }
    }

    tourProgressRef.current = progress;
    return { y, progress };
  }, []);

  const performScrollToStop = useCallback(
    (stop: StopId, behaviorOverride?: ScrollBehavior) => {
      const target = stopRefs.current[stop];
      if (!target) return;
      const targetY = target.offsetTop;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const behavior = behaviorOverride ?? (reduced ? "auto" : "smooth");

      tourProgressRef.current = STOP_ORDER.indexOf(stop);
      setActiveStop(stop);

      if (behavior === "smooth") {
        programmaticTargetRef.current = {
          stop,
          targetY,
          until: performance.now() + 900,
        };
      } else {
        programmaticTargetRef.current = null;
      }

      window.scrollTo({ top: targetY, behavior });
    },
    [],
  );

  const enterMode = useCallback(
    (nextMode: WorldMode) => {
      if (mode === "tour" && (nextMode === "map" || nextMode === "explore")) {
        savedScrollYRef.current = window.scrollY;
      }
      setMode(nextMode);
    },
    [mode],
  );

  const scrollToStop = useCallback(
    (stop: StopId) => {
      setInspectorProject(null);
      setActiveStop(stop);
      tourProgressRef.current = STOP_ORDER.indexOf(stop);

      if (mode === "map" || mode === "explore") {
        pendingScrollStopRef.current = stop;
        setMode("tour");
      } else {
        if (mode !== "tour") setMode("tour");
        performScrollToStop(stop);
      }
    },
    [mode, performScrollToStop],
  );

  const openInspector = useCallback((slug: "sideout" | "draftlens") => {
    setActiveStop(slug);
    setInspectorProject(slug);
    setMode("inspect");
  }, []);

  const closeInspector = useCallback(() => {
    setInspectorProject(null);
    setMode("tour");
  }, []);

  useEffect(() => {
    const prevMode = prevModeRef.current;
    prevModeRef.current = mode;
    if (mode !== "tour") return;

    const pending = pendingScrollStopRef.current;
    if (pending) {
      pendingScrollStopRef.current = null;
      const raf = requestAnimationFrame(() => performScrollToStop(pending));
      return () => cancelAnimationFrame(raf);
    }

    if (prevMode === "map" || prevMode === "explore") {
      const raf = requestAnimationFrame(() => {
        window.scrollTo({ top: savedScrollYRef.current, behavior: "auto" });
        computeScrollProgress();
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [computeScrollProgress, mode, performScrollToStop]);

  useEffect(() => {
    if (mode === "map" || mode === "explore") return;

    let raf = 0;
    const syncFromScroll = () => {
      raf = 0;
      const { y, progress } = computeScrollProgress();
      const locked = programmaticTargetRef.current;
      if (
        locked &&
        performance.now() < locked.until &&
        Math.abs(y - locked.targetY) > 24
      ) {
        setActiveStop((prev) => (prev === locked.stop ? prev : locked.stop));
        return;
      }
      programmaticTargetRef.current = null;
      const nearest =
        STOP_ORDER[
          Math.max(0, Math.min(STOP_ORDER.length - 1, Math.round(progress)))
        ];
      setActiveStop((prev) => (prev === nearest ? prev : nearest));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(syncFromScroll);
    };

    const clearLock = () => {
      programmaticTargetRef.current = null;
    };

    syncFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("wheel", clearLock, { passive: true });
    window.addEventListener("touchstart", clearLock, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("wheel", clearLock);
      window.removeEventListener("touchstart", clearLock);
    };
  }, [computeScrollProgress, mode]);

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if ((STOP_ORDER as readonly string[]).includes(hash)) {
      const raf = requestAnimationFrame(() =>
        performScrollToStop(hash as StopId, "auto"),
      );
      return () => cancelAnimationFrame(raf);
    }
  }, [performScrollToStop]);

  const inspectedSummary =
    inspectorProject === "sideout"
      ? sideout
      : inspectorProject === "draftlens"
        ? draftlens
        : null;
  const inspectedScreens = inspectorProject ? screensFor(inspectorProject) : [];

  return (
    <div
      className="world-shell"
      data-world-mode={mode}
      data-active-stop={activeStop}
    >
      <WorldCanvas
        stop={activeStop}
        mode={mode}
        inspectProject={inspectorProject ?? "sideout"}
        pinRefs={pinRefs}
        telemetryRef={telemetryRef}
        tourProgressRef={tourProgressRef}
      />

      {/* Minimal Floating Top Bar */}
      <header className="world-topbar">
        <a
          href="#start"
          className="world-brand"
          onClick={(event) => {
            event.preventDefault();
            scrollToStop("start");
          }}
        >
          arjunyadav<span className="brand-dot" aria-hidden="true">.</span>
        </a>

        <div className="world-top-tools">
          <nav className="world-top-links" aria-label="Quick navigation">
            <a
              href="#sideout"
              onClick={(e) => {
                e.preventDefault();
                scrollToStop("sideout");
              }}
            >
              Work
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollToStop("about");
              }}
            >
              About
            </a>
            <Link href="/blog" prefetch={false}>
              Writing
            </Link>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToStop("contact");
              }}
            >
              Contact
            </a>
            <a
              href={site.resume.href}
              download={
                site.resume.external ? undefined : site.resume.downloadName
              }
              target={site.resume.external ? "_blank" : undefined}
              rel={site.resume.external ? "noreferrer" : undefined}
              className="chart-btn world-resume-btn"
            >
              Resume <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </nav>

          <ThemeToggle />

          <details
            className="mobile-menu world-mobile-menu"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.currentTarget.open = false;
                event.currentTarget.querySelector("summary")?.focus();
              }
            }}
          >
            <summary className="icon-button" aria-label="Navigation menu">
              <Menu className="menu-open" size={18} aria-hidden="true" />
              <X className="menu-close" size={18} aria-hidden="true" />
            </summary>
            <div id="mobile-navigation" className="mobile-panel">
              {site.navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(event) => {
                    const parent = event.currentTarget.closest("details");
                    if (parent) parent.open = false;
                    if (item.href.startsWith("/#")) {
                      const target = item.href.slice(2);
                      if ((STOP_ORDER as readonly string[]).includes(target)) {
                        event.preventDefault();
                        scrollToStop(target as StopId);
                      }
                    }
                  }}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ))}
              <a
                href={site.resume.href}
                download={
                  site.resume.external ? undefined : site.resume.downloadName
                }
                target={site.resume.external ? "_blank" : undefined}
                rel={site.resume.external ? "noreferrer" : undefined}
              >
                <span>Resume</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </details>
        </div>
      </header>

      {/* Left Progress Rail (Desktop Tour) */}
      <nav
        className="world-rail"
        aria-label="Tour stops"
        hidden={mode === "map" || mode === "explore"}
      >
        {STOP_ORDER.map((id) => {
          const isCurrent = activeStop === id;
          return (
            <button
              key={id}
              type="button"
              className={`rail-tick${isCurrent ? " is-active" : ""}`}
              aria-label={`Jump to ${STOP_LABELS[id]}`}
              aria-current={isCurrent ? "step" : undefined}
              onClick={() => scrollToStop(id)}
            >
              <span className="rail-line" aria-hidden="true" />
              <span className="rail-label">{STOP_LABELS[id]}</span>
            </button>
          );
        })}
      </nav>

      {/* 3D Projected Landmark Pins (Map & Explore Modes) */}
      {mode === "map" || mode === "explore" ? (
        <div className="world-pins" aria-label="3D landmark pins">
          {LANDMARKS.map((lm) => (
            <button
              key={lm.id}
              ref={(node) => {
                pinRefs.current[lm.id] = node;
              }}
              type="button"
              className="world-pin"
              onClick={() => scrollToStop(lm.id)}
            >
              <span className="pin-num">{lm.number}</span>
              <span className="pin-name">{lm.label}</span>
              <small className="pin-sub">{lm.subtitle}</small>
            </button>
          ))}
        </div>
      ) : null}

      {/* Free Explore Telemetry HUD */}
      {mode === "explore" ? (
        <div className="explore-hud" role="status">
          <span ref={telemetryRef} className="explore-telemetry">
            HDG 000° · ALT 10.6m
          </span>
          <span className="explore-hint">
            Drag to orbit · Scroll to zoom · WASD to pan · Click a pin to land
          </span>
        </div>
      ) : null}

      {/* Tour Stops */}
      <main
        className="world-tour"
        hidden={mode === "map" || mode === "explore"}
      >
        {/* STOP 0: LANDING PANORAMA */}
        <section
          id="start"
          ref={(node) => {
            stopRefs.current.start = node;
          }}
          className="tour-stop tour-stop-start"
        >
          <div className="start-hero">
            <div className="start-headline">
              <p className="start-eyebrow">
                <span className="status-dot" aria-hidden="true" />
                St. John&apos;s, NL · Open to software, AI &amp; analytics roles
              </p>
              <h1>{site.name}</h1>
            </div>

            <div className="start-aside">
              <p className="hero-role">
                Software Development · AI Automation · Data Analytics
              </p>
              <p className="start-sub">
                Full-stack products, verified LLM pipelines, and operational
                analytics — explore the landmarks or open the index.
              </p>
            </div>
          </div>

          <div className="start-prompts">
            <a
              href="#sideout"
              className="chart-btn"
              onClick={(e) => {
                e.preventDefault();
                scrollToStop("sideout");
              }}
            >
              Scroll for the tour <ArrowDown size={15} aria-hidden="true" />
            </a>
            <button
              type="button"
              className="chart-btn"
              onClick={() => setIndexOpen(true)}
            >
              <List size={15} aria-hidden="true" />
              All work in a list
            </button>
          </div>
        </section>

        {/* STOP 1: SIDEOUT COURT COMPLEX */}
        {sideout ? (
          <section
            id="sideout"
            ref={(node) => {
              stopRefs.current.sideout = node;
            }}
            className="tour-stop"
            data-testid="showcase-sideout"
          >
            <article className="stop-card theme-sideout">
              <header className="card-head">
                <p className="card-kicker">01 · {sideout.kicker}</p>
                <span className="card-year">{sideout.year}</span>
              </header>

              <h2>{sideout.title}</h2>
              <p className="card-lead">
                a family-run court{" "}
                <span className="lead-arrow" aria-hidden="true">
                  →
                </span>{" "}
                a full venue OS
              </p>

              <hr className="card-rule" />

              <p className="card-summary">{sideout.summary}</p>

              <ul className="card-stack" aria-label="Sideout stack">
                {sideout.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>

              <p className="honesty-note">
                Demo and live runtime paths. Payment and messaging integrations
                include scaffolding; production usage is not implied.
              </p>

              <div className="card-actions">
                <button
                  type="button"
                  className="chart-btn chart-btn-teal"
                  onClick={() => openInspector("sideout")}
                >
                  Inspect surfaces
                </button>
                <Link
                  href="/projects/sideout"
                  prefetch={false}
                  className="chart-btn chart-btn-primary"
                >
                  Case study <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>

              <div className="card-sublinks">
                <a
                  href="https://pickleball-xi.vercel.app/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  Live product <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <a
                  href="https://github.com/arjunymun/Pickleball"
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  Source code <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <a
                  href="#draftlens"
                  className="card-next"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToStop("draftlens");
                  }}
                >
                  Next: DraftLens ↓
                </a>
              </div>
            </article>
          </section>
        ) : null}

        {/* STOP 2: DRAFTLENS VERIFICATION OBSERVATORY */}
        {draftlens ? (
          <section
            id="draftlens"
            ref={(node) => {
              stopRefs.current.draftlens = node;
            }}
            className="tour-stop"
            data-testid="showcase-draftlens"
          >
            <article className="stop-card theme-draftlens">
              <header className="card-head">
                <p className="card-kicker">02 · {draftlens.kicker}</p>
                <span className="card-year">{draftlens.year}</span>
              </header>

              <h2>{draftlens.title}</h2>
              <p className="card-lead">
                raw documents{" "}
                <span className="lead-arrow" aria-hidden="true">
                  →
                </span>{" "}
                verified reports &amp; 20-case evals
              </p>

              <hr className="card-rule" />

              <p className="card-summary">{draftlens.summary}</p>

              <ul className="card-stack" aria-label="DraftLens stack">
                {draftlens.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>

              <p className="honesty-note">
                Hosted link runs the seeded demo workspace; pipeline architecture
                reflects the upgraded FastAPI, OpenAI Responses API, pgvector,
                and 20-case eval stack. Citation checks report confidence
                signals, not guarantees.
              </p>

              <div className="card-actions">
                <button
                  type="button"
                  className="chart-btn chart-btn-indigo"
                  onClick={() => openInspector("draftlens")}
                >
                  Inspect pipeline
                </button>
                <Link
                  href="/projects/draftlens"
                  prefetch={false}
                  className="chart-btn chart-btn-primary"
                >
                  Case study <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>

              <div className="card-sublinks">
                <a
                  href="https://essay-feedback-app.vercel.app/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  Live demo <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <a
                  href="https://github.com/arjunymun/essay-feedback-app"
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  Source code <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <a
                  href="#about"
                  className="card-next"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToStop("about");
                  }}
                >
                  Next: St. John&apos;s ↓
                </a>
              </div>
            </article>
          </section>
        ) : null}

        {/* STOP 3: ST. JOHN'S HARBOUR STUDIO */}
        <section
          id="about"
          ref={(node) => {
            stopRefs.current.about = node;
          }}
          className="tour-stop"
        >
          <article className="stop-card theme-about">
            <header className="card-head">
              <p className="card-kicker">03 · St. John&apos;s, NL</p>
              <span className="card-year">MUN CS</span>
            </header>

            <h2>How I build</h2>
            <p className="card-summary">
              I&apos;m a computer science graduate from Memorial University of
              Newfoundland building full-stack software, AI automation
              pipelines, and data analytics systems.
            </p>

            <div className="capability-list" aria-label="Core engineering areas">
              {capabilities.map((group) => (
                <details key={group.title}>
                  <summary>
                    <h3>{group.title}</h3>
                    <Plus
                      className="capability-icon"
                      size={18}
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="capability-body">
                    <p>{group.summary}</p>
                    <ul>
                      {group.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </details>
              ))}
            </div>

            <div className="card-sublinks">
              <a
                className="text-link"
                href={site.resume.href}
                download={
                  site.resume.external ? undefined : site.resume.downloadName
                }
                target={site.resume.external ? "_blank" : undefined}
                rel={site.resume.external ? "noreferrer" : undefined}
              >
                Download resume <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a
                href="#contact"
                className="card-next"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToStop("contact");
                }}
              >
                Next: Dispatch ↓
              </a>
            </div>
          </article>
        </section>

        {/* STOP 4: CAPE SIGNAL DISPATCH (WRITING + CONTACT + FOOTER) */}
        <section
          id="contact"
          ref={(node) => {
            stopRefs.current.contact = node;
          }}
          className="tour-stop"
        >
          <article className="stop-card theme-contact">
            <header className="card-head">
              <p className="card-kicker">04 · Cape Signal Dispatch</p>
              <Link href="/blog" prefetch={false} className="text-link">
                All writing <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </header>

            <h2>Let&apos;s build something useful.</h2>
            <p className="card-summary">{site.availability}</p>

            <div className="dispatch-notes">
              <p className="card-kicker">Recent build notes</p>
              <ul>
                {posts.map((post) => (
                  <li key={post.slug}>
                    <Link href={`/blog/${post.slug}`} prefetch={false}>
                      <span>{post.meta.title}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="dispatch-email">
              <a href={`mailto:${site.email}`} className="contact-email">
                {site.email}
              </a>
              <CopyEmailButton email={site.email} />
            </div>

            <footer className="stop-footer">
              <div className="stop-footer-links">
                <a
                  href={site.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <a
                  href={site.github}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  GitHub <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <a
                  href={site.resume.href}
                  download={
                    site.resume.external ? undefined : site.resume.downloadName
                  }
                  target={site.resume.external ? "_blank" : undefined}
                  rel={site.resume.external ? "noreferrer" : undefined}
                  className="text-link"
                >
                  Resume <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
              <p className="stop-copyright">
                © {new Date().getFullYear()} {site.name} — St. John&apos;s, NL
              </p>
            </footer>
          </article>
        </section>
      </main>

      {/* Bottom Persistent Mode Dock */}
      <div className="world-dock" role="toolbar" aria-label="World view modes">
        <button
          type="button"
          className={`dock-item${mode === "map" ? " is-active" : ""}`}
          aria-pressed={mode === "map"}
          onClick={() => enterMode(mode === "map" ? "tour" : "map")}
        >
          <MapIcon size={15} aria-hidden="true" />
          <span>{mode === "map" ? "Close map" : "Map"}</span>
        </button>

        <button
          type="button"
          className={`dock-item${mode === "explore" ? " is-active" : ""}`}
          aria-pressed={mode === "explore"}
          onClick={() => enterMode(mode === "explore" ? "tour" : "explore")}
        >
          <Compass size={15} aria-hidden="true" />
          <span>{mode === "explore" ? "Back to tour" : "Explore 3D"}</span>
        </button>

        <button
          type="button"
          className={`dock-item${indexOpen ? " is-active" : ""}`}
          onClick={() => setIndexOpen(true)}
        >
          <List size={15} aria-hidden="true" />
          <span>Index</span>
        </button>
      </div>

      <ProductInspector
        key={inspectorProject ?? "closed"}
        project={inspectedSummary}
        screens={inspectedScreens}
        open={inspectorProject !== null}
        onClose={closeInspector}
      />

      <IndexSheet
        open={indexOpen}
        onClose={() => setIndexOpen(false)}
        onJumpToStop={scrollToStop}
        projects={projects}
        capabilities={capabilities}
        posts={posts}
      />
    </div>
  );
}
