# DESIGN.md — Sistem Desain & Panduan UI/UX

Dokumen ini menjadi acuan visual dan interaksi agar seluruh halaman aplikasi terasa konsisten, bersih, ringan, dan nyaman digunakan untuk belajar setiap hari di perangkat seluler maupun desktop.

---

## 1. Prinsip Desain

1. **Tenang & Fokus (*Distraction-Free Learning*):** Saat menonton video atau membuka *flashcard*, antarmuka harus menyingkirkan elemen yang tidak perlu agar pengguna fokus pada audio, subtitle, dan kosakata.
2. **Mobile-First, Thumb-Friendly:** Sebagian besar interaksi terjadi di ponsel (mengetuk kata di subtitle, memilih jawaban flashcard). Target sentuh minimum adalah `44x44 px`.
3. **Progres Terlihat, Bukan Mengintimidasi:** Gunakan indikator mikro (*streak*, poin `Pt.`, jumlah kata siap latih) untuk memberi dorongan positif tanpa terasa berlebihan.

---

## 2. Palet Warna (Tailwind CSS Tokens)

Menggunakan nuansa bersih dengan aksen biru-indigo untuk aksi belajar dan warna hangat untuk elemen gamifikasi.

| Peran | Light Mode | Dark Mode | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Background Utama** | `#FAFAFA` (`neutral-50`) | `#09090B` (`zinc-950`) | Latar halaman utama |
| **Surface / Kartu** | `#FFFFFF` (`white`) | `#18181B` (`zinc-900`) | Kartu video, popover kamus, flashcard |
| **Border Halus** | `#E4E4E7` (`zinc-200`) | `#27272A` (`zinc-800`) | Pemisah kartu dan segmen subtitle |
| **Teks Utama** | `#18181B` (`zinc-900`) | `#FAFAFA` (`zinc-50`) | Judul, teks subtitle Inggris |
| **Teks Sekunder** | `#52525B` (`zinc-600`) | `#A1A1AA` (`zinc-400`) | Terjemahan Indonesia, metadata video |
| **Primary Accent** | `#2563EB` (`blue-600`) | `#3B82F6` (`blue-500`) | CTA utama, highlight segmen aktif |
| **Primary Soft** | `#EFF6FF` (`blue-50`) | `#172554` (`blue-950/50`) | Latar segmen subtitle yang sedang diputar |
| **Success / Mastered** | `#16A34A` (`green-600`) | `#22C55E` (`green-500`) | Status kata dikuasai, tombol *Ingat* |
| **Warning / Streak** | `#D97706` (`amber-600`) | `#F59E0B` (`amber-500`) | Ikon streak, tombol *Sulit*, badge `PLUS` |
| **Danger / Forget** | `#DC2626` (`red-600`) | `#EF4444` (`red-500`) | Tombol *Lupa*, error subtitle |

**Batas penggunaan aksen:** biru dipakai hanya untuk aksi utama dan status subtitle aktif. Tautan, ikon, badge, serta dekorasi tetap netral kecuali statusnya membutuhkan warna. Warna status tidak menjadi dekorasi.

---

## 3. Tipografi

- **Font Utama (UI & Subtitle):** `Plus Jakarta Sans` atau `Inter` — sangat terbaca di ukuran kecil pada ponsel.
- **Font Fonetik (IPA):** `Noto Sans` atau system sans dengan dukungan karakter Unicode IPA yang lengkap (contoh: `/ɪɡˈzæm.pəl/`).
- **Skala Ukuran:**
  - *Hero / Flashcard Word:* `24px–32px` (`text-2xl` / `text-3xl`), `font-bold`.
  - *Section Heading:* `18px–20px` (`text-lg` / `text-xl`), `font-semibold`.
  - *Subtitle Inggris (Aktif):* `16px–18px` (`text-base` / `text-lg`), `font-medium`, `leading-relaxed`.
  - *Subtitle Indonesia:* `14px` (`text-sm`), warna teks sekunder.
  - *Metadata / Caption:* `12px` (`text-xs`).

---

## 4. Spesifikasi Komponen Kunci

### 4.1 Subtitle Bilingual Interaktif (`/watch/[videoId]`)
- **Segmen Aktif:** Memiliki latar belakang `Primary Soft` dan garis aksen kiri `3px` berwarna `Primary Accent`.
- **Kata Dapat Diklik:** Saat di-hover (desktop) atau ditekan (mobile), kata berubah latar menjadi `#DBEAFE` (light) / `#1E3A8A` (dark) dengan sudut membulat (`rounded px-0.5`).
- **Mode Sembunyikan Terjemahan:** Baris subtitle Indonesia diberi efek `blur-sm select-none` dengan transisi halus; dapat dibuka sementara per baris saat baris tersebut ditekan.

### 4.2 Kamus Popover / Bottom Sheet
- **Mobile (< 768px):** Muncul sebagai *Bottom Sheet* dari bawah layar dengan *drag handle* di atas, menutupi maksimal 45% tinggi layar agar area video tetap terlihat.
- **Desktop (>= 768px):** Muncul sebagai *Floating Card* di dekat kata atau panel samping.
- **Isi Wajib:** Kata + IPA + tombol audio speaker (ikon jelas), kelas kata (*pill badge*), arti bahasa Indonesia, 1 contoh kalimat, dan tombol lebar penuh **Simpan ke Vocabulary**.

### 4.3 Flashcard (`/vocabulary`)
- **Rasio & Ruang:** Kartu terpusat (`max-w-md w-full min-h-[320px]`) dengan bayangan lembut (`shadow-sm border`) dan sudut membulat (`rounded-2xl`).
- **Animasi Flip:** Gunakan transisi CSS halus (`duration-200`) atau pergantian konten cepat tanpa animasi lambat yang menghambat ritme hafalan.
- **Tombol Evaluasi:** 3 tombol sejajar dengan label jelas dan pintasan keyboard di desktop (`1` = Lupa, `2` = Sulit, `3` = Ingat).

### 4.4 Navigasi & Layout
- **Mobile:** *Bottom Navigation Bar* tetap di bawah (4 tab: *Beranda*, *Collection*, *Vocabulary*, *Grammar*) + tombol `+` mengambang atau di header untuk *Tambah Video*.
- **Desktop:** *Top Navbar* bersih (`max-w-6xl mx-auto`) dengan logo di kiri, menu utama di tengah, serta tombol `+ Tambahkan` dan profil/masuk di kanan.

### 4.5 Tema
- Sediakan toggle light/dark yang dapat diakses dari keyboard. Kedua tema wajib menjaga kontras, keterbacaan subtitle, dan state interaktif.

## 5. Dial Visual
- **ENERGY 2 / RHYTHM 2 / MOTION 1**
- Energi seimbang menjaga antarmuka belajar tetap jelas tanpa terasa ramai.
- Ritme seimbang memberi konsistensi pada navigasi, dengan komposisi yang dapat berubah mengikuti kebutuhan konten.
- Gerak dibatasi pada hover, fokus, dan transisi state singkat agar tidak mengganggu belajar.
