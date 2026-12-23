import Link from "next/link";
import { Person } from "@/components";

export default function NotFound() {
  return (
    <div className="stuck">
      <div className="stuck-car" aria-hidden="true">
        <Person look={1} />
        <Person look={3} />
      </div>
      <div className="stuck-text">
        <h1>404</h1>
        <h2>Page not found</h2>
        <p>
          You&apos;ve got the lift stuck between floors. There&apos;s nothing at
          this address, so pick somewhere else to get out.
        </p>
        <div className="roof-actions">
          <Link className="btn btn-ink" href="/">
            Go home
          </Link>
          <Link className="btn btn-line" href="/projects">
            View projects
          </Link>
        </div>
      </div>
    </div>
  );
}
