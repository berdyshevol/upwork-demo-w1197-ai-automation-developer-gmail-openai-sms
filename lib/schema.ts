import { z } from "zod";

/**
 * The machine-readable contract one AI pass must return. Everything downstream
 * (screening, slot picks, the simulated sends) is computed from this shape, so
 * it is validated with Zod before anything touches the UI.
 */
export const petsSchema = z.object({
  hasPets: z.boolean().nullable(),
  description: z.string().nullable(),
  maxWeightLbs: z.number().nullable(),
});

export const prospectSchema = z.object({
  name: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  moveInDate: z.string().nullable(),
  bedroomsWanted: z.number().int().nullable(),
  pets: petsSchema,
  monthlyIncomeUsd: z.number().nullable(),
  incomeStatedAs: z.string().nullable(),
  questions: z.array(z.string()),
});

export const extractionSchema = z.object({
  prospect: prospectSchema,
  emailDraft: z.object({
    subject: z.string(),
    body: z.string(),
  }),
  smsDraft: z.string(),
});

export const processRequestSchema = z.object({
  inquiryId: z.string(),
  extraction: extractionSchema.nullable().optional(),
  bookedSlotIds: z.array(z.string()).optional(),
  source: z.enum(["ai", "fallback"]).optional(),
});

export type Prospect = z.infer<typeof prospectSchema>;
export type Extraction = z.infer<typeof extractionSchema>;

export type Severity = "blocker" | "gap" | "pass";
export type Verdict = "qualified" | "needs-info" | "disqualified";

export type Reason = {
  code: "income" | "pets" | "bedrooms" | "moveIn";
  severity: Severity;
  text: string;
};

export type Screening = {
  verdict: Verdict;
  reasons: Reason[];
};

/** Ephemeral, per-session. Never persisted server-side. */
export type ProcessResult = {
  inquiryId: string;
  source: "ai" | "fallback";
  generatedAt: string;
  prospect: Prospect;
  screening: Screening;
  emailDraft: { subject: string; body: string };
  smsDraft: string;
  proposedSlotIds: string[];
};

export const SMS_LIMIT = 320;
