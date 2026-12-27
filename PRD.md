# PRD - Multi-Personality AI

Version: 0.1 (MVP) - Date: 2026-12-27 - Owner: Shahid Ali

## 1. Vision

One platform where the same question can be explored from three different, clearly-labeled AI perspectives: religious education, scientific thinking, and business/technology mentorship. The platform makes AI personalities transparent by design instead of pretending real people are talking.

## 2. Problem

- People get single-angle answers from a single chatbot.
- Public communicators' styles are educational and recognizable, but AI products often blur the line between "inspired by a style" and "pretending to be a person".
- There is no mainstream platform offering multi-persona answers with strict transparency and source discipline.

## 3. Target users

1. Students and lifelong learners who want the same topic explained from multiple angles.
2. Urdu/English speaking audiences seeking respectful religious education (with references) - clearly labeled as AI.
3. Founders and developers who want practical, structured guidance.

## 4. Product principles

1. Transparency first - every persona is labeled AI-generated, in the UI and in API responses.
2. Style never overrides facts - citations must be precise or honestly uncertain.
3. Privacy by default - no account required for MVP chat; keys server-side only.
4. No impersonation - no voice/identity cloning; no claims of endorsement by real people.
5. Honest engineering - the product never fakes responses it cannot generate.

## 5. Functional requirements

| ID | Requirement | Phase | v0.1 status |
| --- | --- | --- | --- |
| F1 | 3 AI personalities with distinct, configurable style | 1 | Implemented (config layer) |
| F2 | Landing page + transparency notice | 1 | Implemented |
| F3 | Personality browsing page | 1 | Implemented |
| F4 | Chat UI: send + in-session history (regenerate/stop/copy in Phase 2) | 1-2 | Basic send/history implemented |
| F5 | Streaming responses (SSE) | 2 | Planned |
| F6 | Provider abstraction + fallback + usage tracking | 1-3 | Fallback implemented; persistent usage tracking planned (Phase 3) |
| F7 | Accounts (register/login/profile/settings) | 3 | Planned |
| F8 | Chat history persistence (Supabase) | 3 | Planned |
| F9 | RAG: document ingestion, pgvector, citations | 5 | Planned |
| F10 | Citation validation & source attribution | 5 | Planned |
| F11 | Admin: persona CRUD, provider configuration | 6 | Planned |
| F12 | Admin: usage/error monitoring, analytics | 6 | Planned |
| F13 | Persistent rate limiting, abuse protection | 4 | Planned (in-memory MVP only) |
| F14 | Multi-language answers (English/Urdu/Roman Urdu) | 2 | Instructed per persona; validation planned |

## 6. Non-functional requirements

- Performance: p95 API latency dominated by the AI provider; UI interactions under 100 ms.
- Security: see SECURITY.md; secrets never client-side.
- Reliability: provider fallback; honest 503 when no provider is configured.
- Accessibility: semantic HTML, keyboard-operable chat.

## 7. Success metrics (post-MVP)

- Chat success rate (2xx with non-empty reply) above 99%.
- Provider fallback activations below 5% of requests.
- Transparency notice visible on 100% of chat sessions (UI-always-on).

## 8. Out of scope for v1

- Voice output, avatar video, any biometric identity features.
- Claiming or implying endorsement by any real person.
- Fine-tuning models on any individual's recordings.

## 9. Documented assumptions

- MVP is public and account-free; abuse is controlled by rate limiting (in-memory for now).
- One shared model serves all personas; personality is defined by instructions (per spec: no separate model per persona unless technically justified).
- Supabase chosen for Phase 3+ (database, auth, storage) per stack preference.
