import Link from "next/link";
import { OrderButton } from "./order-button";
import { Wordmark } from "./wordmark";

export function SiteFooter() {
  return (
    <footer className="site-footer band">
      <Wordmark />
      <nav aria-label="Footer">
        <Link href="/menu">Menu</Link>
        <Link href="/locations">Locations</Link>
        <Link href="/about">About</Link>
      </nav>
      <OrderButton />
    </footer>
  );
}
