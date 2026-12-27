import type { Metadata } from "next";
import { connection } from "next/server";
import { OrderApp } from "@/components/order/order-app";
import { PhoneOrder } from "@/components/order/phone-order";
import { orderHours, site } from "@/content/site";
import { getMenu } from "@/lib/menu";
import { isOpen } from "@/lib/order-hours";
import { describe } from "@/lib/ordering";
import { orderingConfigFromEnv } from "@/lib/ordering-config";
import "./order.css";

export const metadata: Metadata = { title: "Order" };

export default async function OrderPage() {
  // Built on every visit, so turning ordering on or off takes effect right away.
  await connection();
  const [location] = site.locations;
  const setup = await loadOrdering();
  if (!setup) return <PhoneOrder phone={location.phone} />;

  const { config, menu } = setup;
  const open = config.isTest || isOpen(orderHours, new Date());
  const hours = location.hours?.map(({ days, time }) => `${days}, ${time}`).join("; ");
  return (
    <OrderApp
      menu={menu}
      card={{ sdkUrl: config.sdkUrl, publicKey: config.publicKey, merchantId: config.clover.merchantId }}
      location={location}
      closedMessage={open ? null : `We're closed right now. Online orders: ${hours}.`}
      isTest={config.isTest}
    />
  );
}

async function loadOrdering() {
  try {
    const config = orderingConfigFromEnv(process.env);
    return config && { config, menu: await getMenu() };
  } catch (error) {
    console.error(`Order page: ${describe(error)}`);
    return null;
  }
}
