import { availabilitySlots, type AvailabilitySlot } from "./seed";
import { SMS_LIMIT } from "./schema";

export const SLOTS_PROPOSED = 3;

/**
 * Picks the next free showing slots: seeded `booked` flags plus anything booked
 * during this session, which the client passes in (server state is stateless on
 * purpose so one visitor's booking can't affect another's).
 */
export function pickSlots(bookedSlotIds: string[] = []): AvailabilitySlot[] {
  const takenInSession = new Set(bookedSlotIds);
  return availabilitySlots
    .filter((slot) => !slot.booked && !takenInSession.has(slot.id))
    .slice(0, SLOTS_PROPOSED);
}

function longList(slots: AvailabilitySlot[]): string {
  return slots.map((s) => `• ${s.label} (${s.durationMin} min)`).join("\n");
}

function shortList(slots: AvailabilitySlot[]): string {
  return slots.map((s) => s.shortLabel).join(", ");
}

export function renderEmailBody(body: string, slots: AvailabilitySlot[]): string {
  if (!slots.length) {
    return body.replace(/\n*\{\{SLOTS\}\}\n*/g, "\n\n").trim();
  }
  if (body.includes("{{SLOTS}}")) {
    return body.split("{{SLOTS}}").join(longList(slots));
  }
  return `${body.trimEnd()}\n\nShowing times I can hold for you:\n${longList(slots)}`;
}

/**
 * Substitutes the slot list and then guarantees the 320 character ceiling — a
 * hard channel constraint, not a preference, so it clamps rather than warns.
 */
export function renderSms(sms: string, slots: AvailabilitySlot[]): string {
  let out = sms.includes("{{SLOTS_SHORT}}")
    ? sms.split("{{SLOTS_SHORT}}").join(shortList(slots))
    : slots.length
      ? `${sms.trim()} Tours: ${shortList(slots)}.`
      : sms.trim();
  out = out.replace(/\s+/g, " ").trim();
  if (out.length > SMS_LIMIT) {
    out = `${out.slice(0, SMS_LIMIT - 1).trimEnd()}…`;
  }
  return out;
}
