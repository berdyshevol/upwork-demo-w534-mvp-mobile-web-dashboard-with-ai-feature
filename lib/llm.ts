import { generateText } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

export type Provider = "anthropic" | "openai" | "google" | "mock";

export type ByokConfig = {
  provider: Provider;
  apiKey: string;
  model: string;
};

export const BYOK_STORAGE_KEY = "byok";

export const PROVIDER_LABELS: Record<"anthropic" | "openai" | "google", string> =
  {
    anthropic: "Anthropic",
    openai: "OpenAI",
    google: "Google",
  };

// First entry of each list is the default model for that provider.
export const PROVIDER_MODELS: Record<"anthropic" | "openai" | "google", string[]> =
  {
    anthropic: ["claude-haiku-4-5", "claude-sonnet-4-6", "claude-opus-4-7"],
    openai: ["gpt-4o-mini", "gpt-4o", "o1-mini"],
    google: ["gemini-2.0-flash", "gemini-2.5-pro"],
  };

export function loadByok(): ByokConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BYOK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ByokConfig>;
    if (
      typeof parsed?.provider !== "string" ||
      typeof parsed?.apiKey !== "string" ||
      typeof parsed?.model !== "string" ||
      parsed.apiKey.length === 0
    ) {
      return null;
    }
    return parsed as ByokConfig;
  } catch {
    return null;
  }
}

export function saveByok(config: ByokConfig): void {
  window.localStorage.setItem(BYOK_STORAGE_KEY, JSON.stringify(config));
}

export function clearByok(): void {
  window.localStorage.removeItem(BYOK_STORAGE_KEY);
}

// The visitor's key is used directly from the browser so the call bills their
// account, never the demo host's. No key ever touches this app's server.
function modelFor(config: ByokConfig) {
  switch (config.provider) {
    case "anthropic":
      return createAnthropic({
        apiKey: config.apiKey,
        headers: { "anthropic-dangerous-direct-browser-access": "true" },
      })(config.model);
    case "openai":
      return createOpenAI({ apiKey: config.apiKey })(config.model);
    case "google":
      return createGoogleGenerativeAI({ apiKey: config.apiKey })(config.model);
    default:
      throw new Error(`Unsupported provider: ${config.provider}`);
  }
}

export async function summarize(
  text: string,
  config: ByokConfig
): Promise<string> {
  if (config.provider === "mock") {
    const words = text.trim().split(/\s+/);
    const preview = words.slice(0, 12).join(" ");
    return `Mock summary: ${preview}${words.length > 12 ? "…" : ""} — ${words.length} words condensed to one line.`;
  }
  const { text: summary } = await generateText({
    model: modelFor(config),
    system:
      "You are a concise assistant. Summarize the user's text in 2-3 short sentences, keeping concrete facts.",
    prompt: text,
  });
  return summary;
}
