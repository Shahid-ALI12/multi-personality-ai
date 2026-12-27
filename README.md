# Multi-Personality AI - One Platform, Multiple Perspectives

**Three AI-generated educational personalities. One question. Multiple perspectives.**

| Persona | Focus | Style |
| --- | --- | --- |
| Islamic Scholar Persona | Religious education | Calm, reference-based, respectful - inspired by publicly documented styles of well-known dawah communicators |
| Scientist & Thinker Persona | Science & critical thinking | Evidence-first, honest about uncertainty |
| Business & Software Mentor Persona | Startups, products, code | Direct, structured, practical |

## Ethics statement (read this first)

- Every personality on this platform is an **AI-generated educational character**.
- Personas are **inspired by publicly documented communication styles** of well-known public communicators. They are **not** those people, never claim to be them, and no real person endorses this platform.
- **No voice cloning. No identity cloning. No impersonation.**
- Style never overrides facts: personas must cite sources precisely and say openly when they are unsure.

## Status: MVP v0.1

Implemented:

- Next.js (App Router) + TypeScript web app: home, personalities and chat pages
- Personality Intelligence Engine: config-driven personas (traits, explanation style, knowledge domains, system instructions, guardrails, transparency disclosure)
- AI provider abstraction: OpenAI-compatible, Google Gemini, Anthropic - with automatic provider fallback
- REST API: `GET /api/health`, `GET /api/personalities`, `POST /api/chat`
- Strict input validation, per-instance in-memory rate limiting
- Transparent AI labeling in the UI and in every API response
- Full documentation set (9 documents)

Not implemented yet (honest list):

- User accounts, login, chat history persistence (Supabase) - Phase 3
- Streaming (SSE) responses - Phase 2
- RAG with pgvector, source attribution and citation validation - Phase 5
- Admin dashboard, analytics, user management - Phase 6
- Persistent rate limiting and abuse detection - Phase 4

The chat produces real AI replies once at least one provider API key is configured. Without a key, the app still builds and runs, and `/api/chat` returns an honest `503 NO_AI_PROVIDER_CONFIGURED` response - no fake or mocked responses.

## Quick start (local)

```bash
git clone https://github.com/Shahid-ALI12/multi-personality-ai.git
cd multi-personality-ai
npm install
cp .env.example .env.local
# edit .env.local and add at least one AI provider key
npm run dev
# open http://localhost:3000
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `OPENAI_API_KEY` | one of the three | OpenAI or any OpenAI-compatible API |
| `GEMINI_API_KEY` | one of the three | Google Gemini |
| `ANTHROPIC_API_KEY` | one of the three | Anthropic Claude |
| `OPENAI_BASE_URL` | optional | Custom OpenAI-compatible endpoint |
| `OPENAI_MODEL` / `GEMINI_MODEL` / `ANTHROPIC_MODEL` | optional | Model overrides |
| `AI_PROVIDER_PRIORITY` | optional | Provider order, default `openai,gemini,anthropic` |
| Supabase variables | not yet used | Reserved for Phase 3 |

Keys are read **server-side only** and are never exposed to the browser.

## Deploy to Vercel

1. Repository is on GitHub (this repo).
2. On [vercel.com](https://vercel.com): **Add New - Project - Import** `Shahid-ALI12/multi-personality-ai`.
3. Framework preset: **Next.js** (auto-detected). No custom build config needed.
4. Add environment variables (`OPENAI_API_KEY` or `GEMINI_API_KEY`, etc.).
5. Deploy, then verify `GET /api/health` returns `{"status":"ok"}`.

## Project structure

```
app/                    # Next.js App Router pages and API routes
  api/health/           #   GET  health + provider status (no secrets)
  api/personalities/    #   GET  persona list + disclosure
  api/chat/             #   POST chat (validation, rate limit, fallback)
  chat/                 #   Chat page (client chat window)
  personalities/        #   Persona browsing page
components/             # Navbar, Footer, DisclaimerBanner, PersonalityCard, ChatWindow
lib/
  personalities.ts      # Personality Intelligence Engine (config layer)
  ai-providers.ts       # Provider abstraction + fallback logic
  types.ts              # Shared TypeScript types
```

## Documentation

1. [PRD.md](./PRD.md) - product requirements
2. [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) - system design
3. [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) - current state + planned schema
4. [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) - endpoint reference
5. [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md) - 9-phase plan
6. [SECURITY.md](./SECURITY.md) - security and abuse prevention
7. [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md) - local and Vercel setup
8. [CHANGELOG.md](./CHANGELOG.md) - release history

## License

Private project. All rights reserved until a license is chosen.
