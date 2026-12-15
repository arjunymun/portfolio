"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";

export function Footer() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <footer className="site-footer">
      <div className="container site-footer-inner">
        <p>
          © {new Date().getFullYear()} {site.name} — St. John&apos;s, NL
        </p>
        <ul aria-label="Footer links">
          {site.socialLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noreferrer" : undefined}
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <Link href="/blog" prefetch={false}>
              Writing
            </Link>
          </li>
          <li>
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
          </li>
        </ul>
      </div>
    </footer>
  );
}
