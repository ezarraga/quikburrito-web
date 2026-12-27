import Link from "next/link";
import { orderUrl } from "@/content/site";

export function OrderButton({ children = "Order now" }: { children?: React.ReactNode }) {
  return (
    <Link className="button" href={orderUrl}>
      {children}
    </Link>
  );
}
