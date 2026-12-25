import Link from "next/link";

export default function NotFound() {
  return (
    <div className="missing">
      <h1>404</h1>
      <h2>Page not found</h2>
      <p>
        There isn&apos;t a page at this address. It may have been cancelled.
      </p>
      <p className="missing-links">
        <Link className="button" href="/">
          Go home
        </Link>
        <Link href="/projects">View projects</Link>
      </p>
    </div>
  );
}
