"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";

import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { site } from "@/lib/site";

export function Nav() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <header className="site-header">
      <nav className="container site-nav" aria-label="Main navigation">
        <Link href="/" prefetch={false} className="site-brand">
          arjunyadav<span className="brand-dot" aria-hidden="true">.</span>
        </Link>

        <ul className="site-links">
          {site.navigation.map((item) => (
            <li key={item.href}>
              {item.href.startsWith("/#") ? (
                <a href={item.href}>{item.label}</a>
              ) : (
                <Link href={item.href} prefetch={false}>
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ul>

        <div className="site-tools">
          <a
            className="chart-btn site-resume"
            href={site.resume.href}
            download={
              site.resume.external ? undefined : site.resume.downloadName
            }
            target={site.resume.external ? "_blank" : undefined}
            rel={site.resume.external ? "noreferrer" : undefined}
          >
            Resume <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <ThemeToggle />
          <details
            className="mobile-menu"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.currentTarget.open = false;
                event.currentTarget.querySelector("summary")?.focus();
              }
            }}
          >
            <summary className="icon-button" aria-label="Navigation menu">
              <Menu className="menu-open" size={18} aria-hidden="true" />
              <X className="menu-close" size={18} aria-hidden="true" />
            </summary>
            <div id="mobile-navigation" className="mobile-panel">
              {site.navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(event) => {
                    const parent = event.currentTarget.closest("details");
                    if (parent) parent.open = false;
                  }}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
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
                <span>Resume</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </details>
        </div>
      </nav>
    </header>
  );
}
