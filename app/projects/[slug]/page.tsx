import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Download,
  Mail,
} from "lucide-react";

import { caseStudies, getCaseStudyBySlug } from "@/lib/content";
import { site } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getCaseStudyBySlug(slug);

  if (!project) {
    return {};
  }

  return {
    title: `${project.title} Case Study`,
    alternates: {
      canonical: `/projects/${slug}`,
    },
    description: project.summary,
    openGraph: {
      title: `${project.title} Case Study`,
      description: project.summary,
      images: [`/projects/${slug}/opengraph-image`],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} Case Study`,
      description: project.summary,
      images: [`/projects/${slug}/opengraph-image`],
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getCaseStudyBySlug(slug);

  if (!project) {
    notFound();
  }

  const repoLink =
    project.links.find((link) => link.external && /repo/i.test(link.label)) ??
    project.links.find((link) => link.external);
  const liveLink = project.links.find(
    (link) => link.external && !/repo/i.test(link.label),
  );

  const projectJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
    description: project.summary,
    applicationCategory:
      slug === "sideout" ? "BusinessApplication" : "DeveloperApplication",
    operatingSystem: "Web",
    url: liveLink?.href ?? `${site.url}/projects/${project.slug}`,
    author: {
      "@type": "Person",
      name: site.name,
      url: site.url,
      sameAs: [site.linkedin, site.github],
    },
  };

  return (
    <main className="editorial-page case-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd) }}
      />
      <div className="container editorial-container">
        <div>
          <Link href="/#work" className="text-link back-link">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to work
          </Link>
        </div>

        <section className="case-hero">
          <div className="case-hero-main">
            <p className="editorial-kicker">{project.kicker}</p>
            <div className="editorial-header">
              <h1>{project.title}</h1>
            </div>
            <p className="case-role">{project.role}</p>
            <p className="case-summary">{project.summary}</p>
            <div className="case-actions">
              {liveLink ? (
                <a
                  href={liveLink.href}
                  target="_blank"
                  rel="noreferrer"
                  className="button"
                >
                  {liveLink.label}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ) : null}
              {repoLink ? (
                <a
                  href={repoLink.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  {repoLink.label}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ) : null}
              <a
                href={site.resume.href}
                target={site.resume.external ? "_blank" : undefined}
                rel={site.resume.external ? "noreferrer" : undefined}
                download={
                  site.resume.external ? undefined : site.resume.downloadName
                }
                className="text-link"
              >
                <Download size={15} aria-hidden="true" />
                Resume
              </a>
            </div>
          </div>

          <div className="case-brief">
            {project.executiveSummary.map((item) => (
              <article key={item.label} className="case-brief-item">
                <p className="case-brief-label">{item.label}</p>
                <h2>{item.value}</h2>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="case-primary-media">
          <Image
            src={project.screenshots[0].src}
            alt={project.screenshots[0].alt}
            width={project.screenshots[0].width}
            height={project.screenshots[0].height}
            className="case-primary-image"
            sizes="(max-width: 767px) 92vw, 1140px"
            loading="eager"
            fetchPriority="high"
          />
        </section>

        <section className="case-context">
          {[
            ["Problem", project.problem],
            ["Audience", project.audience],
            ["Challenge", project.challenge],
          ].map(([label, copy]) => (
            <article key={label} className="case-context-item">
              <h2>{label}</h2>
              <p>{copy}</p>
            </article>
          ))}
        </section>

        <section className="case-section">
          <div className="case-section-heading">
            <div>
              <p className="editorial-kicker">Product path</p>
              <h2>The story stays short; the scope stays visible.</h2>
            </div>
            <p className="case-section-copy">{project.solutionSummary}</p>
          </div>

          <div className="case-workflow-steps">
            {project.workflow.map((step, index) => (
              <article key={step} className="case-step-card">
                <p className="case-step-num">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p>{step}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="case-section">
          <div className="case-section-heading">
            <div>
              <p className="editorial-kicker">Architecture</p>
              <h2>Built as product infrastructure.</h2>
            </div>
            <p className="case-section-copy">
              The implementation details are grouped around what a reviewer can
              judge: runtime, data, workflow, and credibility.
            </p>
          </div>
          <div className="case-card-grid">
            {project.architecture.map((item) => (
              <article key={item.title} className="case-grid-card">
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="case-section case-outcomes">
          <div className="case-section-heading">
            <div>
              <p className="editorial-kicker">Outcomes &amp; boundaries</p>
              <h2>What the system establishes.</h2>
            </div>
            <p className="case-section-copy">
              Concrete capabilities and operational boundaries verified in the
              build.
            </p>
          </div>
          <div className="case-card-grid">
            {project.outcomes.map((outcome) => (
              <article
                key={outcome.label}
                className="case-grid-card case-outcome-item"
              >
                <p className="case-brief-label">{outcome.label}</p>
                <h3>{outcome.value}</h3>
                <p>{outcome.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="case-section">
          <p className="editorial-kicker">Product surfaces</p>
          <div className="case-surfaces">
            {project.screenshots.slice(1, 5).map((shot) => {
              const cleanSrc = shot.src
                .replace(
                  "/projects/draftlens-dashboard.png",
                  "/studio/draftlens-dashboard.webp",
                )
                .replace(
                  "/projects/draftlens-report.png",
                  "/studio/draftlens-report.webp",
                );
              const isStudioWebp = cleanSrc.startsWith("/studio/");
              return (
                <figure key={shot.src} className="case-surface">
                  <Image
                    src={cleanSrc}
                    alt={shot.alt}
                    width={isStudioWebp ? 1280 : shot.width}
                    height={isStudioWebp ? 889 : shot.height}
                    className="case-surface-image"
                    sizes="(max-width: 767px) 92vw, 560px"
                  />
                  <figcaption>{shot.caption}</figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        <section className="case-notes">
          <div className="case-notes-group">
            <p className="editorial-kicker">Scope &amp; honesty notes</p>
            <h2>What is live, scaffolded, or demo-backed.</h2>
            {project.availabilityNote ? (
              <p className="case-availability-note">
                {project.availabilityNote}
              </p>
            ) : null}
          </div>
          <div className="case-notes-group">
            <p className="editorial-kicker">Implementation notes</p>
            <h2>Verified boundaries</h2>
            <ul className="case-notes-list">
              {project.buildNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="case-closing">
          <div>
            <p className="editorial-kicker">Next step</p>
            <h2>{project.closingHeading}</h2>
            <p>{project.closingCopy}</p>
          </div>
          <div className="case-actions">
            <a href={`mailto:${site.email}`} className="button">
              <Mail size={15} aria-hidden="true" />
              Contact
            </a>
            <a
              href={site.linkedin}
              target="_blank"
              rel="noreferrer"
              className="text-link"
            >
              LinkedIn
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <Link href="/#work" className="text-link">
              More work
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
