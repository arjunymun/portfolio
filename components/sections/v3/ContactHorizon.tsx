import { ArrowUpRight, Download, Github } from "lucide-react";
import { site } from "@/lib/site";

export function ContactHorizon() {
  return (
    <section id="contact" className="studio-contact">
      <div className="studio-container contact-grid">
        <div>
          <p className="studio-eyebrow">
            <span className="availability-mark" /> Open to the next chapter
          </p>
          <h2>
            Let&apos;s build
            <br />
            something useful.
          </h2>
          <p>{site.availability}</p>
        </div>
        <div className="contact-links">
          <a href={`mailto:${site.email}`} className="contact-email">
            {site.email}
            <ArrowUpRight size={24} />
          </a>
          <div className="contact-secondary">
            <a
              href={site.resume.href}
              className="studio-text-link"
              download={
                site.resume.external ? undefined : site.resume.downloadName
              }
              target={site.resume.external ? "_blank" : undefined}
              rel={site.resume.external ? "noreferrer" : undefined}
            >
              <Download size={16} />
              Resume
            </a>
            <a
              href={site.github}
              className="studio-text-link"
              target="_blank"
              rel="noreferrer"
            >
              <Github size={16} />
              GitHub
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
