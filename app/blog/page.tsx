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
    <main className="studio-editorial">
      <div className="studio-container">
        <header className="editorial-index-heading">
          <p className="studio-eyebrow">Notes from the work</p>
          <h1>
            Writing<span>.</span>
          </h1>
          <p>
            Decisions, tradeoffs, and things I am learning while building
            Sideout, DraftLens, and this portfolio.
          </p>
        </header>

        {posts.length === 0 ? (
          <section className="writing-notes">
            <p>
              No posts are live yet. The first one will document how DraftLens
              evolved from an AI experiment into a more credible student-facing
              product.
            </p>
          </section>
        ) : (
          <section className="writing-notes" aria-label="Articles">
            {posts.map((post) => (
              <BlogCard key={post.slug} slug={post.slug} meta={post.meta} />
            ))}
          </section>
        )}

        <Link href="/" className="studio-text-link editorial-back">
          <ArrowLeft size={16} />
          Back home
        </Link>
      </div>
    </main>
  );
}
