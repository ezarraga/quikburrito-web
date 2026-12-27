import Image from "next/image";
import Link from "next/link";
import { FoodArt } from "@/components/food-art";
import { HeroBurrito } from "@/components/hero-burrito";
import { LocationDetails } from "@/components/location-details";
import { OrderButton } from "@/components/order-button";
import { site } from "@/content/site";
import { getMenu } from "@/lib/menu";

/** Rebuild at most every 5 minutes, so the page picks up Clover changes and newly added keys. */
export const revalidate = 300;

export default async function HomePage() {
  const menu = await getMenu();

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>{site.tagline}</h1>
          <p>{site.intro}</p>
          <div className="actions">
            <OrderButton />
            <Link className="button quiet" href="/menu">
              See the menu
            </Link>
          </div>
        </div>
        <HeroBurrito className="hero-art" />
      </section>

      <section className="band black">
        <h2>What are you having?</h2>
        <ul className="category-tiles">
          {menu.map((category) => (
            <li key={category.id}>
              <Link href={`/menu#${category.id}`}>
                <FoodArt category={category.name} />
                <span>{category.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="band split story">
        <Image src="/logo.png" alt="Quik Burrito logo: a foil-wrapped burrito, PHX AZ" width={447} height={447} />
        <div>
          <h2>The story behind the wrap</h2>
          <p>{site.story?.[0] ?? `The ${site.name} story is on its way.`}</p>
          <Link className="button" href="/about">
            About us
          </Link>
        </div>
      </section>

      <section className="band split yellow">
        <h2>Come and get it</h2>
        <LocationDetails location={site.locations[0]} />
      </section>
    </>
  );
}
