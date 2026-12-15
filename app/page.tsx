import { getAllPosts } from "@/lib/blog";
import { capabilityGroups, homepageFlagships } from "@/lib/content";
import { PortfolioWorld } from "@/components/world/PortfolioWorld";

export default function HomePage() {
  const posts = getAllPosts().slice(0, 3);
  const sideout = homepageFlagships.find((item) => item.slug === "sideout");
  const draftlens = homepageFlagships.find((item) => item.slug === "draftlens");

  return (
    <PortfolioWorld
      sideout={sideout ?? null}
      draftlens={draftlens ?? null}
      projects={homepageFlagships}
      capabilities={capabilityGroups}
      posts={posts}
    />
  );
}
