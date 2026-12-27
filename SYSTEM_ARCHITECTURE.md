# System Architecture - Multi-Personality AI (v0.1)

## 1. High-level diagram (MVP)

```
Browser (Next.js UI)
  |  POST /api/chat { personalityId, messages }
  v
Next.js API routes (Vercel serverless, Node runtime)
  |
  |-- Input validation (persona allow-list, message shape, size caps)
  |-- In-memory rate limiter (per instance)
  v
Personality Intelligence Engine (lib/personalities.ts)
  |  persona config + global guardrails -> system instruction
  v
AI Provider Abstraction (lib/ai-providers.ts)
  |  priority order, 30s timeout, automatic fallback
  |-- OpenAI-compatible  (env: OPENAI_API_KEY / OPENAI_BASE_URL)
  |-- Google Gemini      (env: GEMINI_API_KEY)
  +-- Anthropic          (env: ANTHROPIC_API_KEY)
  v
JSON response { reply, provider, model, usage, disclaimer }
```

## 2. Layers

| Layer | Location | Responsibility |
| --- | --- | --- |
| Presentation | app/, components/ | Pages, chat UI, transparency banners |
| Application API | app/api/* | HTTP contract, validation, rate limiting, orchestration |
| Domain | lib/personalities.ts | Persona definitions, guardrails, disclosure text |
| Integration | lib/ai-providers.ts | Provider adapters, timeouts, fallback, usage extraction |
| Data | - (Phase 3: Supabase) | Conversations, messages, usage events, documents/pgvector |

## 3. Chat request flow

1. Client posts `personalityId` + message history to `/api/chat`.
2. Route validates: known persona, 1-30 messages, up to 6000 chars each, last message from user.
3. Rate limiter: 20 requests/min/IP per instance (MVP limitation, documented).
4. Engine builds system instruction = persona.systemInstructions + global guardrails.
5. Provider abstraction tries configured providers in priority order; failures are recorded and the next provider is attempted.
6. Success returns `{reply, provider, model, usage, disclaimer}`; total failure returns 502; no provider configured returns 503 with a setup hint.

## 4. Error strategy

| Case | HTTP | Code |
| --- | --- | --- |
| Bad JSON | 400 | INVALID_JSON |
| Unknown persona | 400 | INVALID_PERSONALITY |
| Invalid messages | 400 | INVALID_MESSAGES |
| Rate limited | 429 | RATE_LIMITED |
| No provider configured | 503 | NO_AI_PROVIDER_CONFIGURED |
| All providers failed | 502 | GENERATION_FAILED |

## 5. Phase 3+ target architecture

- Supabase Postgres + RLS for users, conversations, messages, usage events (see DATABASE_SCHEMA.md).
- SSE streaming from the chat route once provider streaming is enabled.
- RAG service: ingestion pipeline, chunking, embeddings, pgvector similarity search, citation validation before response assembly.
- Admin console (role-gated) writing to the same personalities table the engine reads; config moves from code to database, code stays the validator.

## 6. Deployment topology

- Vercel: Next.js app + API routes (serverless functions, Node runtime).
- Secrets: Vercel environment variables only.
- Phase 3: Supabase project (Postgres + Auth + Storage) connected via server-side keys.
