# API Documentation - Multi-Personality AI v0.1

Base URL (local): http://localhost:3000
Base URL (Vercel): https://your-project.vercel.app (your deployed domain)

Auth: none in v0.1 (public MVP). Auth arrives in Phase 3 (Supabase JWT).

## GET /api/health

Returns service status and which AI providers are configured. Never returns keys.

Response 200:

```json
{
  "status": "ok",
  "service": "multi-personality-ai",
  "version": "0.1.0",
  "providers": [
    { "id": "openai", "label": "OpenAI-compatible", "configured": true },
    { "id": "gemini", "label": "Google Gemini", "configured": false },
    { "id": "anthropic", "label": "Anthropic Claude", "configured": false }
  ],
  "timestamp": "2026-12-27T00:00:00.000Z"
}
```

## GET /api/personalities

Returns all personas with public fields plus the platform disclosure.

Response 200 (abridged):

```json
{
  "personalities": [
    {
      "id": "islamic-scholar",
      "displayName": "Islamic Scholar Persona",
      "tagline": "Calm, reference-based religious education...",
      "description": "An AI-generated educational character...",
      "category": "Religious Education",
      "icon": "I",
      "accentColor": "emerald",
      "communicationTraits": ["..."],
      "knowledgeDomains": ["..."],
      "preferredLanguages": ["English", "Urdu", "Roman Urdu"],
      "transparencyDisclosure": "..."
    }
  ],
  "disclaimer": "All personalities on this platform are AI-generated..."
}
```

## POST /api/chat

Request:

```json
{
  "personalityId": "islamic-scholar",
  "messages": [
    { "role": "user", "content": "What does patience (sabr) mean in Islam?" }
  ]
}
```

Rules:

- `personalityId`: one of `islamic-scholar`, `scientist-thinker`, `business-mentor`
- `messages`: 1-30 items; each `content` 1-6000 chars; roles `user` or `assistant`; last item must be from the `user`

Response 200:

```json
{
  "reply": "Assalamu Alaikum. Patience (sabr) in Islam means...",
  "personalityId": "islamic-scholar",
  "provider": "openai",
  "model": "gpt-4o-mini",
  "usage": { "promptTokens": 123, "completionTokens": 200, "totalTokens": 323 },
  "disclaimer": "All personalities on this platform are AI-generated..."
}
```

Errors:

| HTTP | Code | Meaning |
| --- | --- | --- |
| 400 | INVALID_JSON | Body is not valid JSON |
| 400 | INVALID_PERSONALITY | Unknown or missing personalityId |
| 400 | INVALID_MESSAGES | messages violate the rules above |
| 429 | RATE_LIMITED | More than 20 requests/min/IP (per instance, MVP) |
| 503 | NO_AI_PROVIDER_CONFIGURED | No provider key set in the environment |
| 502 | GENERATION_FAILED | All configured providers failed |

Planned endpoints (Phase 3+): `POST /api/auth/*`, `GET/POST /api/conversations`, `GET /api/conversations/:id/messages`, `POST /api/admin/personalities`, `GET /api/admin/usage`.
