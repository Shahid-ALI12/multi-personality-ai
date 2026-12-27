# Database Schema - Multi-Personality AI

## v0.1 status

**No database is used in v0.1.** The MVP is stateless: personas live in `lib/personalities.ts`, conversations live in the browser only. This is a documented MVP decision, with the full target schema below.

## Target: Supabase (PostgreSQL + pgvector)

### Planned tables

```sql
-- (Phase 3) Profiles mirror Supabase auth.users
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  preferred_language text default 'en',
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

-- (Phase 3) Persona configs move from code to DB; code keeps validation
create table public.personalities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  display_name text not null,
  category text not null,
  description text not null,
  config jsonb not null,                -- full PersonalityConfig JSON
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- (Phase 3) Conversations and messages
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  personality_slug text not null,
  title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  provider text,
  model text,
  prompt_tokens integer,
  completion_tokens integer,
  created_at timestamptz not null default now()
);
create index messages_conversation_idx on public.messages (conversation_id, created_at);

-- (Phase 4) Usage and error monitoring
create table public.usage_events (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id),
  provider text not null,
  model text,
  prompt_tokens integer default 0,
  completion_tokens integer default 0,
  ok boolean not null default true,
  error_code text,
  created_at timestamptz not null default now()
);

-- (Phase 5) RAG documents + pgvector chunks
create extension if not exists vector;

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  source_url text,
  content text not null,
  created_at timestamptz not null default now()
);

create table public.document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  chunk_index integer not null,
  content text not null,
  embedding vector(1536) not null
);
create index document_chunks_embedding_idx
  on public.document_chunks using ivfflat (embedding vector_cosine_ops);
```

### Row Level Security (Phase 3)

- `profiles`: user can select/update own row; admin operations via service key.
- `conversations` / `messages`: `user_id = auth.uid()` (owner only).
- `personalities`: public read where `is_active = true`; writes via service key only.
- `usage_events`: insert via service key; admin read only.
- `documents` / `document_chunks`: service key only (admin-managed corpus).

### Migration plan

1. Phase 3: `profiles`, `personalities`, `conversations`, `messages` + RLS.
2. Phase 4: `usage_events` + replace the in-memory rate limiter with persistent counters.
3. Phase 5: vector extension, `documents`, `document_chunks`, ingestion job.
