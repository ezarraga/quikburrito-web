import Link from "next/link";
import { CutoutSlot } from "@/components/cutout-slot";
import { LocationDetails } from "@/components/location-details";
import { OrderButton } from "@/components/order-button";
import { PhotoSlot } from "@/components/photo-slot";
import { orderUrl, site } from "@/content/site";
import { getMenu } from "@/lib/menu";
import { dollars } from "@/lib/money";
import "./home.css";

/** Rebuild at most every 5 minutes, so the page picks up Clover changes and newly added keys. */
export const revalidate = 300;

function OrderLink({ name }: { name: string }) {
  return (
    <Link className="order-link" href={orderUrl} aria-label={`Order ${name}`}>
      Order <span aria-hidden="true">&rarr;</span>
    </Link>
  );
}

export default async function HomePage() {
  const menu = await getMenu();
  const items = menu.flatMap((category) => category.items);
  const popular = site.popularItems.flatMap((name) => items.find((item) => item.name === name) ?? []);

  return (
    <div className="home">
      <section className="home-hero">
        <PhotoSlot label="burrito cut open, close up" />
        <div className="home-hero-panel">
          <h1>{site.tagline}</h1>
          <p>{site.intro}</p>
          <div className="actions">
            <OrderButton />
            <Link className="button quiet" href="/menu">
              See the menu
            </Link>
          </div>
        </div>
      </section>

      {popular.length > 0 && (
        <section className="band">
          <h2>Popular items</h2>
          <ul className="cutouts">
            {popular.map((item) => (
              <li key={item.id}>
                <CutoutSlot name={item.name} />
                <h3>{item.name}</h3>
                {!item.soldOut && item.price !== null && <p>{dollars(item.price)}</p>}
                {item.soldOut ? <p>Sold out</p> : <OrderLink name={item.name} />}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="band ruled">
        <h2>What are you having?</h2>
        <ul className="cutouts">
          {menu.map((category) => (
            <li key={category.id}>
              <Link href={`/menu#${category.id}`}>
                <CutoutSlot name={category.name} />
                <h3>{category.name}</h3>
              </Link>
              <OrderLink name={category.name} />
            </li>
          ))}
        </ul>
      </section>

      <section className="home-split">
        <PhotoSlot label="the kitchen or the team" />
        <div>
          <h2>The story behind the wrap</h2>
          <p>{site.story?.[0] ?? `The ${site.name} story is on its way.`}</p>
          <Link className="button" href="/about">
            About us
          </Link>
        </div>
      </section>

      <section className="home-split yellow">
        <PhotoSlot label="the front of the restaurant" />
        <div>
          <h2>Come and get it</h2>
          <LocationDetails location={site.locations[0]} />
        </div>
      </section>
    </div>
  );
}
