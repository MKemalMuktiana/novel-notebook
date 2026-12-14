# PRD: Novel Notebook Web App

**Date:** 2026-12-08
**Design Reference:** documentation/2026-12-07-novel-notebook-design.md

## 1. Overview

Aplikasi web "novel notebook" — alat penulisan novel ala buku catatan. Fokus utama pada pengalaman menulis draf: novel memiliki chapters, chapters menyimpan draft (markdown), autosave menjaga draf tetap tersimpan, dan word count digunakan untuk melacak perkembangan tulisan.

## 2. Problem Statement

Penulis novel membutuhkan alat untuk menulis dan mengelola novel dalam satu tempat — dengan penyimpanan otomatis, pelacakan perkembangan tulisan, serta pengaturan tema/usability yang sesuai.

## 3. Target Users

- Penulis individu (solo author).

## 4. Goals / Success Criteria

- Membuat novel dan chapter.
- Menulis draft chapter (markdown) dengan autosave + word count real-time.
- Melihat total waktu menulis.
- Mengubah tema warna & usability.

## 5. User Stories

1. Sebagai penulis, saya membuat novel (judul + sinopsis).
2. Sebagai penulis, saya menambah chapter per novel.
3. Sebagai penulis, saya menulis draft chapter (markdown) dengan autosave + word count.
4. Sebagai penulis, saya melihat total waktu menulis.
5. Sebagai penulis, saya mengubah tema warna & usability.

## 6. Functional Requirements

- Backend: Go + React, tanpa database (file JSON).
- Novel: create, list, detail (title, synopsis).
- Chapter: create, update content, wordCount, writingTime.
- Editor: textarea + markdown, autosave (debounce 500 ms → PUT).
- Word count real-time.
- Writing time: akumulasi saat autosave.
- Settings: theme (Putih Biru default, Warm Paper, Dark, genre themes, A11y), usability (satu opsi untuk testing).

## 7. Non-Functional Requirements

- Usability: distraction-free writing mode (sementara), readability, feedback.

## 8. Out of Scope (MVP)

- Database, auth, collaboration, rich text, export.

## 9. Open Questions / Next Steps

- Framework backend (Gin atau Chi).
- Sumber ikon (Lucide / Feather / custom SVG).
- Spec self-review → implementation plan → implement.
