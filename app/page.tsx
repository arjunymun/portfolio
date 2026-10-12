import { CaseStudyChapters } from "@/components/sections/v3/CaseStudyChapters";
import { ContactHorizon } from "@/components/sections/v3/ContactHorizon";
import { HeroChapter } from "@/components/sections/v3/HeroChapter";
import { ProductUniverseV3 } from "@/components/sections/v3/ProductUniverseV3";
import { ProofGrid } from "@/components/sections/v3/ProofGrid";

export default function Home() {
  return (
    <main className="studio-home relative z-10">
      <HeroChapter />
      <CaseStudyChapters />
      <ProductUniverseV3 />
      <ProofGrid />
      <ContactHorizon />
    </main>
  );
}
