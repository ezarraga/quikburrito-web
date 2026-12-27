"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { OrderButton } from "./order-button";
import { Wordmark } from "./wordmark";

const links = [
  { href: "/menu", label: "Menu" },
  { href: "/locations", label: "Locations" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header" onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <Link href="/" className="brand" onClick={() => setOpen(false)}>
        <Wordmark />
      </Link>
      <button
        type="button"
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "More"}
      </button>
      <nav id="site-nav" aria-label="Main" data-open={open}>
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
      </nav>
      <OrderButton>Order</OrderButton>
    </header>
  );
}
