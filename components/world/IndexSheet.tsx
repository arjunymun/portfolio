"use client";

import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef } from "react";

import type { BlogPost } from "@/lib/blog";
import type { CapabilityGroup, ProjectSummary } from "@/lib/content";
import { site } from "@/lib/site";
import { CopyEmailButton } from "./CopyEmailButton";
import type { StopId } from "./world-data";

export function IndexSheet({
  open,
  onClose,
  onJumpToStop,
  projects,
  capabilities,
  posts,
}: {
  open: boolean;
  onClose: () => void;
  onJumpToStop: (stop: StopId) => void;
  projects: ProjectSummary[];
  capabilities: CapabilityGroup[];
  posts: BlogPost[];
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const overflowSnapshot = useRef("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      overflowSnapshot.current = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
      document.body.style.overflow = overflowSnapshot.current;
    }
    return () => {
      if (dialog.open) document.body.style.overflow = overflowSnapshot.current;
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="index-dialog"
      aria-label="Portfolio directory"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="index-sheet" data-testid="index-sheet">
        <div className="index-head">
          <div>
            <p className="card-kicker">Directory</p>
            <h2>{site.name}</h2>
            <p className="index-sub">{site.role}</p>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Close directory"
            onClick={onClose}
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        <div className="index-columns">
          <section className="index-group">
            <h3>Flagship Work</h3>
            <ul className="index-list">
              {projects.map((p, idx) => (
                <li key={p.slug}>
                  <Link
                    href={`/projects/${p.slug}`}
                    prefetch={false}
                    className="index-row"
                    onClick={onClose}
                  >
                    <span className="index-num">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <strong>{p.title}</strong>
                      <small>{p.kicker}</small>
                    </span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    className="index-fly"
                    onClick={() => {
                      onClose();
                      onJumpToStop(p.slug as StopId);
                    }}
                  >
                    Fly to landmark
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="index-group">
            <h3>Engineering Tracks</h3>
            <ul className="index-tracks">
              {capabilities.map((cap) => (
                <li key={cap.title}>
                  <strong>{cap.title}</strong>
                  <p>{cap.items.slice(0, 4).join(" · ")}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="index-group">
            <h3>Writing</h3>
            <ul className="index-list">
              {posts.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    prefetch={false}
                    className="index-row"
                    onClick={onClose}
                  >
                    <span className="index-num">
                      {post.meta.date.slice(0, 7)}
                    </span>
                    <span>
                      <strong>{post.meta.title}</strong>
                    </span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="index-foot">
          <div className="index-contact">
            <a href={`mailto:${site.email}`} className="text-link">
              {site.email}
            </a>
            <CopyEmailButton email={site.email} />
          </div>
          <div className="index-links">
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
              className="chart-btn chart-btn-primary"
            >
              Resume <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}
