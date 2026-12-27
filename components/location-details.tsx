import type { Location } from "@/content/site";
import { PhoneLink } from "./phone-link";

export function LocationDetails({ location }: { location: Location }) {
  const { address, phone, hours } = location;
  return (
    <dl className="location-details">
      <div>
        <dt>Address</dt>
        <dd>
          {address ? (
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}>{address}</a>
          ) : (
            "Address coming soon"
          )}
        </dd>
      </div>
      <div>
        <dt>Hours</dt>
        <dd>
          {hours
            ? hours.map(({ days, time }) => (
                <span key={days} className="hours-row">
                  <span>{days}</span> <span>{time}</span>
                </span>
              ))
            : "Hours coming soon"}
        </dd>
      </div>
      <div>
        <dt>Phone</dt>
        <dd>{phone ? <PhoneLink phone={phone} /> : "Phone number coming soon"}</dd>
      </div>
    </dl>
  );
}
