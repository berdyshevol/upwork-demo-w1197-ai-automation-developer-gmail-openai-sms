"use client";

import { extractionSchema, type Extraction } from "./schema";
import { fallbackExtractions, listing, type Inquiry } from "./seed";

export const BYOK_STORAGE_KEY = "byok";

export type ProviderId = "anthropic" | "openai" | "google" | "mock";

export type ByokConfig = {
  provider: ProviderId;
  apiKey: string;
  model: string;
};

export const PROVIDERS: { id: Exclude<ProviderId, "mock">; label: string; models: string[] }[] = [
  { id: "anthropic", label: "Anthropic", models: ["claude-haiku-4-5", "claude-sonnet-4-6", "claude-opus-4-7"] },
  { id: "openai", label: "OpenAI", models: ["gpt-4o-mini", "gpt-4o", "o1-mini"] },
  { id: "google", label: "Google", models: ["gemini-2.0-flash", "gemini-2.5-pro"] },
];

export function modelsFor(provider: string): string[] {
  return PROVIDERS.find((p) => p.id === provider)?.models ?? ["mock"];
}

export function readByok(): ByokConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BYOK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ByokConfig>;
    if (!parsed?.provider || !parsed?.apiKey) return null;
    return {
      provider: parsed.provider as ProviderId,
      apiKey: parsed.apiKey,
      model: parsed.model || modelsFor(parsed.provider)[0],
    };
  } catch {
    return null;
  }
}

/**
 * Resolves the visitor's saved config to an AI SDK model. Each provider factory
 * is created with the visitor's own key in their own browser, so the request
 * goes straight to the provider and this app's server never sees the key.
 */
async function resolveModel(config: ByokConfig) {
  switch (config.provider) {
    case "anthropic": {
      const { createAnthropic } = await import("@ai-sdk/anthropic");
      return createAnthropic({
        apiKey: config.apiKey,
        // Anthropic requires this opt-in for direct browser calls.
        headers: { "anthropic-dangerous-direct-browser-access": "true" },
      })(config.model);
    }
    case "openai": {
      const { createOpenAI } = await import("@ai-sdk/openai");
      return createOpenAI({ apiKey: config.apiKey })(config.model);
    }
    case "google": {
      const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
      return createGoogleGenerativeAI({ apiKey: config.apiKey })(config.model);
    }
    default:
      throw new Error(`Unsupported provider: ${config.provider}`);
  }
}

function buildPrompt(inquiry: Inquiry): string {
  return [
    "You are a leasing assistant for a single rental listing. Read the inbound inquiry email and return the structured object.",
    "",
    "LISTING FACTS (the only facts you may state — never invent anything else):",
    JSON.stringify(listing, null, 2),
    "",
    "INBOUND EMAIL:",
    `From: ${inquiry.from} <${inquiry.fromEmail}>`,
    `Subject: ${inquiry.subject}`,
    `Received: ${inquiry.receivedAt}`,
    "",
    inquiry.body,
    "",
    "RULES:",
    "- Extract only what the email actually states. Use null for anything the prospect did not say; never guess.",
    "- moveInDate must be yyyy-mm-dd. monthlyIncomeUsd must be a monthly number (divide an annual salary by 12).",
    "- pets.maxWeightLbs is the heaviest pet's weight in pounds, or null if the prospect gave no weight.",
    "- Write emailDraft.body as a reply that answers the prospect's specific questions using listing facts only. Do not state a screening decision as final.",
    "- Put the literal token {{SLOTS}} on its own line in emailDraft.body where showing times belong.",
    `- smsDraft must stay under 320 characters including the literal token {{SLOTS_SHORT}} where times belong.`,
    "- No placeholders like [name] or [address], and no emoji.",
  ].join("\n");
}

/**
 * Runs the single AI pass. Throws when there is no usable key so the caller can
 * fall back to the seeded result (FR13).
 */
export async function extractWithAi(inquiry: Inquiry, config: ByokConfig | null): Promise<Extraction> {
  if (!config?.apiKey) {
    throw new Error("no-key");
  }

  // Test/stub provider: deterministic canned response, no network, no key required.
  if (config.provider === "mock") {
    const canned = fallbackExtractions[inquiry.id];
    if (!canned) throw new Error(`No canned response for ${inquiry.id}`);
    return extractionSchema.parse(JSON.parse(JSON.stringify(canned)));
  }

  const { generateObject } = await import("ai");
  const model = await resolveModel(config);
  const { object } = await generateObject({
    model,
    schema: extractionSchema,
    prompt: buildPrompt(inquiry),
  });
  return object;
}
