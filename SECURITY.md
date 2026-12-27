# Security - Multi-Personality AI

## Principles

1. Secrets server-side only.
2. Transparency is a security property (prevents impersonation harm).
3. Least privilege.
4. Honest failure - the product never fakes responses it cannot generate.

## Implemented (v0.1)

- API keys only in server environment variables; never shipped to the client; `/api/health` reports booleans only.
- Strict input validation on `/api/chat`: persona id allow-list, 1-30 messages, 6000 char cap per message, role checks, last message must be from the user.
- In-memory per-IP rate limit (20 requests/min per instance) - documented MVP limitation.
- No PII stored in v0.1 (stateless MVP).
- Prompt-injection surface reduced: personas have fixed system instructions; user content is passed as user-role messages only, never concatenated into the system instruction.
- Ethics guardrails encoded in every persona: no impersonation claims, no fatwas, no fabricated citations, refusal of harmful content.
- `.gitignore` blocks all `.env` files; only `.env.example` is committed.

## Planned

- Supabase Auth + Row Level Security (Phase 3)
- Persistent rate limiting + abuse heuristics (Phase 4)
- Error monitoring and alerting (Phase 4)
- Citation validation before display (Phase 5, RAG)
- Dependency audit in CI (Phase 4)

## Known limitations (honest)

- In-memory rate limiting resets per instance and cold start; real protection arrives in Phase 4.
- No CSRF risk currently (no cookies/auth); will be re-evaluated when sessions land.
- Provider outputs can still contain mistakes; personas are instructed to express uncertainty, and citation validation is planned with RAG.

## Reporting

Report security issues privately via GitHub Security Advisories on this repository.
