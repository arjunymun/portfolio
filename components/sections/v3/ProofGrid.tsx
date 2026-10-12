import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const proof = [
  {
    label: "Sideout / domain",
    title: "One venue. Multiple perspectives.",
    detail:
      "Marketing, customer, and operator surfaces share a model for bookings, credits, memberships, and approvals.",
  },
  {
    label: "DraftLens / pipeline",
    title: "Feedback with a confidence boundary.",
    detail:
      "Document parsing, structured reports, and citation signals. A seeded demo and fallback keep the product reviewable.",
  },
  {
    label: "Across the work / ownership",
    title: "Interface to implementation.",
    detail:
      "Product scoping, typed frontend systems, backend integrations, and case studies that explain the tradeoffs.",
  },
];

export function ProofGrid() {
  return (
    <section id="proof" className="studio-proof">
      <div className="studio-container">
        <div className="studio-section-heading">
          <div>
            <p className="studio-eyebrow">Engineering evidence</p>
            <h2>
              The details
              <br />
              behind the work.
            </h2>
          </div>
          <p>
            Two independent products, built around different problems. The case
            studies cover the architecture, decisions, and current limitations.
          </p>
        </div>
        <div className="proof-lines">
          {proof.map((item) => (
            <article className="proof-line" key={item.label}>
              <span>{item.label}</span>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
        <Link href="/blog" className="studio-writing-link">
          <span>Build notes &amp; things I am learning</span>
          <ArrowUpRight size={22} />
        </Link>
      </div>
    </section>
  );
}
