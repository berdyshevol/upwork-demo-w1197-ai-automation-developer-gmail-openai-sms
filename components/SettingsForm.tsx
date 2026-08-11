"use client";

import { useEffect, useState } from "react";
import { BYOK_STORAGE_KEY, PROVIDERS, modelsFor, readByok } from "@/lib/llm";

export function SettingsForm() {
  const [provider, setProvider] = useState<string>(PROVIDERS[0].id);
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState<string>(PROVIDERS[0].models[0]);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    const saved = readByok();
    if (!saved) return;
    setProvider(saved.provider);
    setApiKey(saved.apiKey);
    setModel(saved.model);
  }, []);

  const models = modelsFor(provider);
  const providerLabel = PROVIDERS.find((p) => p.id === provider)?.label ?? provider;

  function handleProviderChange(next: string) {
    setProvider(next);
    setModel(modelsFor(next)[0]);
    setStatus(null);
  }

  function handleSave() {
    window.localStorage.setItem(
      BYOK_STORAGE_KEY,
      JSON.stringify({ provider, apiKey: apiKey.trim(), model })
    );
    setStatus(
      apiKey.trim()
        ? `Saved. ${providerLabel} · ${model} will run the next inquiry you process.`
        : "Saved, but the key is empty — the workspace stays in fallback mode."
    );
  }

  function handleClear() {
    window.localStorage.removeItem(BYOK_STORAGE_KEY);
    setApiKey("");
    setStatus("Cleared. The workspace is back to seeded fallback results.");
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-50">Settings — bring your own key</h1>
        <p className="mt-1 text-sm text-slate-400">
          The AI pass runs in your browser with your own key, sent straight to the provider. This app has no
          server-side key and never sees, logs or stores yours — it lives in this browser&apos;s localStorage
          under <code className="rounded bg-slate-800 px-1 text-xs">byok</code> and nowhere else.
        </p>
      </div>

      <div className="panel space-y-4 p-5">
        <div>
          <label className="label block" htmlFor="provider">
            Provider
          </label>
          <select
            id="provider"
            data-testid="provider-select"
            className="field mt-1"
            value={provider}
            onChange={(e) => handleProviderChange(e.target.value)}
          >
            {PROVIDERS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label block" data-testid="apikey-label" htmlFor="apikey">
            {providerLabel} API key
          </label>
          <input
            id="apikey"
            data-testid="apikey-input"
            type="password"
            autoComplete="off"
            spellCheck={false}
            placeholder={`Paste your ${providerLabel} key`}
            className="field mt-1 font-mono"
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value);
              setStatus(null);
            }}
          />
        </div>

        <div>
          <label className="label block" htmlFor="model">
            Model
          </label>
          <select
            id="model"
            data-testid="model-select"
            className="field mt-1"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          >
            {models.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button data-testid="save-btn" className="btn-primary" onClick={handleSave}>
            Save
          </button>
          <button data-testid="clear-btn" className="btn-secondary" onClick={handleClear}>
            Clear
          </button>
          {status ? (
            <span data-testid="settings-status" className="text-xs text-slate-400">
              {status}
            </span>
          ) : null}
        </div>
      </div>

      <div className="panel p-5 text-sm text-slate-400">
        <h2 className="text-sm font-semibold text-slate-200">Without a key</h2>
        <p className="mt-1">
          Everything except the live model call still works. The workspace shows a fallback banner and serves a
          seeded pre-generated pass for each inquiry, so screening, drafts, slots and the activity log stay
          fully populated for evaluation.
        </p>
      </div>
    </div>
  );
}
