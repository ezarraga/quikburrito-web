import type { Metadata } from "next";
import { FoodArt } from "@/components/food-art";
import { OrderButton } from "@/components/order-button";
import { getMenu } from "@/lib/menu";

export const metadata: Metadata = { title: "Menu" };

/** Rebuild at most every 5 minutes, so the page picks up Clover changes and newly added keys. */
export const revalidate = 300;

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default async function MenuPage() {
  const menu = await getMenu();

  return (
    <>
      <section className="page-title band">
        <h1>Menu</h1>
        <OrderButton />
      </section>

      <nav className="category-nav" aria-label="Menu sections">
        {menu.map((category) => (
          <a key={category.id} href={`#${category.id}`}>
            {category.name}
          </a>
        ))}
      </nav>

      {menu.map((category) => (
        <section key={category.id} id={category.id} className="band menu-section">
          <div className="menu-heading">
            <FoodArt category={category.name} />
            <h2>{category.name}</h2>
          </div>
          <ul className="menu-items">
            {category.items.map((item) => (
              <li key={item.id} data-sold-out={item.soldOut}>
                <h3>{item.name}</h3>
                {item.soldOut ? (
                  <strong>Sold out</strong>
                ) : (
                  item.price !== null && <strong>{dollars.format(item.price / 100)}</strong>
                )}
                {item.description && <p>{item.description}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
