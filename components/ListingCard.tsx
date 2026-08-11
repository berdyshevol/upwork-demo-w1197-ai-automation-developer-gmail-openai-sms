import { formatIsoDate, money } from "@/lib/format";
import { listing } from "@/lib/seed";

export function ListingCard() {
  const { petPolicy } = listing;
  return (
    <section data-testid="listing-card" className="panel p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold text-slate-100">Referenced listing</h3>
        <span className="text-[11px] text-slate-500">seeded record</span>
      </div>
      <p className="mt-2 text-sm text-slate-300">{listing.address}</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
        <Row label="Rent" value={`${money(listing.rent)}/month`} />
        <Row label="Layout" value={`${listing.beds} bd / ${listing.baths} ba · ${listing.sqft} sq ft`} />
        <Row label="Available from" value={formatIsoDate(listing.availableFrom)} />
        <Row
          label="Income standard"
          value={`${listing.minIncomeMultiplier}× rent = ${money(listing.rent * listing.minIncomeMultiplier)}/mo`}
        />
        <Row
          label="Pets"
          value={`Up to ${petPolicy.maxPets}, ${petPolicy.maxWeightLbs} lb limit each, ${money(petPolicy.fee)} fee`}
        />
        <Row label="Lease terms" value={listing.leaseTerms} />
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-slate-400">
        <span className="label">Parking</span>
        <br />
        {listing.parking}
      </p>
      <ul className="mt-3 space-y-1 text-xs text-slate-400">
        {listing.faqNotes.map((note) => (
          <li key={note}>— {note}</li>
        ))}
      </ul>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="label">{label}</dt>
      <dd className="mt-0.5 text-slate-300">{value}</dd>
    </div>
  );
}
