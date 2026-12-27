import type { Metadata } from "next";
import Link from "next/link";
import { PhoneLink } from "@/components/phone-link";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Order" };

/** Shown only until NEXT_PUBLIC_ORDER_URL points the Order buttons somewhere real. */
export default function OrderPage() {
  const phone = site.locations[0].phone;
  return (
    <section className="band black full-message">
      <h1>{phone ? "Order by phone" : "Order at the counter"}</h1>
      <p>
        {phone && (
          <>
            Call <PhoneLink phone={phone} /> and we&apos;ll get it started.{" "}
          </>
        )}
        Ordering right here on the site is coming soon.
      </p>
      <div className="actions">
        <Link className="button light" href="/menu">
          See the menu
        </Link>
        <Link className="button outline" href="/locations">
          Find us
        </Link>
      </div>
    </section>
  );
}
