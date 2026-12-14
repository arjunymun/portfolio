import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { getAllPosts, getPostBySlug, markdownToHtml } from "@/lib/blog";
import { site } from "@/lib/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

function formatDate(date: string) {
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T12:00:00Z` : date;
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return {};
  }

  return {
    title: post.meta.title,
    alternates: {
      canonical: `/blog/${slug}`,
    },
    description: post.meta.excerpt ?? site.seo.description,
    openGraph: {
      title: `${post.meta.title} | ${site.name}`,
      description: post.meta.excerpt ?? site.seo.description,
      images: ["/opengraph-image"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${post.meta.title} | ${site.name}`,
      description: post.meta.excerpt ?? site.seo.description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const html = await markdownToHtml(post.content);
  const blogPostingJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.meta.title,
    description: post.meta.excerpt ?? site.seo.description,
    ...(post.meta.date ? { datePublished: post.meta.date } : {}),
    author: {
      "@type": "Person",
      name: site.name,
      url: site.url,
    },
    url: `${site.url}/blog/${slug}`,
  };

  return (
    <main className="studio-editorial">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingJsonLd) }}
      />
      <article className="studio-container editorial-article">
        <Link href="/blog" className="studio-text-link">
          <ArrowLeft size={16} />
          Back to writing
        </Link>

        <header className="editorial-article-heading">
          <p className="studio-eyebrow">Build notes</p>
          <h1>{post.meta.title}</h1>
          {post.meta.date ? (
            <time dateTime={post.meta.date} className="writing-date">
              {formatDate(post.meta.date)}
            </time>
          ) : null}
          {post.meta.excerpt ? (
            <p className="editorial-excerpt">{post.meta.excerpt}</p>
          ) : null}
        </header>

        <div className="editorial-body">
          <div
            className="article-prose prose prose-stone max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </article>
    </main>
  );
}
