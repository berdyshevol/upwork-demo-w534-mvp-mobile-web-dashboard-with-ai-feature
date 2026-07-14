"use client";

import { useEffect, useState } from "react";
import { Button, Card, Input, Label, Select } from "@/components/ui";
import {
  clearByok,
  loadByok,
  saveByok,
  PROVIDER_LABELS,
  PROVIDER_MODELS,
} from "@/lib/llm";

type UiProvider = keyof typeof PROVIDER_MODELS;

const PROVIDERS = Object.keys(PROVIDER_MODELS) as UiProvider[];

export default function SettingsPage() {
  const [provider, setProvider] = useState<UiProvider>("anthropic");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(PROVIDER_MODELS.anthropic[0]);
  const [status, setStatus] = useState<"idle" | "saved" | "cleared">("idle");

  useEffect(() => {
    const existing = loadByok();
    if (existing && (PROVIDERS as string[]).includes(existing.provider)) {
      const p = existing.provider as UiProvider;
      setProvider(p);
      setApiKey(existing.apiKey);
      setModel(
        PROVIDER_MODELS[p].includes(existing.model)
          ? existing.model
          : PROVIDER_MODELS[p][0]
      );
    }
  }, []);

  function handleProviderChange(next: UiProvider) {
    setProvider(next);
    setModel(PROVIDER_MODELS[next][0]);
    setStatus("idle");
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveByok({ provider, apiKey, model });
    setStatus("saved");
  }

  function handleClear() {
    clearByok();
    setApiKey("");
    setProvider("anthropic");
    setModel(PROVIDER_MODELS.anthropic[0]);
    setStatus("cleared");
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <p className="mt-1 text-sm text-slate-600">
        Bring your own key: pick a provider, paste your API key and choose a
        model. The key is stored only in your browser&apos;s localStorage and
        every AI call goes directly from your browser to the provider — this
        demo never sees or proxies your key.
      </p>
      <form onSubmit={handleSave} className="mt-6">
        <Card className="space-y-4 p-6">
          <div>
            <Label htmlFor="provider">Provider</Label>
            <Select
              id="provider"
              value={provider}
              onChange={(e) =>
                handleProviderChange(e.target.value as UiProvider)
              }
            >
              {PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  {PROVIDER_LABELS[p]}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="api-key">{PROVIDER_LABELS[provider]} API key</Label>
            <Input
              id="api-key"
              type="password"
              placeholder={
                provider === "anthropic"
                  ? "sk-ant-…"
                  : provider === "openai"
                    ? "sk-…"
                    : "AIza…"
              }
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                setStatus("idle");
              }}
            />
          </div>
          <div>
            <Label htmlFor="model">Model</Label>
            <Select
              id="model"
              value={model}
              onChange={(e) => {
                setModel(e.target.value);
                setStatus("idle");
              }}
            >
              {PROVIDER_MODELS[provider].map((m, index) => (
                <option key={m} value={m}>
                  {m}
                  {index === 0 ? " (default)" : ""}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit">Save</Button>
            <Button type="button" variant="secondary" onClick={handleClear}>
              Clear
            </Button>
            {status === "saved" && (
              <span className="text-sm text-emerald-700">
                Saved to this browser.
              </span>
            )}
            {status === "cleared" && (
              <span className="text-sm text-slate-600">
                Key removed from this browser.
              </span>
            )}
          </div>
        </Card>
      </form>
    </div>
  );
}
