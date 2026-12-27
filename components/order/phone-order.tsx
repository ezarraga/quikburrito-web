import Link from "next/link";
import { PhoneLink } from "@/components/phone-link";

/** Shown while online ordering is off, or when Clover can't be reached. */
export function PhoneOrder({ phone }: { phone: string | null }) {
  return (
    <section className="band black full-message">
      <h1>{phone ? "Order by phone" : "Order at the counter"}</h1>
      <p>
        {phone && (
          <>
            Call <PhoneLink phone={phone} /> and we&apos;ll get it started.{" "}
          </>
        )}
        Ordering right here on the site isn&apos;t available right now.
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
