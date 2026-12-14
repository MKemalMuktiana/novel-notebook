# Desain: Novel Notebook Web App

**Tanggal:** 8 Desember 2026
**Status:** Final — menunggu tinjauan akhir

## 1. Overview

Aplikasi web "novel notebook" — alat penulisan novel ala buku catatan. Fokus utama pada pengalaman menulis draf: novel memiliki chapters, chapters menyimpan draft (markdown), autosave menjaga draf tetap tersimpan, dan word count digunakan untuk melacak perkembangan tulisan.

## 2. Tujuan

- Membuat novel (judul + sinopsis).
- Menambah chapter per novel.
- Menulis draft chapter melalui editor (textarea + markdown).
- Autosave dan word count real-time.

## 3. Non-Goal (MVP)

- Tidak menggunakan database.
- MVP berfokus pada penulis individu tanpa autentikasi / kolaborasi / rich text / export.

## 4. Keputusan Desain

### D1: Backend Go + frontend React, tanpa database

- Backend: Go (framework: Gin atau Chi).
- Frontend: React (Vite).
- Penyimpanan: file JSON (misalnya `data/novels.json`).

### D2: Tidak ada layer Page; Chapter menyimpan content draft

- Novel memiliki daftar chapters.
- Chapter menyimpan field `content` (draft berupa markdown) secara langsung.

### D3: Editor draft menggunakan textarea + markdown.

### D4: Tiga halaman utama pada tahap MVP (Dashboard, Editor, Settings).

## 5. Arsitektur

### 5.1 Backend (Go)

- Storage: file JSON (`data/novels.json`).
- Framework HTTP: Gin atau Chi.

### 5.2 Frontend (React + Vite)

- Komponen: sidebar (daftar novel/chapters), editor (textarea + markdown), header (judul, word count, tombol kembali).

## 6. API Design

| Method | Endpoint | Deskripsi |
| --- | --- | --- |
| GET | `/api/novels` | Daftar novel |
| POST | `/api/novels` | Buat novel (`{title, synopsis}`) |
| GET | `/api/novels/{id}` | Detail novel + chapters |
| POST | `/api/novels/{id}/chapters` | Buat chapter (`{title}`) |
| PUT | `/api/novels/{id}/chapters/{chapterId}` | Update chapter (`{content}`) → hitung `wordCount` → simpan ke file |

## 7. Model Data

- Novel: `id`, `title`, `synopsis`, `createdAt`, `updatedAt`.
- Chapter: `id`, `title`, `content`, `wordCount`, `writingTime`, `updatedAt`.

Struktur file JSON: daftar novel, masing-masing menyimpan daftar chapters.

## 8. Fitur MVP

1. Buat novel.
2. Tambah chapter.
3. Edit draft chapter (markdown).
4. Autosave (debounce 500 ms → PUT).
5. Word count real-time.
6. Pengukuran waktu penulisan (akumulasi saat autosave).

## 9. Halaman (MVP: 3 halaman)

1. Home / Dashboard — daftar novel + tombol novel baru.
2. Editor novel (`/novels/:id`) — sidebar chapter, editor, header.
3. Settings (`/settings`) — ubah tema warna & usability.

## 10. Word Count

Dihitung dari konten chapter (string markdown).

## 11. Tema Warna (final)

- Default: **Putih Biru** — bg `#FFFFFF`, aksen `#2563EB`.
- Tema fungsional buta warna: **A11y / Color Blind Safe** — bg `#FFFFFF`, teks `#111111`, aksen `#0053D6`, teks sekunder `#444444`, border `#CCCCCC`.
- Tema Base: Warm Paper, Putih Biru (default), Dark Mode.
- Tema Genre: Thriller, Romantis, Fantasy, Sci-fi, Horror, Slice of Life.
- Browser palette: dihapus dari perencanaan.

## 12. Tema Ikon (final)

- Ikon **sederhana (simple icon)**, **tanpa emoji**.
- Ikon **beragam per fungsi** — tidak memakai satu ikon untuk semua fungsi. Contoh:
  - Home / Dashboard → ikon rumah
  - Novel → ikon buku
  - Novel baru / Chapter baru → ikon plus
  - Back → panah kiri
  - Edit chapter → pencil / edit
  - Hapus → trash
- Sumber ikon: Lucide, Feather, atau custom SVG sederhana (gaya line).

## 13. Usability (final)

- Usability disederhanakan menjadi **satu opsi saja untuk testing**.
- Tidak ada opsi writing mode, font size, atau toggle lainnya.
- Opsi usability diubah melalui halaman **Settings**.

## 14. Halaman Settings (`/settings`)

- Mengubah **tema warna** (Putih Biru default, Warm Paper, Dark Mode, genre themes, A11y).
- Mengubah **usability** (satu opsi untuk testing).
- Tema & usability berlaku ke seluruh aplikasi.

## 15. Pengukuran Waktu Penulisan

- Chapter menyimpan `writingTime` (total durasi aktif, mis. detik) dan `lastActivityAt`.
- Frontend mengakumulasi waktu aktif saat autosave (setelah debounce selesai).
- Total waktu ditampilkan di editor (per chapter / novel).

## 16. Task Desain Terbuka

- Warna tema: resolved (lihat Tema Warna final).
- Ikon: resolved — simple icon, tanpa emoji, beragam per fungsi.
- Usability: resolved — disederhanakan menjadi satu opsi untuk testing.
- Pengukuran waktu: resolved — lihat bagian Pengukuran Waktu Penulisan.

## 17. Langkah Berikutnya

- Spec self-review dokumen desain ini.
- Tinjau dokumen desain bersama pemangku keputusan.
- Buat implementation plan (via writing-plans).
