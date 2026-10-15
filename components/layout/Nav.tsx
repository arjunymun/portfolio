"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Asterisk, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { site } from "@/lib/site";
import { MotionToggle } from "@/components/studio/MotionToggle";

export function Nav() {
  const home = usePathname() === "/";
  return (
    <header className="studio-header">
      <nav className="next-container" aria-label="Main navigation">
        <div className="studio-nav">
          <Link href="/#hero" prefetch={false} className="studio-brand">
            <span className="studio-brand-mark" aria-hidden>
              <Asterisk size={28} strokeWidth={2.4} />
            </span>
            <span>{site.name}</span>
          </Link>
          <ul className="studio-nav-links">
            {site.navigation.map((item) => (
              <li key={item.href}>
                <a href={item.href} aria-label={item.label}>
                  <span className="nav-label">
                    <span>{item.label}</span>
                    <span aria-hidden="true">{item.label}</span>
                  </span>
                </a>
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
            {home && <MotionToggle />}
            <details
              className="mobile-disclosure"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector("summary")?.focus();
                }
              }}
            >
              <summary
                className="navigation-toggle"
                aria-label="Navigation menu"
              >
                <Menu className="menu-open-icon" size={22} />
                <X className="menu-close-icon" size={22} />
              </summary>
              <div id="mobile-navigation" className="studio-mobile-links">
                {site.navigation.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(event) => {
                      const parent = event.currentTarget.closest("details");
                      if (parent) parent.open = false;
                    }}
                  >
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
                  Resume <ArrowUpRight size={16} />
                </a>
              </div>
            </details>
          </div>
        </div>
      </nav>
    </header>
  );
}
