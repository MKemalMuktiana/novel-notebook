# Novel Notebook Web App

Aplikasi web penulisan novel ala buku catatan berbasis **Go (Chi)** dan **React (Vite)** dengan penyimpanan file JSON (`backend/data/novels.json`) tanpa database. Menu **Snake Game** memakai mesin permainan Go yang dikompilasi ke WebAssembly.

## Struktur Proyek

- `backend/` — REST API Go + penyimpanan JSON (`data/novels.json`)
- `frontend/` — Aplikasi React + Vite (Dashboard, Editor Markdown, Settings, Snake Game)
- `documentation/` — Dokumen desain, PRD, rencana implementasi, dan dokumen usability testing

## Menjalankan Aplikasi

### 1. Backend (Go)

```powershell
cd backend
go run .
```

Server API berjalan di `http://localhost:8080`.

### 2. Frontend (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

Aplikasi frontend berjalan di `http://localhost:5173` dengan proxy `/api` ke `http://localhost:8080`. Go harus tersedia di `PATH`; `npm run dev` dan `npm run build` otomatis membangun mesin Snake ke WebAssembly. Buka `http://localhost:5173/snake` untuk memainkan game.

## Pengujian

```powershell
# Backend
cd backend
go test ./...

# Frontend
cd frontend
npm test
npm run build
```

`npm run build` membangun aset Go/WASM sebelum build Vite. Unit test mesin Go berada di `backend/internal/snake`.

## Usability Testing (Formative)

Untuk memulai sesi pengujian dengan data peserta yang bersih (`DATA_FILE` sementara) sekaligus mengakses workspace fasilitator:

```powershell
.\scripts\start-ut-session.ps1 -ParticipantCode P01
```

- **URL Peserta:** `http://localhost:5173/`
- **URL Fasilitator (Lembar Observasi, Temuan, Lampiran, Laporan Markdown):** `http://localhost:5173/ut`
# novel-notebook
