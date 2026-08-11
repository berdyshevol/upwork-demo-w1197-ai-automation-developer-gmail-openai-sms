export function SimulatedBadge({ className = "" }: { className?: string }) {
  return (
    <span
      data-testid="simulated-badge"
      title="Nothing here leaves the browser: every send is simulated in memory."
      className={`inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300 ${className}`}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-amber-400" />
      Simulated — Gmail / Whippy / Google Calendar
    </span>
  );
}
