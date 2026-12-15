import type { MetadataRoute } from "next";

import { getAllPosts } from "@/lib/blog";
import { caseStudies } from "@/lib/content";
import { site } from "@/lib/site";

function parseDate(date?: string): Date {
  if (!date) return new Date("2026-05-01T12:00:00Z");
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T12:00:00Z` : date;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? new Date("2026-05-01T12:00:00Z") : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const latestPostDate = parseDate(posts[0]?.meta.date);

  const projectRoutes: MetadataRoute.Sitemap = caseStudies.map((project) => ({
    url: `${site.url}/projects/${project.slug}`,
    lastModified: latestPostDate,
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const blogRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${site.url}/blog/${post.slug}`,
    lastModified: parseDate(post.meta.date),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    {
      url: `${site.url}/`,
      lastModified: latestPostDate,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${site.url}/blog`,
      lastModified: latestPostDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...projectRoutes,
    ...blogRoutes,
  ];
}
