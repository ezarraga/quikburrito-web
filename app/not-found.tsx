import Link from "next/link";

export default function NotFound() {
  return (
    <section className="band black full-message">
      <h1>That page isn&apos;t here</h1>
      <p>The menu is, though.</p>
      <Link className="button light" href="/menu">
        See the menu
      </Link>
    </section>
  );
}
