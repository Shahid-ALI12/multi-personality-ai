import { NextResponse } from "next/server";
import {
  generateWithFallback,
  isAnyProviderConfigured,
  NoProviderConfiguredError,
  ProviderError,
} from "@/lib/ai-providers";
import { getPersonality, PERSONALITIES, PLATFORM_DISCLOSURE } from "@/lib/personalities";
import type { ChatMessage } from "@/lib/types";

export const runtime = "nodejs";

const MAX_MESSAGES = 30;
const MAX_CONTENT_LENGTH = 6000;
const RATE_LIMIT_REQUESTS = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;

/**
 * Simple in-memory rate limiter (per server instance).
 * NOTE: In serverless / multi-instance deployments this is per-instance only;
 * a persistent store is planned for Phase 4 (see SECURITY.md and roadmap).
 */
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (rateBuckets.get(ip) ?? []).filter((t) => t > windowStart);
  if (timestamps.length >= RATE_LIMIT_REQUESTS) {
    rateBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  // Crude cleanup to bound memory usage.
  if (rateBuckets.size > 5000) {
    for (const [key, ts] of rateBuckets) {
      if (ts.every((t) => t <= windowStart)) rateBuckets.delete(key);
    }
  }
  return false;
}

function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

function parseMessages(raw: unknown): ChatMessage[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_MESSAGES) return null;
  const out: ChatMessage[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") return null;
    const { role, content } = item as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    if (content.trim().length === 0 || content.length > MAX_CONTENT_LENGTH) return null;
    out.push({ role, content });
  }
  // The last message must come from the user so there is something to answer.
  if (out[out.length - 1].role !== "user") return null;
  return out;
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON.", code: "INVALID_JSON" },
      { status: 400 },
    );
  }

  const { personalityId, messages } = (body ?? {}) as {
    personalityId?: unknown;
    messages?: unknown;
  };

  const personality = typeof personalityId === "string" ? getPersonality(personalityId) : undefined;
  if (!personality) {
    return NextResponse.json(
      {
        error: "Unknown or missing personalityId.",
        code: "INVALID_PERSONALITY",
        hint: `Valid ids: ${PERSONALITIES.map((p) => p.id).join(", ")}`,
      },
      { status: 400 },
    );
  }

  const parsed = parseMessages(messages);
  if (!parsed) {
    return NextResponse.json(
      {
        error: `messages must be a non-empty array of up to ${MAX_MESSAGES} {role, content} items (role: user|assistant, content 1-${MAX_CONTENT_LENGTH} chars), ending with a user message.`,
        code: "INVALID_MESSAGES",
      },
      { status: 400 },
    );
  }

  if (isRateLimited(getClientIp(req))) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again.", code: "RATE_LIMITED" },
      { status: 429 },
    );
  }

  if (!isAnyProviderConfigured()) {
    return NextResponse.json(
      {
        error: "No AI provider is configured on the server.",
        code: "NO_AI_PROVIDER_CONFIGURED",
        hint: "Set OPENAI_API_KEY (or GEMINI_API_KEY / ANTHROPIC_API_KEY) in the environment, then redeploy. See ENVIRONMENT_SETUP.md.",
      },
      { status: 503 },
    );
  }

  try {
    const result = await generateWithFallback({ personality, messages: parsed });
    return NextResponse.json({
      reply: result.text,
      personalityId: personality.id,
      provider: result.providerId,
      model: result.model,
      usage: result.usage,
      disclaimer: PLATFORM_DISCLOSURE,
    });
  } catch (error) {
    if (error instanceof NoProviderConfiguredError) {
      return NextResponse.json(
        { error: error.message, code: "NO_AI_PROVIDER_CONFIGURED" },
        { status: 503 },
      );
    }
    const detail =
      error instanceof ProviderError
        ? [error.reason, error.detail].filter(Boolean).join(" — ").slice(0, 300)
        : "Unexpected server error.";
    console.error("[chat] generation failed:", error);
    return NextResponse.json(
      {
        error: "AI generation failed. Please try again.",
        code: "GENERATION_FAILED",
        hint: detail,
      },
      { status: 502 },
    );
  }
}
