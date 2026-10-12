import Link from "next/link";
import { ArrowDown, ArrowUpRight, Download, Github } from "lucide-react";
import { StudioSurface } from "@/components/studio/StudioSurface";
import { MotionToggle } from "@/components/studio/MotionToggle";
import { site } from "@/lib/site";

export function HeroChapter() {
  return (
    <section id="hero" className="studio-hero">
      <link
        rel="preload"
        as="image"
        href="/studio/poster-compact.webp"
        media="(max-width: 767px)"
        fetchPriority="high"
      />
      <StudioSurface />
      <div className="hero-content studio-container">
        <div className="hero-topline">
          <p className="studio-eyebrow">
            <span className="availability-mark" /> Full-stack developer
          </p>
          <span className="hero-edition">
            Open to engineering opportunities
          </span>
        </div>
        <h1>{site.name}</h1>
        <div className="hero-description">
          <p className="hero-statement">
            Thoughtful products.
            <br />
            <span>Built from end to end.</span>
          </p>
          <p className="hero-intro">
            From the first interaction to the logic behind it. I build software
            around real people and real workflows.
          </p>
          <div className="hero-actions">
            <a href="#work" className="studio-button studio-button-light">
              Explore my work <ArrowDown size={16} />
            </a>
            <a
              href={site.resume.href}
              download={
                site.resume.external ? undefined : site.resume.downloadName
              }
              target={site.resume.external ? "_blank" : undefined}
              rel={site.resume.external ? "noreferrer" : undefined}
              className="studio-icon-link"
              aria-label="Download resume"
              title="Download resume"
            >
              <Download size={19} />
            </a>
            <a
              href={site.github}
              target="_blank"
              rel="noreferrer"
              className="studio-icon-link"
              aria-label="GitHub profile"
              title="GitHub profile"
            >
              <Github size={19} />
            </a>
            <MotionToggle />
          </div>
        </div>
        <div className="hero-bottomline">
          <p>
            Based in Newfoundland.
            <br />
            <span>Building beyond it.</span>
          </p>
          <div className="hero-project-links">
            <Link href="/projects/sideout" prefetch={false}>
              <span className="project-indicator sideout-indicator" /> Sideout{" "}
              <ArrowUpRight size={14} />
            </Link>
            <Link href="/projects/draftlens" prefetch={false}>
              <span className="project-indicator draftlens-indicator" />{" "}
              DraftLens <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
