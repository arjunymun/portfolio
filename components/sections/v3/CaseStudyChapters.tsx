import { ProjectShowcase } from "@/components/studio/ProjectShowcase";
import { homepageFlagships } from "@/lib/content";
import { studioViews } from "@/lib/studio";

export function CaseStudyChapters() {
  return (
    <section id="work" className="studio-work">
      <div className="work-heading studio-container">
        <p className="studio-eyebrow">Selected work / 2026</p>
        <h2>
          Two products.
          <br />
          <span>Different problems. Same care.</span>
        </h2>
        <p>
          Real workflows, from the first interaction
          <br className="desktop-break" /> to the systems that make them
          possible.
        </p>
      </div>
      {homepageFlagships.map((project, index) => (
        <ProjectShowcase
          key={project.slug}
          project={project}
          views={studioViews[project.slug]}
          index={index}
        />
      ))}
    </section>
  );
}
