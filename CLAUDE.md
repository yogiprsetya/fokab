# CLAUDE.md — Panduan AI Coding Assistant (Engki Clone)

Dokumen ini adalah panduan utama bagi AI coding assistant (Claude Code, Cursor, Windsurf, dll.) saat membangun dan memodifikasi proyek ini. Patuhi seluruh aturan arsitektur, konvensi kode, dan batasan di bawah ini.

---

## 1. Gambaran Proyek & Tech Stack

Aplikasi ini adalah platform belajar bahasa Inggris berbasis video YouTube (terinspirasi dari `engki.app`) dengan subtitle bilingual (Inggris–Indonesia), kamus klik-kata interaktif, penyimpanan kosakata dengan *flashcard* (SM-2), modul grammar, dan leaderboard.

- **Framework:** Next.js (App Router, TypeScript strict) — Fullstack menggunakan API, Client Components, dan Route Handlers (`src/app/api/**/route.ts`).
- **Styling:** Tailwind CSS (mobile-first, mendukung light/dark mode).
- **Database:** PostgreSQL standar diakses via **Drizzle ORM** (`postgres` driver) melalui `DATABASE_URL`. (Supabase hanya digunakan sebagai *DB Manager / PostgreSQL Studio* bila diperlukan, tanpa Supabase SDK, Supabase Auth, ataupun RLS).
- **Autentikasi:** Session berbasis HTTP-only cookie JWT (Google OAuth) yang dikelola penuh di Next.js API Routes.
- **Mode Pengembangan:** **Local-First** menggunakan PostgreSQL lokal (Docker Compose) sebelum menghubungkan `DATABASE_URL` ke server/cloud.
- **Video Player:** YouTube IFrame Player API (dilarang keras mengunduh, meng-host ulang, atau melakukan scraping berkas video).

---

## 2. Struktur Direktori Standar

```text
app/
├── (auth)/login/page.tsx             # Halaman login & daftar akun
├── (main)/
│   ├── page.tsx                      # Beranda (Aksi cepat, Rekomendasi, Leaderboard)
│   ├── collection/page.tsx           # Koleksi video pengguna
│   ├── vocabulary/page.tsx           # Daftar kosakata & mode Flashcard
│   ├── grammar/page.tsx              # Daftar & detail topik Grammar
│   └── watch/[videoId]/page.tsx      # Pemutar video + subtitle bilingual + kamus
└── api/                              # Next.js API Route Handlers
    ├── auth/                         # login, register, logout, me
    ├── home/route.ts
    ├── videos/import/route.ts
    ├── videos/[id]/route.ts
    ├── collections/[videoId]/progress/route.ts
    ├── dictionary/lookup/route.ts
    ├── vocabulary/route.ts
    ├── vocabulary/review-queue/route.ts
    ├── vocabulary/[id]/review/route.ts
    └── leaderboard/route.ts
components/
├── ui/                               # Komponen atomik (Button, Badge, Modal, BottomSheet)
├── player/                           # YouTubePlayer, BilingualTranscript, DictionaryPopover
├── vocabulary/                       # VocabList, FlashcardSession
└── layout/                           # Header, BottomNav, Footer
db/
├── index.ts                          # Koneksi Drizzle + postgres.js (`DATABASE_URL`)
├── schema.ts                         # Skema tabel PostgreSQL (Drizzle)
└── seed.ts                           # Data awal (video kurasi & topik grammar)
lib/
├── auth.ts                           # Sign/verify JWT cookie & helper `getCurrentUser()`
├── youtube.ts                        # Ekstraksi videoId, metadata, & caption fetcher
├── srs.ts                            # Algoritma Spaced Repetition (SM-2)
└── points.ts                         # Kalkulasi poin & daily streak
drizzle/                              # File SQL migrasi yang dihasilkan Drizzle Kit
```

---

## 3. Perintah Penting (Local-First Workflow)

- **Push/migrasi skema ke PostgreSQL:** `npx drizzle-kit push` (atau `npx drizzle-kit migrate`)
- **Jalankan seed data awal:** `npx tsx src/db/seed.ts`
- **Buka Drizzle Studio (opsional):** `npx drizzle-kit studio`
- **Jalankan Next.js dev server:** `npm run dev`
- **Typecheck & Lint sebelum selesai tugas:** `npm run lint && npx tsc --noEmit`

---

## 4. Aturan Arsitektur & Konvensi Kode

### 4.1 Database & Keamanan API
1. **Otorisasi di Level API Route:** Karena tidak memakai RLS, setiap endpoint privat (`/api/videos/import`, `/api/collections/**`, `/api/vocabulary/**`) **wajib** memanggil `getCurrentUser()` dari `lib/auth.ts` di awal handler dan memfilter query berdasarkan `eq(table.userId, user.id)`.
2. **Jangan Bocorkan Data Sensitif:** Pada query publik seperti leaderboard (`users`), selalu gunakan explicit `.select({ id: users.id, name: users.name, ... })` tanpa menyertakan `email` atau `passwordHash`.
3. **Validasi Input:** Gunakan `zod` di setiap API Route Handler untuk memvalidasi `req.json()` dan query parameters. Kembalikan format JSON error yang konsisten: `{ error: string, code?: string }`.

### 4.2 Pemutar Video & Subtitle
1. **Jangan blokir UI saat YouTube Player belum siap:** Bungkus inisialisasi `YT.Player` dengan *state readiness* yang bersih dan bersihkan *interval polling* waktu (`getCurrentTime()`) saat komponen unmount.
2. **Tokenisasi Kata Subtitle:** Pecah teks Inggris menjadi token kata dan tanda baca secara terpisah agar tanda baca (koma, titik, tanda tanya) tidak ikut terkirim ke API kamus saat kata diklik.
3. **Cache Subtitle Global:** Sebelum memanggil layanan transkrip/terjemahan eksternal di `POST /api/videos/import`, selalu cek tabel `videos` berdasarkan `youtube_id`. Jika sudah ada, langsung tautkan ke `user_collections`.

### 4.3 Gaya Kode & UI
- Gunakan TypeScript *strict*; hindari `any`.
- Pisahkan logika bisnis murni (algoritma SM-2 di `lib/srs.ts`, parser URL YouTube di `lib/youtube.ts`) agar mudah diuji secara independen.
- Gunakan Server Component secara default; tambahkan `'use client'` hanya pada komponen yang membutuhkan interaktivitas (Player, Popover Kamus, Flashcard, Filter).
- Semua teks antarmuka pengguna menggunakan **Bahasa Indonesia** yang natural dan ringkas.

---

## 5. Larangan Keras (*Guardrails*)

- **JANGAN** menginstal `@supabase/supabase-js` atau SDK Supabase apa pun; koneksi database harus murni PostgreSQL melalui `DATABASE_URL` dan Drizzle ORM.
- **JANGAN** membuat endpoint atau skrip yang mengunduh berkas `.mp4`/`.webm` dari YouTube.
- **JANGAN** membuat query `user_collections` atau `user_vocabularies` tanpa filter `userId` dari sesi yang terautentikasi.
- **JANGAN** hardcode kredensial database atau `JWT_SECRET`; selalu baca dari `.env.local`.
- **JANGAN** membuat commit, akan melalui human review
