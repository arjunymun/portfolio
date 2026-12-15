import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="editorial-not-found">
      <div className="container editorial-not-found-inner">
        <p className="editorial-kicker">404</p>
        <h1>Page not found.</h1>
        <p>
          The page you requested does not exist. Explore selected work or build
          notes from the homepage.
        </p>
        <div>
          <Link href="/" className="button">
            <ArrowLeft size={15} aria-hidden="true" />
            Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
