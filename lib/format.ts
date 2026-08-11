const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Formats a `yyyy-mm-dd` string without going through Date, so no timezone can shift it. */
export function formatIsoDate(iso: string | null): string {
  if (!iso) return "not stated";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return iso;
  const [, y, m, d] = match;
  const month = MONTHS[Number(m) - 1];
  if (!month) return iso;
  return `${month} ${Number(d)}, ${y}`;
}

export function money(amount: number): string {
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}
