import Image from "next/image";
import { site } from "@/content/site";

export function Wordmark() {
  return (
    <span className="wordmark">
      <Image src="/logo.png" alt="" width={56} height={56} />
      {site.name}
    </span>
  );
}
