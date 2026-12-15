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

export const dynamicParams = false;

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
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.meta.title,
    description: post.meta.excerpt ?? site.seo.description,
    datePublished: post.meta.date || undefined,
    url: `${site.url}/blog/${slug}`,
    author: {
      "@type": "Person",
      name: site.name,
      url: site.url,
    },
  };

  return (
    <main className="editorial-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <div className="container">
        <article className="editorial-article">
          <div>
            <Link href="/blog" className="text-link back-link">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to writing
            </Link>
          </div>

          <header className="editorial-article-header">
            <p className="editorial-kicker">Build notes</p>
            <h1>{post.meta.title}</h1>
            {post.meta.date ? (
              <time dateTime={post.meta.date} className="blog-date">
                {formatDate(post.meta.date)}
              </time>
            ) : null}
            {post.meta.excerpt ? (
              <p className="editorial-lead">{post.meta.excerpt}</p>
            ) : null}
          </header>

          <div
            className="editorial-prose"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </article>
      </div>
    </main>
  );
}
