import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { site } from "@/lib/site";

export function Nav() {
  return (
    <header className="studio-header">
      <nav className="studio-container" aria-label="Main navigation">
        <div className="studio-nav">
          <Link href="/" prefetch={false} className="studio-brand">
            <span className="studio-brand-mark" aria-hidden>
              AY
            </span>
            <span>{site.name}</span>
          </Link>
          <ul className="studio-nav-links">
            {site.navigation.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
          <div className="studio-nav-tools">
            <a
              className="studio-resume"
              href={site.resume.href}
              download={
                site.resume.external ? undefined : site.resume.downloadName
              }
              target={site.resume.external ? "_blank" : undefined}
              rel={site.resume.external ? "noreferrer" : undefined}
            >
              Resume <ArrowUpRight size={14} />
            </a>
            <ThemeToggle />
          </div>
        </div>
        <div className="studio-mobile-links">
          {site.navigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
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
            Resume
          </a>
        </div>
      </nav>
    </header>
  );
}
