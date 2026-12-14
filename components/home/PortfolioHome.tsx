import Link from "next/link";
import { ArrowDown, ArrowUpRight, Plus } from "lucide-react";

import { getAllPosts } from "@/lib/blog";
import { capabilityGroups, homepageFlagships } from "@/lib/content";
import { site } from "@/lib/site";
import { productScreens, screensFor } from "@/lib/studio";
import { CopyEmailButton } from "./CopyEmailButton";
import { ProductDeck } from "./ProductDeck";
import { ProjectShowcase } from "./ProjectShowcase";

export function PortfolioHome() {
  const posts = getAllPosts().slice(0, 3);
  const sideout = homepageFlagships.find((item) => item.slug === "sideout");
  const draftlens = homepageFlagships.find((item) => item.slug === "draftlens");

  return (
    <main className="home-main">
      <section id="hero" className="hero-section">
        <div className="container">
          <div className="hero-intro">
            <p className="hero-status">
              <span className="status-dot" aria-hidden="true" />
              Available for software, AI &amp; analytics roles · St. John&apos;s,
              NL
            </p>
            <h1>{site.name}</h1>
            <p className="hero-role">
              Software development, AI automation, and data analytics —
              full-stack products and verified pipelines built from architecture
              to UI.
            </p>
            <div className="hero-actions">
              <a className="button" href="#work">
                Explore work <ArrowDown size={16} aria-hidden="true" />
              </a>
              <a className="button button-quiet" href="#contact">
                Get in touch
              </a>
              <div className="hero-social">
                <a
                  href={site.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <a
                  href={site.github}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  GitHub <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <ProductDeck screens={productScreens} />
        </div>
      </section>

      <section id="work" className="work-section">
        <div className="container">
          <header className="section-header">
            <h2>Selected work</h2>
            <p>
              Sideout leads the studio as a multi-surface venue system;
              DraftLens follows as an AI verification pipeline.
            </p>
          </header>

          <div className="work-stack">
            {sideout ? (
              <ProjectShowcase
                project={sideout}
                screens={screensFor("sideout")}
                variant="primary"
              />
            ) : null}
            {draftlens ? (
              <ProjectShowcase
                project={draftlens}
                screens={screensFor("draftlens")}
                variant="secondary"
              />
            ) : null}
          </div>
        </div>
      </section>

      <section id="about" className="about-section">
        <div className="container about-grid">
          <div className="about-copy">
            <h2>How I build</h2>
            <p>
              I&apos;m a computer science graduate from Memorial University of
              Newfoundland, building full-stack software, AI automation
              pipelines, and data analytics tools from St. John&apos;s.
            </p>
            <p>
              I care equally about the interface a person interacts with and
              the engineering behind it: relational schemas, structured LLM
              verification, retention analytics, and honest edge-case handling.
            </p>
            <a
              className="text-link"
              href={site.resume.href}
              download={
                site.resume.external ? undefined : site.resume.downloadName
              }
              target={site.resume.external ? "_blank" : undefined}
              rel={site.resume.external ? "noreferrer" : undefined}
            >
              Download resume <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>

          <div className="capability-list" aria-label="Core engineering areas">
            {capabilityGroups.map((group) => (
              <details key={group.title}>
                <summary>
                  <h3>{group.title}</h3>
                  <Plus
                    className="capability-icon"
                    size={20}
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
        </div>
      </section>

      <section className="writing-section" aria-labelledby="writing-heading">
        <div className="container">
          <header className="section-header section-header-row">
            <h2 id="writing-heading">Writing</h2>
            <Link href="/blog" prefetch={false} className="text-link">
              All writing <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </header>

          <ul className="writing-list">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  prefetch={false}
                  className="writing-row"
                >
                  <time dateTime={post.meta.date}>
                    {new Date(`${post.meta.date}T12:00:00Z`).toLocaleDateString(
                      "en-CA",
                      {
                        year: "numeric",
                        month: "short",
                        timeZone: "UTC",
                      },
                    )}
                  </time>
                  <span className="writing-row-title">{post.meta.title}</span>
                  <ArrowUpRight
                    className="writing-row-icon"
                    size={18}
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="contact" className="contact-section">
        <div className="container">
          <div className="contact-card">
            <div className="contact-intro">
              <h2>Let&apos;s build something useful.</h2>
              <p>{site.availability}</p>
            </div>

            <div className="contact-actions">
              <div className="contact-email-row">
                <a href={`mailto:${site.email}`} className="contact-email">
                  {site.email}
                </a>
                <CopyEmailButton email={site.email} />
              </div>

              <div className="contact-links">
                <a
                  href={site.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <a
                  href={site.github}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  GitHub <ArrowUpRight size={15} aria-hidden="true" />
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
                  Resume <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
