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

  return (
    <main className={`studio-editorial studio-case-study case-${project.slug}`}>
      <div className="studio-container case-content">
        <Link href="/#work" className="studio-text-link">
          <ArrowLeft className="h-4 w-4" />
          Back to work
        </Link>

        <section className="case-hero">
          <div className="case-introduction">
            <div>
              <p className="studio-eyebrow">{project.kicker}</p>
              <h1>{project.title}</h1>
              <p className="case-role">{project.role}</p>
              <p className="case-summary">{project.summary}</p>
              <div className="case-links">
                {liveLink ? (
                  <a
                    href={liveLink.href}
                    target="_blank"
                    rel="noreferrer"
                    className="studio-button"
                  >
                    {liveLink.label}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : null}
                {repoLink ? (
                  <a
                    href={repoLink.href}
                    target="_blank"
                    rel="noreferrer"
                    className="studio-text-link"
                  >
                    {repoLink.label}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : null}
                <a
                  href={site.resume.href}
                  target={site.resume.external ? "_blank" : undefined}
                  rel={site.resume.external ? "noreferrer" : undefined}
                  download={
                    site.resume.external ? undefined : site.resume.downloadName
                  }
                  className="studio-text-link"
                >
                  <Download className="h-4 w-4" />
                  Resume
                </a>
              </div>
            </div>

            <div className="case-brief">
              {project.executiveSummary.map((item) => (
                <article key={item.label} className="case-brief-item">
                  <p className="studio-eyebrow">{item.label}</p>
                  <h2>{item.value}</h2>
                  <p>{item.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="case-primary-media">
          <Image
            src={project.screenshots[0].src}
            alt={project.screenshots[0].alt}
            width={project.screenshots[0].width}
            height={project.screenshots[0].height}
            className="case-primary-image"
            sizes="(max-width: 767px) 92vw, 1320px"
            priority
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

        <section className="case-workflow">
          <div>
            <p className="studio-eyebrow">Product path</p>
            <h2>The story stays short; the scope stays visible.</h2>
            <p className="case-copy">{project.solutionSummary}</p>
          </div>

          <div className="case-workflow-steps">
            {project.workflow.slice(0, 4).map((step, index) => (
              <article key={step} className="case-workflow-step">
                <p className="studio-eyebrow">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p>{step}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="case-architecture">
          <div className="case-section-heading">
            <div>
              <p className="studio-eyebrow">Architecture</p>
              <h2>Built as product infrastructure.</h2>
            </div>
            <p className="case-copy">
              The implementation details are grouped around what a reviewer can
              judge: runtime, data, workflow, and credibility.
            </p>
          </div>
          <div className="case-architecture-grid">
            {project.architecture.slice(0, 4).map((item) => (
              <article key={item.title} className="case-architecture-item">
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="studio-eyebrow">Product surfaces</h2>
          <div className="case-surfaces">
            {project.screenshots.slice(1, 5).map((shot) => (
              <figure key={shot.src} className="case-surface">
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  className="case-surface-image"
                  sizes="(max-width: 767px) 92vw, 660px"
                />
                <figcaption>{shot.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="case-closing">
          <div className="case-section-heading">
            <div>
              <p className="studio-eyebrow">Next step</p>
              <h2>{project.closingHeading}</h2>
              <p className="case-copy">{project.closingCopy}</p>
            </div>
            <div className="case-links">
              <a href={`mailto:${site.email}`} className="studio-button">
                <Mail className="h-4 w-4" />
                Contact
              </a>
              <Link href="/#work" className="studio-text-link">
                More work
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
