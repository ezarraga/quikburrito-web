import type { MenuCategory } from "./menu-types.ts";

export type CloverConfig = { baseUrl: string; merchantId: string; token: string };

type CloverCategory = { id: string; name: string; sortOrder?: number; deleted?: boolean };

type CloverItem = {
  id: string;
  name: string;
  description?: string;
  price?: number;
  priceType?: "FIXED" | "VARIABLE" | "PER_UNIT";
  hidden?: boolean;
  available?: boolean;
  deletedTime?: number;
  categories?: { elements?: { id: string }[] };
};

const PAGE_SIZE = 1000;
const REFRESH_SECONDS = 300;

/** Reads the config from the environment, or null when Clover isn't set up. */
export function cloverConfigFromEnv(env: Record<string, string | undefined>): CloverConfig | null {
  const merchantId = env.CLOVER_MERCHANT_ID;
  const token = env.CLOVER_API_TOKEN;
  if (!merchantId && !token) return null;
  if (!merchantId || !token) {
    throw new Error("Set both CLOVER_MERCHANT_ID and CLOVER_API_TOKEN, or neither.");
  }
  return { merchantId, token, baseUrl: env.CLOVER_API_BASE_URL || "https://api.clover.com" };
}

/**
 * Loads the menu from Clover. Throws if Clover can't be reached, so that
 * Next.js keeps serving the last good page rather than a wrong menu.
 */
export async function fetchCloverMenu(config: CloverConfig): Promise<MenuCategory[]> {
  const [categories, items] = await Promise.all([
    fetchAll<CloverCategory>(config, "categories"),
    fetchAll<CloverItem>(config, "items", "categories"),
  ]);
  return buildMenu(categories, items);
}

async function fetchAll<T>(config: CloverConfig, resource: string, expand?: string): Promise<T[]> {
  const all: T[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const url = new URL(
      `/v3/merchants/${encodeURIComponent(config.merchantId)}/${resource}`,
      config.baseUrl,
    );
    url.searchParams.set("limit", String(PAGE_SIZE));
    url.searchParams.set("offset", String(offset));
    if (expand) url.searchParams.set("expand", expand);

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${config.token}`, "User-Agent": "website-menu-sync" },
      next: { revalidate: REFRESH_SECONDS },
    } as RequestInit);
    if (!response.ok) throw new Error(`Clover ${resource} request failed: ${response.status}`);

    const page: T[] = (await response.json()).elements ?? [];
    all.push(...page);
    if (page.length < PAGE_SIZE) return all;
  }
}

/** Turns Clover's flat lists into menu sections, leaving out anything not for customers. */
export function buildMenu(categories: CloverCategory[], items: CloverItem[]): MenuCategory[] {
  const visible = items.filter((item) => !item.hidden && !item.deletedTime);

  return categories
    .filter((category) => !category.deleted)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((category) => ({
      id: category.id,
      name: category.name,
      items: visible
        .filter((item) => item.categories?.elements?.some(({ id }) => id === category.id))
        .map((item) => ({
          id: item.id,
          name: item.name,
          description: item.description || null,
          price: item.priceType === undefined || item.priceType === "FIXED" ? (item.price ?? null) : null,
          soldOut: item.available === false,
        })),
    }))
    .filter((category) => category.items.length > 0);
}
