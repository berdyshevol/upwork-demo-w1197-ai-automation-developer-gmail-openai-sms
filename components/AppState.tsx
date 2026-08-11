"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ProcessResult } from "@/lib/schema";
import { availabilitySlots, inquiries, type AvailabilitySlot } from "@/lib/seed";

export type Channel = "email" | "sms" | "calendar";

export type ActivityEntry = {
  id: string;
  at: string;
  channel: Channel;
  action: string;
  recipient: string;
  summary: string;
};

type AppStateValue = {
  results: Record<string, ProcessResult>;
  processed: Record<string, boolean>;
  activity: ActivityEntry[];
  sessionBookedSlotIds: string[];
  saveResult: (result: ProcessResult) => void;
  markProcessed: (inquiryId: string) => void;
  logActivity: (entry: Omit<ActivityEntry, "id" | "at">) => void;
  bookSlot: (slotId: string) => void;
  slotById: (slotId: string) => AvailabilitySlot | undefined;
  isSlotBooked: (slotId: string) => boolean;
};

const AppStateContext = createContext<AppStateValue | null>(null);

function timestamp(): string {
  const now = new Date();
  return now.toLocaleTimeString("en-US", { hour12: false }) + `.${String(now.getMilliseconds()).padStart(3, "0")}`;
}

/**
 * All demo state is ephemeral React state: results, the activity log and the
 * session's bookings. A hard refresh clears everything, which the UI says out
 * loud so nothing here reads as a real integration.
 */
export function AppStateProvider({ children }: { children: ReactNode }) {
  const [results, setResults] = useState<Record<string, ProcessResult>>({});
  const [processed, setProcessed] = useState<Record<string, boolean>>({});
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [sessionBookedSlotIds, setSessionBookedSlotIds] = useState<string[]>([]);

  const saveResult = useCallback((result: ProcessResult) => {
    setResults((prev) => ({ ...prev, [result.inquiryId]: result }));
  }, []);

  const markProcessed = useCallback((inquiryId: string) => {
    setProcessed((prev) => ({ ...prev, [inquiryId]: true }));
  }, []);

  // The id is derived from `prev` inside the updater so the function stays pure
  // and appending exactly once survives StrictMode's double invocation.
  const logActivity = useCallback((entry: Omit<ActivityEntry, "id" | "at">) => {
    const at = timestamp();
    setActivity((prev) => [...prev, { ...entry, id: `act-${prev.length + 1}`, at }]);
  }, []);

  const bookSlot = useCallback((slotId: string) => {
    setSessionBookedSlotIds((prev) => (prev.includes(slotId) ? prev : [...prev, slotId]));
  }, []);

  const value = useMemo<AppStateValue>(
    () => ({
      results,
      processed,
      activity,
      sessionBookedSlotIds,
      saveResult,
      markProcessed,
      logActivity,
      bookSlot,
      slotById: (slotId) => availabilitySlots.find((s) => s.id === slotId),
      isSlotBooked: (slotId) =>
        sessionBookedSlotIds.includes(slotId) ||
        availabilitySlots.some((s) => s.id === slotId && s.booked),
    }),
    [results, processed, activity, sessionBookedSlotIds, saveResult, markProcessed, logActivity, bookSlot]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}

export const allInquiries = inquiries;
