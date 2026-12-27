import type { MenuCategory, OptionGroup } from "./menu-types.ts";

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
  modifierGroups?: { elements?: { id: string }[] };
};

type CloverModifierGroup = {
  id: string;
  name: string;
  minRequired?: number;
  maxAllowed?: number;
  sortOrder?: number;
  deletedTime?: number;
  modifiers?: {
    elements?: { id: string; name: string; price?: number; available?: boolean; deletedTime?: number }[];
  };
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
 * `fresh` skips the 5 minute cache, for checking an order against the live menu.
 */
export async function fetchCloverMenu(
  config: CloverConfig,
  { fresh = false }: { fresh?: boolean } = {},
): Promise<MenuCategory[]> {
  const [categories, items, groups] = await Promise.all([
    fetchAll<CloverCategory>(config, fresh, "categories"),
    fetchAll<CloverItem>(config, fresh, "items", "categories,modifierGroups"),
    fetchAll<CloverModifierGroup>(config, fresh, "modifier_groups", "modifiers"),
  ]);
  return buildMenu(categories, items, groups);
}

async function fetchAll<T>(
  config: CloverConfig,
  fresh: boolean,
  resource: string,
  expand?: string,
): Promise<T[]> {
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
      ...(fresh ? { cache: "no-store" } : { next: { revalidate: REFRESH_SECONDS } }),
    } as RequestInit);
    if (!response.ok) throw new Error(`Clover ${resource} request failed: ${response.status}`);

    const page: T[] = (await response.json()).elements ?? [];
    all.push(...page);
    if (page.length < PAGE_SIZE) return all;
  }
}

/** Turns Clover's flat lists into menu sections, leaving out anything not for customers. */
export function buildMenu(
  categories: CloverCategory[],
  items: CloverItem[],
  modifierGroups: CloverModifierGroup[] = [],
): MenuCategory[] {
  const groups = modifierGroups
    .filter((group) => !group.deletedTime)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map(toOptionGroup);
  const visible = items.filter((item) => !item.hidden && !item.deletedTime);

  return categories
    .filter((category) => !category.deleted)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((category) => ({
      id: category.id,
      name: category.name,
      items: visible
        .filter((item) => item.categories?.elements?.some(({ id }) => id === category.id))
        .map((item) => {
          const optionGroups = groups.filter(
            (group) =>
              item.modifierGroups?.elements?.some(({ id }) => id === group.id) &&
              (group.options.length > 0 || group.min > 0),
          );
          return {
            id: item.id,
            name: item.name,
            description: item.description || null,
            price: item.priceType === undefined || item.priceType === "FIXED" ? (item.price ?? null) : null,
            // An item is also sold out when a required choice has nothing left to pick.
            soldOut:
              item.available === false ||
              optionGroups.some((group) => group.options.filter((o) => !o.soldOut).length < group.min),
            optionGroups,
          };
        }),
    }))
    .filter((category) => category.items.length > 0);
}

function toOptionGroup(group: CloverModifierGroup): OptionGroup {
  const options = (group.modifiers?.elements ?? [])
    .filter((modifier) => !modifier.deletedTime)
    .map(({ id, name, price, available }) => ({
      id,
      name,
      price: price ?? 0,
      soldOut: available === false,
    }));
  return {
    id: group.id,
    name: group.name,
    min: group.minRequired ?? 0,
    // Clover leaves the maximum out when there is no limit.
    max: group.maxAllowed || options.length,
    options,
  };
}
