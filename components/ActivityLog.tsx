"use client";

import Link from "next/link";
import { useAppState } from "./AppState";
import { SimulatedBadge } from "./SimulatedBadge";

const CHANNEL_STYLE: Record<string, string> = {
  email: "border-sky-500/50 bg-sky-500/10 text-sky-300",
  sms: "border-violet-500/50 bg-violet-500/10 text-violet-300",
  calendar: "border-emerald-500/50 bg-emerald-500/10 text-emerald-300",
};

export function ActivityLog() {
  const { activity } = useAppState();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-50">Activity log</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            Append-only record of every simulated action. Nothing left this browser: no Gmail message, no Whippy
            SMS, no Google Calendar event was created.
          </p>
        </div>
        <SimulatedBadge />
      </div>

      {activity.length === 0 ? (
        <div className="panel p-6 text-sm text-slate-400">
          No actions yet. Process an inquiry in the{" "}
          <Link href="/" className="text-slate-200 underline underline-offset-2">
            workspace
          </Link>{" "}
          and use Send Email, Send SMS or Book Slot — entries land here. The log is in-memory and resets on a
          hard refresh.
        </div>
      ) : (
        <div className="panel overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-900/80 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-2 font-semibold">Time</th>
                <th className="px-4 py-2 font-semibold">Channel</th>
                <th className="px-4 py-2 font-semibold">Action</th>
                <th className="px-4 py-2 font-semibold">Recipient</th>
                <th className="px-4 py-2 font-semibold">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {activity.map((entry) => (
                <tr key={entry.id} data-testid="activity-row" data-channel={entry.channel}>
                  <td data-testid="activity-time" className="whitespace-nowrap px-4 py-2 font-mono text-xs text-slate-400">
                    {entry.at}
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] ${CHANNEL_STYLE[entry.channel] ?? ""}`}
                    >
                      {entry.channel}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-slate-300">{entry.action}</td>
                  <td className="px-4 py-2 font-mono text-xs text-slate-300">{entry.recipient}</td>
                  <td className="px-4 py-2 text-xs text-slate-400">{entry.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
