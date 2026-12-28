/**
 * AI provider abstraction layer (MVP v0.1).
 *
 * - Supports OpenAI-compatible APIs, Google Gemini and Anthropic.
 * - Automatic fallback: if the first configured provider fails, the next one is tried.
 * - API keys are read from environment variables on the server only and are
 *   never returned to the browser (see SECURITY.md).
 * - Streaming responses are planned for Phase 2 (see DEVELOPMENT_ROADMAP.md);
 *   v0.1 returns complete JSON responses.
 */

import { GLOBAL_GUARDRAILS } from "./personalities";
import type {
  ChatMessage,
  PersonalityConfig,
  ProviderStatus,
  TokenUsage,
} from "./types";

export interface ProviderGenerateParams {
  personality: PersonalityConfig;
  messages: ChatMessage[];
}

export interface ProviderResult {
  text: string;
  model: string;
  providerId: string;
  usage?: TokenUsage;
}

export class ProviderError extends Error {
  constructor(
    public readonly providerId: string,
    public readonly reason: string,
    public readonly detail?: string,
  ) {
    super(`[${providerId}] ${reason}${detail ? `: ${detail}` : ""}`);
    this.name = "ProviderError";
  }
}

export class NoProviderConfiguredError extends Error {
  constructor() {
    super("No AI provider is configured. Set OPENAI_API_KEY, GEMINI_API_KEY or ANTHROPIC_API_KEY.");
    this.name = "NoProviderConfiguredError";
  }
}

const REQUEST_TIMEOUT_MS = 30_000;

interface ProviderAdapter {
  id: string;
  label: string;
  isConfigured(): boolean;
  generate(params: ProviderGenerateParams): Promise<ProviderResult>;
}

function buildSystemInstruction(personality: PersonalityConfig): string {
  return [
    personality.systemInstructions,
    "",
    "Global rules (always apply):",
    ...GLOBAL_GUARDRAILS.map((rule, i) => `${i + 1}. ${rule}`),
  ].join("\n");
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function safeErrorText(res: Response): Promise<string> {
  try {
    return (await res.text()).slice(0, 300);
  } catch {
    return "";
  }
}

function openAiAdapter(): ProviderAdapter {
  return {
    id: "openai",
    label: "OpenAI-compatible",
    isConfigured: () => Boolean(process.env.OPENAI_API_KEY?.trim()),
    async generate({ personality, messages }: ProviderGenerateParams): Promise<ProviderResult> {
      const apiKey = process.env.OPENAI_API_KEY ?? "";
      const baseUrl = (process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1").replace(
        /\/+$/,
        "",
      );
      const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
      const res = await fetchWithTimeout(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          max_tokens: 1200,
          messages: [
            { role: "system", content: buildSystemInstruction(personality) },
            ...messages,
          ],
        }),
      });
      if (!res.ok) {
        throw new ProviderError("openai", `HTTP ${res.status}`, await safeErrorText(res));
      }
      const data = await res.json();
      const text: unknown = data?.choices?.[0]?.message?.content;
      if (typeof text !== "string" || text.length === 0) {
        throw new ProviderError("openai", "Empty or unexpected response shape");
      }
      return {
        text,
        model: typeof data?.model === "string" ? data.model : model,
        providerId: "openai",
        usage: {
          promptTokens: data?.usage?.prompt_tokens,
          completionTokens: data?.usage?.completion_tokens,
          totalTokens: data?.usage?.total_tokens,
        },
      };
    },
  };
}

/**
 * Google retires model ids over time (e.g. gemini-1.5-flash now returns
 * HTTP 404 "models/gemini-1.5-flash is not found for API version v1beta").
 * Instead of hard-coding a single id we probe a short chain of current ids
 * and remember the last working one per server instance. GEMINI_MODEL
 * overrides the first candidate but the chain still applies as a fallback.
 */
const DEFAULT_GEMINI_MODELS = [
  "gemini-flash-latest", // rolling alias, always maps to the current Flash model
  "gemini-3.8-flash", // stable
  "gemini-3.6-flash", // stable
  "gemini-2.5-flash", // deprecated, still served (auto-routes to Flash Lite)
];

let cachedGeminiModel: string | null = null;

function geminiModelCandidates(): string[] {
  const override = process.env.GEMINI_MODEL?.trim();
  const list = override ? [override, ...DEFAULT_GEMINI_MODELS] : [...DEFAULT_GEMINI_MODELS];
  if (cachedGeminiModel) list.unshift(cachedGeminiModel);
  return [...new Set(list)];
}

function isModelNotAvailableError(status: number, body: string): boolean {
  if (status === 404) return true;
  // Some endpoints answer 400 with a "not found/supported" wording.
  return status === 400 && /not found|not supported|not available/i.test(body);
}

function geminiAdapter(): ProviderAdapter {
  return {
    id: "gemini",
    label: "Google Gemini",
    isConfigured: () => Boolean(process.env.GEMINI_API_KEY?.trim()),
    async generate({ personality, messages }: ProviderGenerateParams): Promise<ProviderResult> {
      const apiKey = process.env.GEMINI_API_KEY ?? "";
      const requestBody = JSON.stringify({
        systemInstruction: { parts: [{ text: buildSystemInstruction(personality) }] },
        contents: messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        generationConfig: { temperature: 0.7, maxOutputTokens: 1200 },
      });

      const candidates = geminiModelCandidates();
      let lastStatus = 0;
      let lastBody = "";
      for (const model of candidates) {
        const res = await fetchWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            model,
          )}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            body: requestBody,
          },
        );
        if (!res.ok) {
          lastStatus = res.status;
          lastBody = await safeErrorText(res);
          // Retired / unavailable model id: silently try the next candidate.
          if (isModelNotAvailableError(lastStatus, lastBody)) continue;
          throw new ProviderError("gemini", `HTTP ${lastStatus}`, lastBody);
        }
        const data = await res.json();
        const parts: unknown = data?.candidates?.[0]?.content?.parts;
        const text = Array.isArray(parts)
          ? parts
              .map((p) =>
                p && typeof p === "object" && "text" in p ? String((p as { text: unknown }).text) : "",
              )
              .filter(Boolean)
              .join("\n")
          : "";
        if (text.length === 0) {
          const blockReason =
            (data?.promptFeedback?.blockReason as string | undefined) ??
            (data?.candidates?.[0]?.finishReason as string | undefined);
          throw new ProviderError(
            "gemini",
            "Empty or unexpected response shape",
            blockReason ? `finishReason/blockReason: ${blockReason}` : undefined,
          );
        }
        cachedGeminiModel = model; // reuse on subsequent requests of this instance
        return {
          text,
          model,
          providerId: "gemini",
          usage: {
            promptTokens: data?.usageMetadata?.promptTokenCount,
            completionTokens: data?.usageMetadata?.candidatesTokenCount,
            totalTokens: data?.usageMetadata?.totalTokenCount,
          },
        };
      }
      throw new ProviderError(
        "gemini",
        `HTTP ${lastStatus}`,
        `No Gemini model candidate worked (tried: ${candidates.join(", ")}). Last error: ${lastBody}`,
      );
    },
  };
}

function anthropicAdapter(): ProviderAdapter {
  return {
    id: "anthropic",
    label: "Anthropic Claude",
    isConfigured: () => Boolean(process.env.ANTHROPIC_API_KEY?.trim()),
    async generate({ personality, messages }: ProviderGenerateParams): Promise<ProviderResult> {
      const apiKey = process.env.ANTHROPIC_API_KEY ?? "";
      const model = process.env.ANTHROPIC_MODEL ?? "claude-3-5-haiku-20241022";
      const res = await fetchWithTimeout("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: 1200,
          temperature: 0.7,
          system: buildSystemInstruction(personality),
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      if (!res.ok) {
        throw new ProviderError("anthropic", `HTTP ${res.status}`, await safeErrorText(res));
      }
      const data = await res.json();
      const blocks: unknown = data?.content;
      const text = Array.isArray(blocks)
        ? blocks
            .map((b) =>
              b && typeof b === "object" && "text" in b ? String((b as { text: unknown }).text) : "",
            )
            .filter(Boolean)
            .join("\n")
        : "";
      if (text.length === 0) {
        throw new ProviderError("anthropic", "Empty or unexpected response shape");
      }
      return {
        text,
        model,
        providerId: "anthropic",
        usage: {
          promptTokens: data?.usage?.input_tokens,
          completionTokens: data?.usage?.output_tokens,
        },
      };
    },
  };
}

function allProviders(): ProviderAdapter[] {
  return [openAiAdapter(), geminiAdapter(), anthropicAdapter()];
}

function configuredProviders(): ProviderAdapter[] {
  const priority = (process.env.AI_PROVIDER_PRIORITY ?? "openai,gemini,anthropic")
    .split(",")
    .map((id) => id.trim().toLowerCase())
    .filter(Boolean);
  const all = allProviders();
  const byId = new Map(all.map((p) => [p.id, p]));
  const ordered: ProviderAdapter[] = [];
  for (const id of priority) {
    const provider = byId.get(id);
    if (provider && !ordered.includes(provider)) ordered.push(provider);
  }
  for (const provider of all) {
    if (!ordered.includes(provider)) ordered.push(provider);
  }
  return ordered.filter((p) => p.isConfigured());
}

export function isAnyProviderConfigured(): boolean {
  return configuredProviders().length > 0;
}

export function getProviderStatus(): ProviderStatus[] {
  return allProviders().map((p) => ({
    id: p.id,
    label: p.label,
    configured: p.isConfigured(),
  }));
}

export async function generateWithFallback(
  params: ProviderGenerateParams,
): Promise<ProviderResult> {
  const providers = configuredProviders();
  if (providers.length === 0) {
    throw new NoProviderConfiguredError();
  }
  const failures: string[] = [];
  for (const provider of providers) {
    try {
      return await provider.generate(params);
    } catch (error) {
      failures.push(error instanceof Error ? error.message : String(error));
    }
  }
  throw new ProviderError(
    "all-providers",
    "Every configured provider failed",
    failures.join(" | "),
  );
}
