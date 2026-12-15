import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ProjectNotFound() {
  return (
    <main className="editorial-not-found">
      <div className="container editorial-not-found-inner">
        <p className="editorial-kicker">Project not found</p>
        <h1>That case study is not available.</h1>
        <p>
          The Sideout and DraftLens case studies are live. Browse selected work
          to inspect the shipped builds.
        </p>
        <div>
          <Link href="/#sideout" className="button">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to selected work
          </Link>
        </div>
      </div>
    </main>
  );
}
