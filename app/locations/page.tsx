import type { Metadata } from "next";
import { LocationDetails } from "@/components/location-details";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Locations" };

export default function LocationsPage() {
  return (
    <>
      <section className="page-title band">
        <h1>Find us</h1>
      </section>
      {site.locations.map((location) => (
        <section key={location.name} className="band split">
          <h2>{location.name}</h2>
          <LocationDetails location={location} />
        </section>
      ))}
    </>
  );
}
