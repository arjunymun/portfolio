import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { BlogPostMeta } from "@/lib/blog";

interface BlogCardProps {
  slug: string;
  meta: BlogPostMeta;
}

function formatDate(date: string) {
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? `${date}T12:00:00Z`
    : date;
  return new Date(normalized).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function BlogCard({ slug, meta }: BlogCardProps) {
  return (
    <article className="blog-card">
      {meta.date ? (
        <time dateTime={meta.date} className="blog-date">
          {formatDate(meta.date)}
        </time>
      ) : null}
      <div>
        <h2>
          <Link href={`/blog/${slug}`}>
            <span>{meta.title}</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </h2>
        {meta.excerpt ? <p>{meta.excerpt}</p> : null}
      </div>
    </article>
  );
}
