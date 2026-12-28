# Changelog

Format based on Keep a Changelog. Versioning: SemVer.

## [0.1.1] - 2026-12-28

### Fixed

- Gemini adapter: retired `gemini-1.5-flash` default (HTTP 404 "not found for API version v1beta" for current API keys) replaced with an auto-detecting model chain: `gemini-flash-latest` → `gemini-3.8-flash` → `gemini-3.6-flash` → `gemini-2.5-flash`; `GEMINI_MODEL` overrides the first candidate and the last working model is cached per instance
- Empty Gemini responses now surface `finishReason` / `promptFeedback.blockReason` instead of a generic error

### Changed

- `POST /api/chat` 502 responses now include a short provider error `hint` (e.g. HTTP status and API error text, no secrets) and the chat UI displays it for easier debugging

## [0.1.0] - 2026-12-27

### Added

- Next.js App Router + TypeScript MVP: home, personalities and chat pages
- Personality Intelligence Engine config layer: 3 AI-generated educational personas with traits, explanation style, knowledge domains, system instructions, guardrails and transparency disclosures
- Global ethics guardrails: no impersonation, no voice/identity cloning, precise citations or honest uncertainty
- AI provider abstraction with OpenAI-compatible / Google Gemini / Anthropic adapters and automatic fallback
- REST API: `GET /api/health`, `GET /api/personalities`, `POST /api/chat`
- Input validation and per-instance in-memory rate limiting (documented limitation)
- Transparent AI labeling in UI and API responses
- Documentation set: README, PRD, SYSTEM_ARCHITECTURE, DATABASE_SCHEMA, API_DOCUMENTATION, DEVELOPMENT_ROADMAP, SECURITY, ENVIRONMENT_SETUP, CHANGELOG

### Known limitations

- No accounts and no persisted history (Phase 3)
- No streaming responses (Phase 2)
- No RAG / citation validation (Phase 5)
- Rate limiting is per-instance memory only (Phase 4)
- Chat requires at least one provider API key; otherwise an honest 503 is returned
