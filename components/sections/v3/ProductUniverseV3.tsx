import { capabilityGroups } from "@/lib/content";

export function ProductUniverseV3() {
  return (
    <section id="universe" className="studio-capabilities">
      <div className="studio-container">
        <div className="studio-section-heading">
          <div>
            <p className="studio-eyebrow">The approach</p>
            <h2>
              Good on the surface.
              <br />
              Solid underneath.
            </h2>
          </div>
          <p>
            I care about how a product feels, but also what happens after the
            click: the data model, the edge cases, and the people who use it
            every day.
          </p>
        </div>
        <div className="capability-columns">
          {capabilityGroups.map((group, index) => (
            <article key={group.title}>
              <p className="capability-number">0{index + 1}</p>
              <h3>{group.title}</h3>
              <p>{group.summary}</p>
              <ul>
                {group.items.slice(0, 4).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
