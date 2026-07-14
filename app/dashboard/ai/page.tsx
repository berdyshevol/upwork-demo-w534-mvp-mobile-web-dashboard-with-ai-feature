"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Card, Label, Textarea } from "@/components/ui";
import {
  loadByok,
  summarize,
  PROVIDER_LABELS,
  type ByokConfig,
} from "@/lib/llm";

export default function AiSummarizerPage() {
  const [config, setConfig] = useState<ByokConfig | null>(null);
  const [ready, setReady] = useState(false);
  const [text, setText] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setConfig(loadByok());
    setReady(true);
  }, []);

  const hasKey = config !== null;
  const providerLabel =
    config && config.provider in PROVIDER_LABELS
      ? PROVIDER_LABELS[config.provider as keyof typeof PROVIDER_LABELS]
      : config?.provider;

  async function handleSummarize(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!config || !text.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      setResult(await summarize(text, config));
    } catch (err) {
      setError(
        err instanceof Error
          ? `The provider call failed: ${err.message}`
          : "The provider call failed. Check your API key in Settings."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold">AI Summarizer</h1>
      <p className="mt-1 text-sm text-slate-600">
        Paste any text — meeting notes, a long bio, a support thread — and get
        a short summary. The call goes straight from your browser to the
        provider using your own API key.
      </p>

      {ready && !hasKey && (
        <Card className="mt-4 border-amber-200 bg-amber-50 p-4">
          <p className="text-sm text-amber-900">
            Choose a provider and paste your API key in Settings to enable
            live AI.{" "}
            <Link href="/settings" className="font-medium underline">
              Open Settings
            </Link>
          </p>
        </Card>
      )}
      {ready && hasKey && (
        <p className="mt-4 text-sm text-emerald-700">
          Live AI enabled — {providerLabel} / {config?.model}. Your key stays
          in this browser&apos;s localStorage.
        </p>
      )}

      <form onSubmit={handleSummarize} className="mt-4">
        <Card className="p-4 sm:p-6">
          <Label htmlFor="source-text">Text to summarize</Label>
          <Textarea
            id="source-text"
            rows={8}
            placeholder="Paste the text you want condensed…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="mt-4 flex items-center gap-3">
            <Button
              type="submit"
              disabled={!hasKey || !text.trim() || loading}
            >
              {loading ? "Summarizing…" : "Summarize"}
            </Button>
            {loading && (
              <span className="text-sm text-slate-500">
                Calling the model…
              </span>
            )}
          </div>
        </Card>
      </form>

      {error && (
        <Card className="mt-4 border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-800">{error}</p>
        </Card>
      )}

      {result && (
        <Card className="mt-4 p-4 sm:p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Summary
          </h2>
          <p data-testid="summary-result" className="mt-2 text-slate-800">
            {result}
          </p>
        </Card>
      )}
    </div>
  );
}
