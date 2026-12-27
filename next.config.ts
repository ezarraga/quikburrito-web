import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The logo is the only image so far. Turn this off, and add Cloudflare's
  // IMAGES binding in wrangler.jsonc, when food photos arrive.
  images: { unoptimized: true },
};

export default nextConfig;
