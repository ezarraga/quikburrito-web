import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <>
      <section className="page-title band">
        <h1>Our story</h1>
      </section>
      <section className="band about">
        <Image src="/logo.png" alt="Quik Burrito logo: a foil-wrapped burrito, PHX AZ" width={447} height={447} />
        <div className="about-copy">
          {(site.story ?? [`The ${site.name} story is on its way.`]).map(
            (paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ),
          )}
          <Link className="button" href="/menu">
            See the menu
          </Link>
        </div>
      </section>
    </>
  );
}
