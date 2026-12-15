import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function BlogPostNotFound() {
  return (
    <main className="editorial-not-found">
      <div className="container editorial-not-found-inner">
        <p className="editorial-kicker">Post not found</p>
        <h1>That article is not available.</h1>
        <p>
          That note could not be found. Browse the writing index for build notes
          on Sideout, DraftLens, and portfolio engineering.
        </p>
        <div>
          <Link href="/blog" className="button">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to writing
          </Link>
        </div>
      </div>
    </main>
  );
}
