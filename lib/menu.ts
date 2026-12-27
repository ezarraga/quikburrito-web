import { starterMenu } from "@/content/starter-menu";
import { cloverConfigFromEnv, fetchCloverMenu } from "./clover";
import type { MenuCategory } from "./menu-types";

/** The menu every page uses: Clover when it's connected, the starter menu otherwise. */
export async function getMenu(): Promise<MenuCategory[]> {
  const config = cloverConfigFromEnv(process.env);
  return config ? fetchCloverMenu(config) : starterMenu;
}
