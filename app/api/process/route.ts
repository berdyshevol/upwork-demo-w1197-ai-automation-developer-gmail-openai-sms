import { NextResponse } from "next/server";
import { pickSlots, renderEmailBody, renderSms } from "@/lib/drafts";
import { extractionSchema, processRequestSchema, type ProcessResult } from "@/lib/schema";
import { screen } from "@/lib/screening";
import { fallbackExtractions, getInquiry, listing } from "@/lib/seed";

export const runtime = "nodejs";

/**
 * Server-only step of the pipeline. It never calls an LLM and never needs a key:
 * the visitor's browser does the AI pass with their own key and posts the
 * extraction here, where it is validated, screened and turned into slots and
 * final drafts. An absent or malformed extraction falls back to the seeded
 * result for that inquiry, so every field stays populated (FR13).
 */
export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
  }

  const parsedRequest = processRequestSchema.safeParse(payload);
  if (!parsedRequest.success) {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const { inquiryId, extraction, bookedSlotIds = [], source = "fallback" } = parsedRequest.data;
  const inquiry = getInquiry(inquiryId);
  if (!inquiry) {
    return NextResponse.json({ error: `Unknown inquiry: ${inquiryId}` }, { status: 404 });
  }

  const validated = extraction ? extractionSchema.safeParse(extraction) : null;
  const usedAi = source === "ai" && validated?.success === true;
  const resolved = usedAi && validated?.success ? validated.data : fallbackExtractions[inquiryId];

  if (!resolved) {
    return NextResponse.json({ error: `No seeded fallback for ${inquiryId}` }, { status: 500 });
  }

  const slots = pickSlots(bookedSlotIds);

  const result: ProcessResult = {
    inquiryId,
    source: usedAi ? "ai" : "fallback",
    generatedAt: new Date().toISOString(),
    prospect: resolved.prospect,
    screening: screen(resolved.prospect, listing),
    emailDraft: {
      subject: resolved.emailDraft.subject,
      body: renderEmailBody(resolved.emailDraft.body, slots),
    },
    smsDraft: renderSms(resolved.smsDraft, slots),
    proposedSlotIds: slots.map((s) => s.id),
  };

  return NextResponse.json(result);
}
