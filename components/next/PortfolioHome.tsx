import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Github,
  Linkedin,
  MoveUpRight,
  Plus,
} from "lucide-react";
import { HeroField } from "./HeroField";
import { SpatialChapter } from "./SpatialChapter";
import { ExhibitionMotion } from "./ExhibitionMotion";
import { ProjectShowcase } from "../studio/ProjectShowcase";
import { capabilityGroups, homepageFlagships } from "@/lib/content";
import { studioViews } from "@/lib/studio";
import { site } from "@/lib/site";
import { getAllPosts } from "@/lib/blog";

export function PortfolioHome() {
  const posts = getAllPosts().slice(0, 3);
  return (
    <main className="portfolio-next">
      <ExhibitionMotion />
      <section id="hero" className="kinetic-hero">
        <HeroField />
        <div className="hero-identity next-container">
          <h1>
            <span>Arjun</span>{" "}
            <span>
              Yadav
              <span className="name-period" aria-hidden="true" />
            </span>
          </h1>
          <p className="hero-availability">
            <span aria-hidden="true" /> Available for engineering roles
          </p>
        </div>
        <div className="hero-introduction next-container">
          <div className="hero-copy">
            <p className="hero-role">
              Software development.
              <br />
              AI automation &amp; analytics.
            </p>
            <p>
              Full-stack web apps, verified LLM pipelines, and data-driven
              operator systems built from architecture to UI.
            </p>
            <a className="next-action" href="#work">
              Explore my work <ArrowDown size={18} />
            </a>
          </div>
          <div className="hero-aside">
            <div className="hero-project-index">
              <Link prefetch={false} href="/projects/sideout">
                Sideout <ArrowUpRight size={15} />
              </Link>
              <Link prefetch={false} href="/projects/draftlens">
                DraftLens <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section id="work" className="next-work">
        <div className="work-introduction next-container">
          <h2>
            Less concept.
            <br />
            More product.
          </h2>
          <p>
            Sideout leads the studio.
            <br />
            DraftLens follows as an AI verification pipeline.
          </p>
          <ArrowDown size={28} aria-hidden="true" />
        </div>
        {homepageFlagships.map((project, index) => (
          <ProjectShowcase
            key={project.slug}
            project={project}
            views={studioViews[project.slug]}
            index={index}
          />
        ))}
      </section>
      <section id="universe" className="next-about next-container">
        <div className="about-introduction">
          <h2>
            Good software
            <br />
            is a team sport.
          </h2>
          <div>
            <p>
              I&apos;m a computer science graduate from Memorial University of
              Newfoundland, building across software development, AI automation,
              and data analytics from St. John&apos;s.
            </p>
            <p>
              I care about both the interface you see and the engineering
              underneath: relational schemas, structured LLM verification,
              retention analytics, and the people on the other side of the
              screen.
            </p>
            <a
              className="next-text-link"
              href={site.resume.href}
              target={site.resume.external ? "_blank" : undefined}
              rel={site.resume.external ? "noreferrer" : undefined}
              download={
                site.resume.external ? undefined : site.resume.downloadName
              }
            >
              Get my resume <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
        <SpatialChapter kind="architecture" />
        <div className="capability-rows">
          {capabilityGroups.map((group) => (
            <details key={group.title}>
              <summary>
                <h3>{group.title}</h3>
                <Plus
                  className="capability-open"
                  size={24}
                  aria-hidden="true"
                />
              </summary>
              <div className="capability-content">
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
      </section>
      <section id="proof" className="next-proof">
        <SpatialChapter kind="proof" />
        <div className="next-container proof-composition">
          <h2>
            Not just
            <br />
            the happy path.
          </h2>
          <div>
            <p>Real products come with tradeoffs. Mine are documented.</p>
            <Link prefetch={false} href="/projects/sideout">
              <span>Sideout</span> Bookings, credits & operator workflows{" "}
              <ArrowUpRight size={22} />
            </Link>
            <Link prefetch={false} href="/projects/draftlens">
              <span>DraftLens</span> AI document analysis, citation verification
              &amp; 20-case evals <ArrowUpRight size={22} />
            </Link>
          </div>
        </div>
      </section>
      <section
        className="next-writing next-container"
        aria-labelledby="writing-heading"
      >
        <SpatialChapter kind="writing" />
        <div className="writing-heading">
          <h2 id="writing-heading">
            Notes from
            <br />
            the build.
          </h2>
          <Link prefetch={false} className="next-text-link" href="/blog">
            All writing <ArrowUpRight size={18} />
          </Link>
        </div>
        {posts.map((post) => (
          <Link
            prefetch={false}
            className="next-note"
            href={`/blog/${post.slug}`}
            key={post.slug}
          >
            <time dateTime={post.meta.date}>
              {new Date(`${post.meta.date}T12:00:00Z`).toLocaleDateString(
                "en-CA",
                { year: "numeric", month: "short" },
              )}
            </time>
            <h3>{post.meta.title}</h3>
            <MoveUpRight size={25} aria-hidden="true" />
          </Link>
        ))}
      </section>
      <section id="contact" className="next-contact">
        <div className="next-container">
          <div className="contact-heading">
            <h2>
              Let&apos;s make
              <br />
              it work.
            </h2>
            <a
              href={`mailto:${site.email}`}
              className="contact-round"
              aria-label="Email Arjun Yadav"
            >
              <MoveUpRight size={58} strokeWidth={1.25} />
            </a>
          </div>
          <SpatialChapter kind="contact" />
          <div className="contact-bottom">
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <p>{site.availability}</p>
            <div className="contact-social-links flex flex-wrap items-center gap-6">
              <a
                href={site.github}
                target="_blank"
                rel="noreferrer"
                className="next-text-link"
              >
                <Github size={18} /> GitHub <ArrowUpRight size={16} />
              </a>
              <a
                href={site.linkedin}
                target="_blank"
                rel="noreferrer"
                className="next-text-link"
              >
                <Linkedin size={18} /> LinkedIn <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
