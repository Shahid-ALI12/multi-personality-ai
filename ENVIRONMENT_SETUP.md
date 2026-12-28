# Environment Setup - Multi-Personality AI

## 1. Local development

Prerequisites: Node.js 18.17+ and npm 9+.

```bash
git clone https://github.com/Shahid-ALI12/multi-personality-ai.git
cd multi-personality-ai
npm install
cp .env.example .env.local
npm run dev   # http://localhost:3000
```

## 2. Variables

| Variable | Required | Notes |
| --- | --- | --- |
| `OPENAI_API_KEY` | at least one provider | https://platform.openai.com/api-keys |
| `OPENAI_BASE_URL` | no | OpenRouter / self-hosted OpenAI-compatible gateways |
| `OPENAI_MODEL` | no | default `gpt-4o-mini` |
| `GEMINI_API_KEY` | at least one provider | https://aistudio.google.com/app/apikey |
| `GEMINI_MODEL` | no | optional override; empty = auto-detect (`gemini-flash-latest` → `gemini-3.8-flash` → `gemini-3.6-flash` fallback chain) |
| `ANTHROPIC_API_KEY` | at least one provider | https://console.anthropic.com/settings/keys |
| `ANTHROPIC_MODEL` | no | default `claude-3-5-haiku-20241022` |
| `AI_PROVIDER_PRIORITY` | no | default `openai,gemini,anthropic` |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` | no (Phase 3) | not used yet |

Never commit `.env.local`. Keys are server-side only.

## 3. Verify

1. Open http://localhost:3000 - home page loads with the three personas.
2. `GET /api/health` - check `providers[].configured` flags.
3. Chat page: with a key set, you get a real AI reply; without a key, the UI shows an honest "no provider configured" error (by design - no fake responses).

## 4. Deploy on Vercel

1. vercel.com - Add New - Project - Import `Shahid-ALI12/multi-personality-ai`.
2. Framework preset: Next.js (auto-detected).
3. Environment Variables: add provider key(s) for Production (and Preview if wanted).
4. Deploy.
5. Verify: open the live URL and call `/api/health` on the live domain.

> Note: after changing environment variables in the Vercel dashboard you must
> trigger a redeploy (Deployments - Redeploy) for the new values to take effect.
