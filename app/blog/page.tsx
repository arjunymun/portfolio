import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";

import { BlogCard } from "@/components/blog/BlogCard";
import { getAllPosts } from "@/lib/blog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Writing",
  alternates: {
    canonical: "/blog",
  },
  description:
    "Notes on Sideout, DraftLens, portfolio design, product thinking, and frontend craft.",
  openGraph: {
    title: `Writing | ${site.name}`,
    description:
      "Notes on Sideout, DraftLens, portfolio design, product thinking, and frontend craft.",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: `Writing | ${site.name}`,
    description:
      "Notes on Sideout, DraftLens, portfolio design, product thinking, and frontend craft.",
    images: ["/opengraph-image"],
  },
};

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <main className="editorial-page">
      <div className="container editorial-container">
        <header className="editorial-header">
          <p className="editorial-kicker">Notes from the build</p>
          <h1>Writing</h1>
          <p className="editorial-lead">
            Decisions, tradeoffs, and engineering notes from building Sideout,
            DraftLens, and this portfolio.
          </p>
        </header>

        {posts.length === 0 ? (
          <section className="blog-list">
            <p className="editorial-lead">No posts are published yet.</p>
          </section>
        ) : (
          <section className="blog-list" aria-label="Articles">
            {posts.map((post) => (
              <BlogCard key={post.slug} slug={post.slug} meta={post.meta} />
            ))}
          </section>
        )}

        <div>
          <Link href="/" className="text-link back-link">
            <ArrowLeft size={16} aria-hidden="true" />
            Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
