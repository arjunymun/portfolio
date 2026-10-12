import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="studio-footer">
      <div className="studio-container studio-footer-inner">
        <p>
          (c) {new Date().getFullYear()} {site.name}
        </p>
        <div className="studio-footer-links">
          {site.socialLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noreferrer" : undefined}
            >
              {link.label}
              <ArrowUpRight size={12} />
            </a>
          ))}
          <Link href="/blog">
            Writing <ArrowUpRight size={12} />
          </Link>
          <a
            href={site.resume.href}
            download={
              site.resume.external ? undefined : site.resume.downloadName
            }
            target={site.resume.external ? "_blank" : undefined}
            rel={site.resume.external ? "noreferrer" : undefined}
          >
            Resume <ArrowUpRight size={12} />
          </a>
        </div>
      </div>
    </footer>
  );
}
