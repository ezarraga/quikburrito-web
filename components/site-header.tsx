"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { orderUrl } from "@/content/site";
import { BagIcon, PinIcon } from "./icons";
import { Wordmark } from "./wordmark";

const links = [
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const current = (href: string) => (pathname === href ? "page" : undefined);

  return (
    <header className="site-header" onKeyDown={(event) => event.key === "Escape" && close()}>
      <Link href="/" className="brand" onClick={close}>
        <Wordmark />
      </Link>
      <nav id="site-nav" aria-label="Main" data-open={open}>
        {links.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={current(href)} onClick={close}>
            {label}
          </Link>
        ))}
      </nav>
      <Link href="/locations" className="header-icon" aria-current={current("/locations")} onClick={close}>
        <PinIcon />
        <span>Find us</span>
      </Link>
      <Link href={orderUrl} className="header-icon" aria-current={current(orderUrl)} onClick={close}>
        <BagIcon />
        <span>Order</span>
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
    </header>
  );
}
