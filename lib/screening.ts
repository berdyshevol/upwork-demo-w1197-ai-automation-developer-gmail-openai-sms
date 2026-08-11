import { formatIsoDate, money } from "./format";
import type { Listing } from "./seed";
import type { Prospect, Reason, Screening, Verdict } from "./schema";

/**
 * Deterministic screening layered on top of the AI extraction: the model reads
 * the email, this function decides. Every verdict traces back to a named rule,
 * so a leasing agent can argue with the reason rather than with a black box.
 *
 * Any blocker disqualifies; otherwise any gap means we need more information.
 */
export function screen(prospect: Prospect, listing: Listing): Screening {
  const reasons: Reason[] = [];
  const minIncome = listing.rent * listing.minIncomeMultiplier;
  const { maxWeightLbs, maxPets, fee, allowed } = listing.petPolicy;

  // Income
  if (prospect.monthlyIncomeUsd == null) {
    reasons.push({
      code: "income",
      severity: "gap",
      text: `Income not stated — this listing requires verified income of at least ${money(minIncome)}/month (${listing.minIncomeMultiplier}× the ${money(listing.rent)} rent).`,
    });
  } else if (prospect.monthlyIncomeUsd < minIncome) {
    reasons.push({
      code: "income",
      severity: "blocker",
      text: `Stated income of ${money(prospect.monthlyIncomeUsd)}/month is below the ${money(minIncome)}/month minimum (${listing.minIncomeMultiplier}× the ${money(listing.rent)} rent).`,
    });
  } else {
    reasons.push({
      code: "income",
      severity: "pass",
      text: `Stated income of ${money(prospect.monthlyIncomeUsd)}/month clears the ${money(minIncome)}/month minimum (${listing.minIncomeMultiplier}× the ${money(listing.rent)} rent).`,
    });
  }

  // Pets
  const pets = prospect.pets;
  if (pets.hasPets === false) {
    reasons.push({
      code: "pets",
      severity: "pass",
      text: `No pets stated — nothing to clear against the ${maxWeightLbs} lb per-pet limit.`,
    });
  } else if (pets.hasPets == null) {
    reasons.push({
      code: "pets",
      severity: "gap",
      text: `Pets not mentioned — confirm before the tour; the listing allows up to ${maxPets} pets at ${maxWeightLbs} lb each.`,
    });
  } else if (!allowed) {
    reasons.push({ code: "pets", severity: "blocker", text: "This listing does not accept pets." });
  } else if (pets.maxWeightLbs == null) {
    reasons.push({
      code: "pets",
      severity: "gap",
      text: `Pet weight not confirmed — the listing caps pets at ${maxWeightLbs} lb each${pets.description ? ` and "${pets.description}" gives no weight` : ""}.`,
    });
  } else if (pets.maxWeightLbs > maxWeightLbs) {
    reasons.push({
      code: "pets",
      severity: "blocker",
      text: `Stated pet weight of ${pets.maxWeightLbs} lbs exceeds the ${maxWeightLbs} lb per-pet limit in the listing pet policy.`,
    });
  } else {
    reasons.push({
      code: "pets",
      severity: "pass",
      text: `Stated pet weight of ${pets.maxWeightLbs} lbs is within the ${maxWeightLbs} lb per-pet limit; a one-time ${money(fee)} pet fee applies.`,
    });
  }

  // Bedrooms
  if (prospect.bedroomsWanted == null) {
    reasons.push({
      code: "bedrooms",
      severity: "gap",
      text: `Bedroom count not stated — confirm the ${listing.beds}-bedroom layout works.`,
    });
  } else if (prospect.bedroomsWanted === listing.beds) {
    reasons.push({
      code: "bedrooms",
      severity: "pass",
      text: `Wants ${prospect.bedroomsWanted} bedrooms — matches this ${listing.beds}-bedroom unit.`,
    });
  } else {
    reasons.push({
      code: "bedrooms",
      severity: "gap",
      text: `Asked about ${prospect.bedroomsWanted} bedrooms — this is a ${listing.beds}-bedroom unit, so confirm the ${listing.beds}-bedroom works or route to another property.`,
    });
  }

  // Move-in date
  if (!prospect.moveInDate) {
    reasons.push({
      code: "moveIn",
      severity: "gap",
      text: "Move-in date not stated — needed before the unit can be held.",
    });
  } else if (prospect.moveInDate < listing.availableFrom) {
    reasons.push({
      code: "moveIn",
      severity: "gap",
      text: `Requested move-in ${formatIsoDate(prospect.moveInDate)} is before the ${formatIsoDate(listing.availableFrom)} availability date.`,
    });
  } else {
    reasons.push({
      code: "moveIn",
      severity: "pass",
      text: `Requested move-in ${formatIsoDate(prospect.moveInDate)} is on or after the ${formatIsoDate(listing.availableFrom)} availability date.`,
    });
  }

  const verdict: Verdict = reasons.some((r) => r.severity === "blocker")
    ? "disqualified"
    : reasons.some((r) => r.severity === "gap")
      ? "needs-info"
      : "qualified";

  return { verdict, reasons };
}
