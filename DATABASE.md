# DATABASE.md — Skema PostgreSQL Standar & Seed Data

Dokumen ini berisi skema SQL PostgreSQL murni (tanpa ketergantungan `auth.users` atau RLS khusus Supabase) sehingga dapat dijalankan di PostgreSQL lokal (Docker) maupun dikelola melalui Supabase Studio sebagai *DB Manager*.

---

## 1. Skema SQL PostgreSQL (`0001_init.sql`)

```sql
-- Aktifkan ekstensi UUID
create extension if not exists "pgcrypto";

-- ==========================================
-- 1. ENUM TYPES
-- ==========================================
create type public.plan_tier as enum ('FREE', 'PLUS');
create type public.video_level as enum ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');
create type public.mastery_status as enum ('NEW', 'LEARNING', 'MASTERED');

-- ==========================================
-- 2. USERS & SESSIONS (Google OAuth via NextAuth)
-- ==========================================
create table public.users (
  id uuid primary key default gen_random_uuid(),
  email varchar(255) unique not null,
  name varchar(120),
  avatar_url text,
  plan_tier public.plan_tier not null default 'FREE',
  plan_expires_at timestamptz,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  total_points int not null default 0,
  last_active_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- NextAuth database sessions (gunakan strategy database, bukan JWT session).
create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  session_token text unique not null,
  user_id uuid not null references public.users(id) on delete cascade,
  expires timestamptz not null
);

create index idx_sessions_user_id on public.sessions (user_id);

-- Pemetaan akun Google ke user aplikasi untuk adapter NextAuth.
create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type varchar(50) not null,
  provider varchar(50) not null,
  provider_account_id varchar(255) not null,
  refresh_token text,
  access_token text,
  expires_at bigint,
  token_type varchar(50),
  scope text,
  id_token text,
  session_state text,
  unique (provider, provider_account_id)
);

create index idx_accounts_user_id on public.accounts (user_id);

-- Token verifikasi digunakan oleh adapter NextAuth bila diperlukan.
create table public.verification_tokens (
  identifier text not null,
  token text not null unique,
  expires timestamptz not null,
  primary key (identifier, token)
);

-- ==========================================
-- 3. VIDEOS, SUBTITLES & COLLECTIONS
-- ==========================================
create table public.videos (
  id uuid primary key default gen_random_uuid(),
  youtube_id varchar(16) unique not null,
  title text not null,
  channel_name text not null,
  thumbnail_url text not null,
  duration_sec int not null default 0,
  level public.video_level not null default 'BEGINNER',
  is_curated boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_videos_curated on public.videos (is_curated, level);

create table public.video_subtitles (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null unique references public.videos(id) on delete cascade,
  segments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table public.user_collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  last_position_sec int not null default 0,
  is_completed boolean not null default false,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, video_id)
);

create index idx_user_collections_recent on public.user_collections (user_id, updated_at desc);

-- ==========================================
-- 4. DICTIONARY & USER VOCABULARIES (SRS)
-- ==========================================
create table public.dictionary_entries (
  word varchar(100) primary key,
  lemma varchar(100),
  ipa varchar(100),
  pos varchar(50),
  definitions_id jsonb not null default '[]'::jsonb,
  audio_url text,
  created_at timestamptz not null default now()
);

create table public.user_vocabularies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  word varchar(100) not null references public.dictionary_entries(word) on delete restrict,
  source_video_id uuid references public.videos(id) on delete set null,
  context_sentence text,
  mastery_status public.mastery_status not null default 'NEW',
  ease_factor double precision not null default 2.5,
  interval_days int not null default 0,
  repetitions int not null default 0,
  next_review_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, word)
);

create index idx_user_vocab_review on public.user_vocabularies (user_id, next_review_at);

-- ==========================================
-- 5. GRAMMAR & POINT LOGS
-- ==========================================
create table public.grammar_topics (
  id uuid primary key default gen_random_uuid(),
  slug varchar(120) unique not null,
  title text not null,
  level public.video_level not null default 'BEGINNER',
  content_md text not null,
  quiz_json jsonb not null default '[]'::jsonb,
  sort_order int not null default 0
);

create table public.user_grammar_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  topic_id uuid not null references public.grammar_topics(id) on delete cascade,
  score int not null default 0,
  completed_at timestamptz not null default now(),
  unique (user_id, topic_id)
);

create table public.point_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  action_type varchar(50) not null,
  points int not null,
  created_at timestamptz not null default now()
);

create index idx_point_logs_user_date on public.point_logs (user_id, created_at desc);
```

---

## 2. Keamanan & Otorisasi

Autentikasi menggunakan **Google OAuth melalui NextAuth** dengan adapter PostgreSQL/Drizzle dan strategi sesi database. Tabel `users`, `accounts`, `sessions`, dan `verification_tokens` adalah tabel adapter NextAuth; sesuaikan nama/tipe kolom dengan adapter yang dipilih. Simpan kredensial Google di environment (`AUTH_GOOGLE_ID` dan `AUTH_GOOGLE_SECRET`), bukan di database atau source code. `password_hash` tidak digunakan.

Karena skema ini menggunakan **PostgreSQL standar** (tanpa RLS Supabase), seluruh kontrol akses dilakukan di **Next.js API Route Handlers**:
- Endpoint privat wajib memverifikasi sesi user (`getCurrentUser()`) dan menambahkan kondisi `WHERE user_id = $1` pada setiap query.
- Query publik (seperti `GET /api/leaderboard`) hanya boleh memilih kolom non-sensitif (`id`, `name`, `avatar_url`, `plan_tier`, `total_points`, `current_streak`) tanpa `email` maupun token akun OAuth.

---

## 3. Contoh Seed Data Awal

```sql
insert into public.videos (youtube_id, title, channel_name, thumbnail_url, duration_sec, level, is_curated)
values
  ('example0001', 'How to introduce yourself: Easy English Conversations', 'BBC Learning English', 'https://i.ytimg.com/vi/example0001/hqdefault.jpg', 158, 'BEGINNER', true),
  ('example0002', 'Saying where you are from: Easy English Conversations', 'BBC Learning English', 'https://i.ytimg.com/vi/example0002/hqdefault.jpg', 303, 'BEGINNER', true);

insert into public.dictionary_entries (word, lemma, ipa, pos, definitions_id)
values
  ('example', 'example', '/ɪɡˈzæm.pəl/', 'noun', '[{"meaning": "contoh, teladan", "example_en": "Can you give me an example?", "example_id": "Bisakah kamu memberiku sebuah contoh?"}]'::jsonb);

insert into public.grammar_topics (slug, title, level, content_md, sort_order)
values
  ('present-simple-vs-continuous', 'Present Simple vs Present Continuous', 'BEGINNER', 'Gunakan **Present Simple** untuk kebiasaan harian dan **Present Continuous** untuk aksi yang sedang berlangsung sekarang.', 1);
```
