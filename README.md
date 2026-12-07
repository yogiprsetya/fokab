# README.md — Panduan Setup Local-First (Next.js + PostgreSQL)

Aplikasi belajar bahasa Inggris dari video YouTube dengan subtitle bilingual, kamus klik-kata interaktif, *flashcard* (SM-2), dan modul grammar.

---

## 1. Prasyarat Sistem

Pastikan perangkat lokal Anda sudah terpasang:
- **Node.js** versi `20.x` atau lebih baru
- **npm** / **pnpm**
- **Docker Desktop** (atau PostgreSQL lokal terinstal langsung)

---

## 2. Langkah Menjalankan di Lokal (*Local-First*)

### Langkah 1: Instalasi Dependensi
```bash
npm install
```

### Langkah 2: Jalankan PostgreSQL Lokal
Nyalakan container PostgreSQL lokal menggunakan Docker Compose:
```bash
docker compose up -d
```
*(Contoh `docker-compose.yml` menggunakan image `postgres:16-alpine` pada port `5432` dengan database `engki_local`.)*

### Langkah 3: Konfigurasi Environment Variables
Salin `.env.example` menjadi `.env.local`:
```bash
cp .env.example .env.local
```
Isi variabel berikut:
```env
# PostgreSQL Local (ganti ke connection string Supabase jika ingin connect ke DB Manager Supabase)
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/engki_local

# Auth JWT Secret (buat string acak minimal 32 karakter)
JWT_SECRET=ganti_dengan_random_secret_minimal_32_karakter

# Opsional: API Terjemahan / Kamus / AI
OPENAI_API_KEY=
GOOGLE_TRANSLATE_API_KEY=
```

### Langkah 4: Push Skema Database & Jalankan Seed Data
```bash
npx drizzle-kit push
npx tsx src/db/seed.ts
```

### Langkah 5: Jalankan Aplikasi Next.js
```bash
npm run dev
```
Buka [http://localhost:3000](https://www.google.com/search?q=http%3A%2F%2Flocalhost%3A3000) di browser.

---

## 3. Menghubungkan ke Supabase sebagai DB Manager

Karena aplikasi ini menggunakan **PostgreSQL standar** via `DATABASE_URL`:
- Anda tetap bisa memakai **Supabase Studio** sebagai *DB Manager* untuk melihat tabel, menjalankan SQL, dan memantau data.
- Cukup salin *Connection String* (Transaction/Session Pooler atau Direct Connection) dari dashboard PostgreSQL/Supabase Anda ke `DATABASE_URL` di `.env.local`, lalu jalankan `npx drizzle-kit push` dan `npx tsx src/db/seed.ts`.

---

## 4. Perintah Harian yang Sering Dipakai

| Perintah | Fungsi |
| :--- | :--- |
| `docker compose up -d` | Jalankan PostgreSQL lokal |
| `docker compose down` | Hentikan PostgreSQL lokal |
| `npx drizzle-kit push` | Sinkronkan perubahan `src/db/schema.ts` ke database |
| `npx drizzle-kit studio` | Buka GUI database lokal bawaan Drizzle di browser |
| `npm run lint && npx tsc --noEmit` | Cek error lint dan TypeScript sebelum commit |
