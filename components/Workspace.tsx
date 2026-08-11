"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { extractWithAi, readByok, type ByokConfig } from "@/lib/llm";
import type { Extraction, ProcessResult } from "@/lib/schema";
import { availabilitySlots, inquiries, type Inquiry } from "@/lib/seed";
import { useAppState } from "./AppState";
import { ListingCard } from "./ListingCard";
import { ResultPanel, type Drafts } from "./ResultPanel";

const BYOK_HINT = "Choose a provider and paste your API key in Settings to enable live AI.";

type AutoRow = { inquiryId: string; name: string; verdict: string; source: string };

export function Workspace() {
  const state = useAppState();
  const [selectedId, setSelectedId] = useState(inquiries[0].id);
  const [byok, setByok] = useState<ByokConfig | null>(null);
  const [mounted, setMounted] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Drafts>>({});
  const [selectedSlot, setSelectedSlot] = useState<Record<string, string>>({});
  const [jsonOpenFor, setJsonOpenFor] = useState<string | null>(null);
  const [sent, setSent] = useState<Record<string, { email?: boolean; sms?: boolean; slot?: string }>>({});
  const [autoStatus, setAutoStatus] = useState<string | null>(null);
  const [autoRows, setAutoRows] = useState<AutoRow[]>([]);

  useEffect(() => {
    setByok(readByok());
    setMounted(true);
  }, []);

  const selected = useMemo(
    () => inquiries.find((i) => i.id === selectedId) ?? inquiries[0],
    [selectedId]
  );
  const result = state.results[selected.id];
  const draft = drafts[selected.id];

  const proposedSlots = useMemo(() => {
    if (!result) return [];
    return result.proposedSlotIds
      .map((id) => availabilitySlots.find((s) => s.id === id))
      .filter((s): s is (typeof availabilitySlots)[number] => Boolean(s));
  }, [result]);

  /**
   * One pass per inquiry: the AI call runs in the browser with the visitor's own
   * key, then the server route validates it, screens it and picks slots. No key
   * (or a failing call) drops to the seeded fallback with every field populated.
   */
  const runProcess = useCallback(
    async (inquiry: Inquiry, bookedSlotIds: string[]): Promise<ProcessResult> => {
      const config = readByok();
      let extraction: Extraction | null = null;
      let source: "ai" | "fallback" = "fallback";

      if (config) {
        try {
          extraction = await extractWithAi(inquiry, config);
          source = "ai";
          setAiError(null);
        } catch (error) {
          setAiError(
            `Live AI call failed (${error instanceof Error ? error.message : String(error)}) — showing the seeded result instead.`
          );
        }
      }

      const response = await fetch("/api/process", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ inquiryId: inquiry.id, extraction, bookedSlotIds, source }),
      });
      if (!response.ok) {
        throw new Error(`Processing failed with status ${response.status}`);
      }
      const processed = (await response.json()) as ProcessResult;

      state.saveResult(processed);
      setDrafts((prev) => ({
        ...prev,
        [inquiry.id]: {
          subject: processed.emailDraft.subject,
          body: processed.emailDraft.body,
          sms: processed.smsDraft,
        },
      }));
      setSelectedSlot((prev) => ({
        ...prev,
        [inquiry.id]: prev[inquiry.id] ?? processed.proposedSlotIds[0] ?? "",
      }));
      return processed;
    },
    [state]
  );

  const handleProcess = useCallback(async () => {
    setBusyId(selected.id);
    try {
      await runProcess(selected, state.sessionBookedSlotIds);
    } catch (error) {
      setAiError(error instanceof Error ? error.message : String(error));
    } finally {
      setBusyId(null);
    }
  }, [runProcess, selected, state.sessionBookedSlotIds]);

  const handleAutoProcess = useCallback(async () => {
    const pending = inquiries.filter((i) => !state.results[i.id]);
    if (pending.length === 0) {
      setAutoStatus("Done — every inquiry already has a result.");
      return;
    }
    setAutoRows([]);
    for (const [index, inquiry] of pending.entries()) {
      setAutoStatus(`Processing ${index + 1} of ${pending.length} — ${inquiry.from}`);
      setBusyId(inquiry.id);
      try {
        const processed = await runProcess(inquiry, state.sessionBookedSlotIds);
        setAutoRows((prev) => [
          ...prev,
          {
            inquiryId: inquiry.id,
            name: inquiry.from,
            verdict: processed.screening.verdict,
            source: processed.source === "ai" ? "live AI" : "fallback",
          },
        ]);
      } catch (error) {
        setAutoRows((prev) => [
          ...prev,
          {
            inquiryId: inquiry.id,
            name: inquiry.from,
            verdict: `error: ${error instanceof Error ? error.message : String(error)}`,
            source: "—",
          },
        ]);
      }
    }
    setBusyId(null);
    setAutoStatus(`Done — auto-processed ${pending.length} ${pending.length === 1 ? "inquiry" : "inquiries"}.`);
  }, [runProcess, state.results, state.sessionBookedSlotIds]);

  const patchDraft = useCallback(
    (patch: Partial<Drafts>) => {
      setDrafts((prev) => ({
        ...prev,
        [selected.id]: { ...(prev[selected.id] ?? { subject: "", body: "", sms: "" }), ...patch },
      }));
    },
    [selected.id]
  );

  const markSent = useCallback(
    (patch: { email?: boolean; sms?: boolean; slot?: string }) => {
      setSent((prev) => ({ ...prev, [selected.id]: { ...prev[selected.id], ...patch } }));
    },
    [selected.id]
  );

  const handleSendEmail = useCallback(() => {
    if (!result || !draft) return;
    state.logActivity({
      channel: "email",
      action: "Email reply sent",
      recipient: result.prospect.email ?? selected.fromEmail,
      summary: draft.subject,
    });
    state.markProcessed(selected.id);
    markSent({ email: true });
  }, [draft, markSent, result, selected.fromEmail, selected.id, state]);

  const handleSendSms = useCallback(() => {
    if (!result || !draft) return;
    state.logActivity({
      channel: "sms",
      action: "SMS sent",
      recipient: result.prospect.phone ?? "unknown number",
      summary: `${draft.sms.slice(0, 60)}${draft.sms.length > 60 ? "…" : ""}`,
    });
    state.markProcessed(selected.id);
    markSent({ sms: true });
  }, [draft, markSent, result, selected.id, state]);

  const handleBookSlot = useCallback(() => {
    const slotId = selectedSlot[selected.id];
    const slot = availabilitySlots.find((s) => s.id === slotId);
    if (!result || !slot) return;
    state.bookSlot(slot.id);
    state.logActivity({
      channel: "calendar",
      action: "Showing booked",
      recipient: result.prospect.email ?? selected.fromEmail,
      summary: `${slot.label} (${slot.durationMin} min) at 1428 Marigold Court, Unit 3B`,
    });
    state.markProcessed(selected.id);
    markSent({ slot: slot.label });
  }, [markSent, result, selected.fromEmail, selected.id, selectedSlot, state]);

  const showFallbackBanner = mounted && (!byok || result?.source === "fallback");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-50">Inquiry workspace</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            One automated pass per email: extract the prospect, screen against the listing criteria, draft a
            compliant reply and an SMS, and propose three showing times.
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button
            data-testid="autoprocess-btn"
            className="btn-secondary"
            disabled={busyId !== null}
            onClick={handleAutoProcess}
          >
            Auto-process all
          </button>
          {autoStatus ? (
            <span data-testid="autoprocess-status" className="text-xs text-slate-400">
              {autoStatus}
            </span>
          ) : null}
        </div>
      </div>

      {showFallbackBanner ? (
        <div
          data-testid="fallback-banner"
          className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
        >
          <strong className="font-semibold">Fallback mode.</strong>{" "}
          {aiError ?? "No AI provider key is configured, so results come from the seeded pre-generated pass."}{" "}
          {BYOK_HINT}{" "}
          <Link href="/settings" className="underline underline-offset-2">
            Open settings
          </Link>
        </div>
      ) : null}

      {autoRows.length > 0 ? (
        <div data-testid="autoprocess-progress" className="panel p-4">
          <h2 className="text-sm font-semibold text-slate-100">Batch run</h2>
          <ul className="mt-2 space-y-1 text-xs">
            {autoRows.map((row) => (
              <li key={row.inquiryId} data-testid="autoprocess-row" className="flex gap-2 text-slate-300">
                <span className="text-emerald-400">✓</span>
                <span className="font-medium">{row.name}</span>
                <span className="text-slate-500">—</span>
                <span>{row.verdict}</span>
                <span className="text-slate-600">({row.source})</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="panel overflow-hidden">
          <div className="border-b border-slate-800 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-100">Inbox</h2>
            <p className="text-[11px] text-slate-500">{inquiries.length} seeded rental inquiries</p>
          </div>
          <ul className="max-h-[70vh] divide-y divide-slate-800 overflow-auto">
            {inquiries.map((inquiry) => {
              const isProcessed = Boolean(state.processed[inquiry.id]);
              const active = inquiry.id === selected.id;
              return (
                <li key={inquiry.id}>
                  <button
                    data-testid="inquiry-item"
                    onClick={() => setSelectedId(inquiry.id)}
                    className={`w-full px-4 py-3 text-left transition ${
                      active ? "bg-slate-800/80" : "hover:bg-slate-800/40"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium text-slate-100">{inquiry.from}</span>
                      <span
                        data-testid="inquiry-status"
                        data-status={isProcessed ? "processed" : "unprocessed"}
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wide ${
                          isProcessed
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-slate-700/60 text-slate-400"
                        }`}
                      >
                        {isProcessed ? "processed" : "unprocessed"}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">{inquiry.subject}</p>
                    <p data-testid="inquiry-received" className="mt-1 text-[11px] text-slate-600">
                      {inquiry.receivedAt}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="space-y-4">
          <section className="panel p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 data-testid="email-subject" className="text-sm font-semibold text-slate-100">
                  {selected.subject}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {selected.from} &lt;{selected.fromEmail}&gt; · {selected.receivedAt}
                </p>
              </div>
              <button
                data-testid="process-btn"
                className="btn-primary"
                disabled={busyId !== null}
                onClick={handleProcess}
              >
                {busyId === selected.id ? "Processing…" : result ? "Re-process Inquiry" : "Process Inquiry"}
              </button>
            </div>
            <pre
              data-testid="email-body"
              className="mt-3 whitespace-pre-wrap border-t border-slate-800 pt-3 font-sans text-sm leading-relaxed text-slate-300"
            >
              {selected.body}
            </pre>
            {mounted && !byok ? (
              <p data-testid="byok-hint" className="mt-3 text-xs text-amber-300/90">
                {BYOK_HINT}
              </p>
            ) : null}
          </section>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              {result && draft ? (
                <ResultPanel
                  inquiry={selected}
                  result={result}
                  drafts={draft}
                  slots={proposedSlots}
                  selectedSlotId={selectedSlot[selected.id] ?? null}
                  jsonOpen={jsonOpenFor === selected.id}
                  sentEmail={Boolean(sent[selected.id]?.email)}
                  sentSms={Boolean(sent[selected.id]?.sms)}
                  bookedSlotLabel={sent[selected.id]?.slot ?? null}
                  onDraftChange={patchDraft}
                  onSelectSlot={(slotId) => setSelectedSlot((prev) => ({ ...prev, [selected.id]: slotId }))}
                  onToggleJson={() => setJsonOpenFor((prev) => (prev === selected.id ? null : selected.id))}
                  onSendEmail={handleSendEmail}
                  onSendSms={handleSendSms}
                  onBookSlot={handleBookSlot}
                />
              ) : (
                <div className="panel p-6 text-sm text-slate-400">
                  Click <span className="text-slate-200">Process Inquiry</span> to run the pass for{" "}
                  {selected.from}: extracted fields, a screening verdict with reasons, an email draft, an SMS
                  draft and three showing slots.
                </div>
              )}
            </div>
            <ListingCard />
          </div>
        </div>
      </div>
    </div>
  );
}
