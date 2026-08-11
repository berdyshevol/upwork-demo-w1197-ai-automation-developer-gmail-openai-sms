"use client";

import { useMemo } from "react";
import { formatIsoDate, money } from "@/lib/format";
import { SMS_LIMIT, type ProcessResult, type Verdict } from "@/lib/schema";
import type { AvailabilitySlot, Inquiry } from "@/lib/seed";
import { SimulatedBadge } from "./SimulatedBadge";

const VERDICT_STYLES: Record<Verdict, string> = {
  qualified: "border-emerald-500/50 bg-emerald-500/10 text-emerald-300",
  "needs-info": "border-amber-500/50 bg-amber-500/10 text-amber-300",
  disqualified: "border-rose-500/50 bg-rose-500/10 text-rose-300",
};

const SEVERITY_MARK: Record<string, string> = {
  blocker: "✕",
  gap: "?",
  pass: "✓",
};

const SEVERITY_STYLE: Record<string, string> = {
  blocker: "text-rose-400",
  gap: "text-amber-400",
  pass: "text-emerald-400",
};

export type Drafts = { subject: string; body: string; sms: string };

type Props = {
  inquiry: Inquiry;
  result: ProcessResult;
  drafts: Drafts;
  slots: AvailabilitySlot[];
  selectedSlotId: string | null;
  jsonOpen: boolean;
  sentEmail: boolean;
  sentSms: boolean;
  bookedSlotLabel: string | null;
  onDraftChange: (patch: Partial<Drafts>) => void;
  onSelectSlot: (slotId: string) => void;
  onToggleJson: () => void;
  onSendEmail: () => void;
  onSendSms: () => void;
  onBookSlot: () => void;
};

export function ResultPanel(props: Props) {
  const { inquiry, result, drafts, slots, selectedSlotId, jsonOpen } = props;
  const { prospect, screening } = result;

  const smsLength = drafts.sms.length;
  const overLimit = smsLength > SMS_LIMIT;

  const incomeText = useMemo(() => {
    if (prospect.monthlyIncomeUsd == null) return "not stated";
    const stated = prospect.incomeStatedAs ? ` — stated as ${prospect.incomeStatedAs}` : "";
    return `${money(prospect.monthlyIncomeUsd)}/mo${stated}`;
  }, [prospect.monthlyIncomeUsd, prospect.incomeStatedAs]);

  return (
    <section data-testid="result-panel" className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-sm font-semibold text-slate-100">AI pass result</h2>
        <span
          data-testid="result-source"
          className={`rounded-full border px-2.5 py-1 text-[11px] ${
            result.source === "ai"
              ? "border-sky-500/50 bg-sky-500/10 text-sky-300"
              : "border-slate-600 bg-slate-800 text-slate-300"
          }`}
        >
          {result.source === "ai" ? "Live AI result" : "Fallback result (seeded)"}
        </span>
        <button data-testid="json-toggle" onClick={props.onToggleJson} className="btn-secondary !py-1 text-xs">
          {jsonOpen ? "Hide structured JSON" : "Show structured JSON"}
        </button>
      </div>

      {jsonOpen ? (
        <pre
          data-testid="json-body"
          className="max-h-96 overflow-auto rounded-md border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-slate-300"
        >
          {JSON.stringify(result, null, 2)}
        </pre>
      ) : null}

      {/* FR4 — extracted prospect fields */}
      <div className="panel p-4">
        <h3 className="text-sm font-semibold text-slate-100">Prospect</h3>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-xs sm:grid-cols-3">
          <Field testId="field-name" label="Name" value={prospect.name} />
          <Field testId="field-phone" label="Phone" value={prospect.phone} />
          <Field testId="field-email" label="Email" value={prospect.email} />
          <Field
            testId="field-movein"
            label="Desired move-in"
            value={prospect.moveInDate ? formatIsoDate(prospect.moveInDate) : null}
          />
          <Field
            testId="field-bedrooms"
            label="Bedrooms wanted"
            value={prospect.bedroomsWanted == null ? null : `${prospect.bedroomsWanted} bedrooms`}
          />
          <Field
            testId="field-pets"
            label="Pets"
            value={
              prospect.pets.hasPets == null
                ? null
                : prospect.pets.hasPets
                  ? (prospect.pets.description ?? "Has pets, details not stated")
                  : "No pets"
            }
          />
          <Field testId="field-income" label="Stated income" value={incomeText === "not stated" ? null : incomeText} />
        </dl>
        {prospect.questions.length > 0 ? (
          <div className="mt-3 border-t border-slate-800 pt-3">
            <span className="label">Questions asked</span>
            <ul className="mt-1 space-y-1 text-xs text-slate-300">
              {prospect.questions.map((q) => (
                <li key={q}>— {q}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {/* FR5 — screening verdict + reasons */}
      <div className="panel p-4">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold text-slate-100">Screening</h3>
          <span
            data-testid="verdict"
            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${VERDICT_STYLES[screening.verdict]}`}
          >
            {screening.verdict}
          </span>
        </div>
        <ul data-testid="reasons" className="mt-3 space-y-2 text-xs">
          {screening.reasons.map((reason) => (
            <li key={reason.code} data-testid="reason" data-severity={reason.severity} className="flex gap-2">
              <span className={`font-mono ${SEVERITY_STYLE[reason.severity]}`}>{SEVERITY_MARK[reason.severity]}</span>
              <span className="text-slate-300">{reason.text}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* FR6 / FR9 — drafted email reply */}
      <div className="panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-100">Drafted email reply</h3>
          <SimulatedBadge />
        </div>
        <label className="label mt-3 block" htmlFor="draft-subject">
          Subject
        </label>
        <input
          id="draft-subject"
          data-testid="email-draft-subject"
          className="field mt-1"
          value={drafts.subject}
          onChange={(e) => props.onDraftChange({ subject: e.target.value })}
        />
        <label className="label mt-3 block" htmlFor="draft-body">
          Body — editable before sending
        </label>
        <textarea
          id="draft-body"
          data-testid="email-draft-body"
          rows={14}
          className="field mt-1 font-mono text-[12px] leading-relaxed"
          value={drafts.body}
          onChange={(e) => props.onDraftChange({ body: e.target.value })}
        />
        <div className="mt-3 flex items-center gap-3">
          <button data-testid="send-email-btn" className="btn-primary" onClick={props.onSendEmail}>
            Send Email
          </button>
          {props.sentEmail ? <span className="text-xs text-emerald-400">Simulated send logged</span> : null}
        </div>
      </div>

      {/* FR7 / FR9 — drafted SMS */}
      <div className="panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-100">Drafted SMS</h3>
          <span
            data-testid="sms-charcount"
            className={`font-mono text-xs ${overLimit ? "text-rose-400" : "text-slate-400"}`}
          >
            {smsLength} / {SMS_LIMIT}
          </span>
        </div>
        <textarea
          data-testid="sms-draft"
          rows={4}
          className="field mt-3 font-mono text-[12px] leading-relaxed"
          value={drafts.sms}
          onChange={(e) => props.onDraftChange({ sms: e.target.value })}
        />
        {overLimit ? (
          <p data-testid="sms-overlimit" className="mt-2 text-xs text-rose-400">
            Over the {SMS_LIMIT} character limit by {smsLength - SMS_LIMIT} — trim it before sending.
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            data-testid="send-sms-btn"
            className="btn-primary"
            disabled={overLimit || smsLength === 0 || !prospect.phone}
            onClick={props.onSendSms}
          >
            Send SMS
          </button>
          {!prospect.phone ? (
            <span className="text-xs text-slate-500">No phone number in the inquiry — nothing to text.</span>
          ) : null}
          {props.sentSms ? <span className="text-xs text-emerald-400">Simulated send logged</span> : null}
        </div>
      </div>

      {/* FR8 — proposed showing slots */}
      <div className="panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-100">Proposed showing slots</h3>
          <span className="text-[11px] text-slate-500">3 picked from the seeded calendar, booked times excluded</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {slots.map((slot) => (
            <button
              key={slot.id}
              data-testid="slot-option"
              data-slot-id={slot.id}
              data-booked="false"
              aria-pressed={selectedSlotId === slot.id}
              onClick={() => props.onSelectSlot(slot.id)}
              className={`rounded-md border px-3 py-2 text-xs transition ${
                selectedSlotId === slot.id
                  ? "border-emerald-500 bg-emerald-500/10 text-emerald-200"
                  : "border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-500"
              }`}
            >
              {slot.label}
              <span className="ml-2 text-slate-500">{slot.durationMin} min</span>
            </button>
          ))}
          {slots.length === 0 ? (
            <p className="text-xs text-slate-500">Every seeded slot is booked — nothing left to propose.</p>
          ) : null}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            data-testid="book-slot-btn"
            className="btn-primary"
            disabled={!selectedSlotId}
            onClick={props.onBookSlot}
          >
            Book Slot
          </button>
          {props.bookedSlotLabel ? (
            <span className="text-xs text-emerald-400">Simulated booking: {props.bookedSlotLabel}</span>
          ) : null}
        </div>
      </div>

      <p className="text-xs text-slate-600">
        Result generated for {inquiry.from} at {result.generatedAt}. Nothing was sent to a real inbox, phone or
        calendar.
      </p>
    </section>
  );
}

function Field({ testId, label, value }: { testId: string; label: string; value: string | null }) {
  return (
    <div>
      <dt className="label">{label}</dt>
      <dd
        data-testid={testId}
        className={`mt-0.5 break-words ${value ? "text-slate-200" : "italic text-slate-500"}`}
      >
        {value ?? "not stated"}
      </dd>
    </div>
  );
}
