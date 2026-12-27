/**
 * Shared type definitions for Multi-Personality AI.
 * Keep this file dependency-free so both server and client code can use it.
 */

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface PersonalityConfig {
  id: string;
  displayName: string;
  tagline: string;
  description: string;
  category: string;
  /** Single-letter monogram shown in the UI (e.g. "I", "S", "M"). */
  icon: string;
  /** UI accent color key: emerald | sky | amber */
  accentColor: string;
  communicationTraits: string[];
  explanationStyle: string;
  knowledgeDomains: string[];
  systemInstructions: string;
  transparencyDisclosure: string;
  preferredLanguages: string[];
  knowledgeSources: string[];
  guardrails: string[];
}

export interface TokenUsage {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
}

export interface ChatSuccessResponse {
  reply: string;
  personalityId: string;
  provider: string;
  model: string;
  usage?: TokenUsage;
  disclaimer: string;
}

export interface ChatErrorResponse {
  error: string;
  code: string;
  hint?: string;
}

export interface ProviderStatus {
  id: string;
  label: string;
  configured: boolean;
}
