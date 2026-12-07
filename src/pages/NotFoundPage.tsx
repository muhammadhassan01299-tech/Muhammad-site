import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <p className="eyebrow">404 / ROUTE NOT FOUND</p>
      <h1 id="not-found-title">This path is still unexplored.</h1>
      <Link className="text-link" to="/">Return to the foundation</Link>
    </section>
  );
}

