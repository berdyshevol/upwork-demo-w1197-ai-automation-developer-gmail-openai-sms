# LeaseBot — AI Leasing Assistant (Demo)

## Live demo

https://upwork-demo-w1197-ai-automation-dev.vercel.app


A working demo of an AI leasing assistant: it takes a raw rental inquiry email, understands it, drafts a
compliant reply plus a short SMS, pre-screens the prospect against the listing criteria, and proposes showing
slots — in one automated pass, with a visible activity log.

## What it demonstrates

- **One AI pass per inquiry** returning a strict JSON contract — extracted prospect fields, an email draft and
  an SMS draft — validated with Zod before anything reaches the UI.
- **Deterministic screening on top of the AI extraction.** The model reads; named rules decide. Every
  `qualified` / `needs-info` / `disqualified` verdict comes with the specific reasons behind it (income vs. the
  3× rent standard, pet weight vs. the 40 lb limit, bedrooms, move-in date vs. availability), so a leasing agent
  can argue with a reason instead of a black box.
- **Grounded drafting.** Replies answer the prospect's actual questions using only facts from the seeded
  listing record — no invented amenities, prices or policies.
- **SMS discipline.** Drafts are clamped to 320 characters with a live counter; over-limit text blocks the send.
- **Slot proposals.** Exactly 3 showing times picked from a seeded calendar, skipping anything already booked —
  including slots booked earlier in the same session.
- **Simulated integrations, labelled as such.** Gmail, Whippy and Google Calendar sends are simulated in memory
  and every surface carries a "Simulated" badge. Nothing leaves the browser.
- **The machine-readable contract, on screen.** A collapsible JSON panel shows the exact structured object that
  would feed downstream automation.
- **Batch mode.** "Auto-process all" runs the remaining inquiries sequentially with per-item progress.

## Screens

| Route | Purpose |
|---|---|
| `/` | Inbox + detail workspace: inquiry list, prospect card, verdict, drafts, slots, JSON panel |
| `/activity` | Full activity log of simulated email / SMS / calendar actions |
| `/settings` | Bring-your-own-key: provider, API key, model |
| `/api/process` | Server route: Zod validation, screening, slot selection, seeded fallback (never calls an LLM, never needs a key) |

## Bring your own key

The demo runs fully **without any key** — that is the default state. Every inquiry then serves a seeded
pre-generated pass, so screening, drafts, slots and the log stay fully populated for evaluation, and a fallback
banner says so.

To see a live model instead, open **Settings** and pick a provider (Anthropic / OpenAI / Google), paste your own
API key and choose a model. The call is made through the Vercel AI SDK **from your browser straight to the
provider**, so:

- this app has no server-side API key and no `*_API_KEY` environment variable;
- your key is stored only in your own browser's `localStorage` under the `byok` key;
- nothing is billed to anyone but you, and the key never reaches this app's server.

## Data

Everything is seeded fixtures in `lib/seed.ts`: one listing with its criteria, 7 rental inquiries, ~10
availability slots, and one pre-generated fallback result per inquiry. Results, bookings and the activity log
live in React state only — a hard refresh clears them, which the UI states out loud. There is no database, no
auth and no real inbox, phone number or calendar connection.

## Run locally

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

Build and test:

```bash
pnpm build
pnpm exec playwright install --with-deps chromium   # once
pnpm test           # Playwright acceptance suite, stubs the LLM — no API key needed
```

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Zod · Vercel AI SDK (`ai`, `@ai-sdk/anthropic`,
`@ai-sdk/openai`, `@ai-sdk/google`) · Playwright.
