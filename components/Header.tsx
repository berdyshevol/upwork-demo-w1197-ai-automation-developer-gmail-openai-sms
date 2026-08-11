"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppState } from "./AppState";
import { SimulatedBadge } from "./SimulatedBadge";

const NAV = [
  { href: "/", label: "Workspace", testId: "nav-workspace" },
  { href: "/activity", label: "Activity log", testId: "nav-activity" },
  { href: "/settings", label: "Settings", testId: "nav-settings" },
];

export function Header() {
  const pathname = usePathname();
  const { activity } = useAppState();

  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-semibold tracking-tight text-slate-50">LeaseBot</span>
          <span className="text-xs text-slate-500">AI leasing assistant</span>
        </Link>

        <nav className="flex items-center gap-1">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                data-testid={item.testId}
                className={`rounded-md px-3 py-1.5 text-sm transition ${
                  active ? "bg-slate-800 text-slate-100" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {item.label}
                {item.href === "/activity" && activity.length > 0 ? (
                  <span className="ml-1.5 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[11px] text-emerald-300">
                    {activity.length}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto">
          <SimulatedBadge />
        </div>
      </div>
    </header>
  );
}
