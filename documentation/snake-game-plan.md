# Rencana Implementasi: Snake Game Go/WASM (Menu Baru di Novel Notebook)

**Tanggal:** 14 Desember 2026
**Status:** Implementasi Go/WASM dan integrasi React selesai; tes otomatis dan alur browser lulus. Uji usability dengan peserta masih perlu dilakukan.
**Sumber tugas:** `documentation/snake.md` — Snake Game berbasis Seven Stages of Action (Donald Norman)
**Keputusan penyesuaian:** Game hadir sebagai **menu baru “Snake Game”** di dalam aplikasi Novel Notebook (`/snake`). Mesin permainan ditulis dalam Go dan dikompilasi ke WebAssembly agar berjalan lokal di browser; React menangani UI. Ini mengikuti kebutuhan proyek Go + React, bukan aplikasi Python/Pygame desktop atau simulasi pada server. Logika, alur layar, dan kriteria Seven Stages mengikuti `snake.md`; adaptasi bahasa dan platform perlu dicatat dalam laporan.

---

## 1. Tujuan

1. Menambahkan menu navigasi baru **Snake Game** pada aplikasi Novel Notebook.
2. Menyediakan game Snake yang benar-benar bisa dimainkan (bukan prototype visual).
3. Mendemonstrasikan **Seven Stages of Action** melalui interaksi nyata, bukan sekadar teks dokumentasi.
4. Mempertahankan alur Novel Notebook yang sudah berjalan (Dashboard, Editor, Pengaturan, Usability Testing) tanpa perubahan perilaku.

## 2. Ruang Lingkup

### Termasuk
- Menu utama game (judul, tujuan, skor/high score, tombol Main, Petunjuk, Keluar).
- Layar permainan: grid arena, ular bergerak terus, makanan acak, skor bertambah, tabrakan dinding/tubuh sendiri mengakhiri game.
- Jeda (pause/resume) dengan indikator yang jelas.
- Layar Game Over: skor akhir, high score, tombol Main Lagi dan Menu Utama.
- Layar Petunjuk: tujuan, kontrol keyboard/tombol sentuh, aturan.
- Panel Seven Stages yang menyorot tahap aktif sesuai peristiwa terakhir (momen “makan”, “game over”, dll.).
- High score tersimpan lokal di browser.

### Tidak termasuk
- Database/server untuk skor (cukup penyimpanan lokal browser).
- Multiplayer, level/waktu tambahan, efek suara wajib.
- Aplikasi Python/Pygame terpisah, kecuali diminta secara eksplisit.

## 3. Pemetaan Tahapan Kerja yang Diminta (1–5)

| Tahap | Hasil | Dokumen |
|---|---|---|
| 1. Tabel pemetaan Seven Stages → fitur | Setiap stage dihubungkan ke fitur konkret + cara memverifikasinya | `seven-stages-mapping.md` |
| 2. Checklist usability | Indikator per stage siap isi saat pengujian | `snake-usability-checklist.md` |
| 3. Rancangan implementasi | Arsitektur layar, state machine, dan pembagian modul | Dokumen ini (§5–§7) |
| 4. Struktur folder/file yang akan disentuh | Daftar file baru/diubah (belum dibuat kodenya) | Dokumen ini (§8) |
| 5. Dokumentasi pendukung | Desain menu, kontrol, kriteria penerimaan | `snake-game-menu-design.md`, dokumen ini |

## 4. Alur Pengguna (Ringkas)

1. Pengguna membuka menu **Snake Game** di navbar atas.
2. Pengguna melihat judul, tujuan (“Makan makanan untuk tumbuh dan menambah skor”), skor tertinggi, lalu memilih **Main**, **Petunjuk**, atau **Keluar** (kembali ke Dashboard).
3. Saat bermain, pengguna menggerakkan ular dengan tombol panah/WASD (atau tombol arah di layar pada perangkat sentuh). Ular tidak boleh berbalik 180° secara langsung.
4. Makanan berwarna kontras muncul acak di luar tubuh ular. Saat dimakan: panjang ular +1, skor +10, makanan baru muncul, muncul pesan umpan balik “Makanan dimakan! +10”.
5. Pengguna dapat menjeda dengan `Spasi`/`P` atau tombol Jeda, lalu melanjutkan atau kembali ke menu.
6. Bila menabrak dinding/tubuh sendiri: layar Game Over menampilkan skor akhir, high score (termasuk tanda “Skor tertinggi baru!”), serta tombol **Main Lagi** dan **Menu Utama**.

## 5. State Machine Layar

| State | Arti | Keluar menuju |
|---|---|---|
| `menu` | Menu utama Snake Game | `instructions`, `playing`, keluar ke Dashboard (`/`) |
| `instructions` | Tujuan, kontrol, aturan | kembali ke `menu` |
| `playing` | Ular bergerak, input diterima | `paused`, `gameover` |
| `paused` | Permukaan permainan dibekukan, indikator Jeda tampil | `playing`, `menu` |
| `gameover` | Skor akhir + evaluasi hasil | `playing` (Main Lagi), `menu` |

Aturan kunci: hanya satu state aktif pada satu waktu; status selalu terlihat oleh pemain (prinsip *visibility of system status*).

## 6. Rancangan Interaksi per Seven Stages (inti tugas)

| Stage | Pertanyaan pemain | Pengalaman yang dirancang |
|---|---|---|
| 1. Goals | “Saya mau mencapai apa?” | Tujuan + skor/high score tampil di menu utama sebelum bermain dan tetap terlihat saat bermain. |
| 2. Intention to Act | “Saya mau melakukan apa sekarang?” | Makanan merah kontras di atas latar gelap menjadi target yang jelas; posisi makanan menentukan niat bergerak ke sana. |
| 3. Sequence of Action | “Bagaimana caranya?” | Petunjuk kontrol selalu tersedia; penekanan tombol arah disimpan sebagai arah berikutnya dan putaran 180° dicegah. |
| 4. Execution | “Saya melakukannya.” | Input keyboard/tombol diproses pada tick game berikutnya dengan kecepatan tetap; gerakan mulus dan konsisten. |
| 5. Perceiving States | “Apa yang terjadi?” | Ular bergerak terlihat, makanan lenyap dan muncul baru, skor langsung naik, panel stage berpindah. |
| 6. Interpreting Perceptions | “Artinya apa?” | Pesan teks eksplisit (“Makanan dimakan! +10”, “Game Over — menabrak dinding”) menerjemahkan perubahan visual menjadi makna. |
| 7. Evaluating Interpretations | “Hasilnya sesuai tujuan saya?” | Layar Game Over membandingkan skor akhir dengan high score dan menawarkan Main Lagi/Menu Utama untuk mencoba lagi. |

Detail indikator dan metode verifikasi per stage ada di `seven-stages-mapping.md`.

## 7. Rancangan Teknis (untuk tahap coding nanti — belum dikerjakan)

- **Logika murni terpisah dari tampilan**: mesin Go menerima input arah/tick dan mengembalikan snapshot + peristiwa (`ate`, `gameover`, `won`). Mesin dapat diuji tanpa browser; binding WASM menyediakan API ke React.
- **Pencegahan balik arah**: permintaan arah yang berlawanan langsung dengan arah berjalan diabaikan.
- **Makanan selalu valid**: dipilih acak dari sel kosong yang tidak ditempati tubuh ular.
- **Kecepatan tetap**: timer browser memanggil tick mesin Go dengan interval tetap; input tidak menggandakan kecepatan.
- **Persistensi**: high score di `localStorage` (kunci khusus Snake), dimuat saat halaman dibuka.
- **Aksesibilitas**: tombol fokus terlihat, kontrol bisa lewat keyboard, status dibacakan lewat teks (bukan warna saja), tombol arah layar untuk sentuh.

## 8. File yang Dibuat / Diubah

| File | Perubahan | Alasan |
|---|---|---|
| `backend/internal/snake/game.go` | Baru | Mesin murni: arah, tick, makanan, tabrakan, skor, jeda |
| `backend/internal/snake/game_test.go` | Baru | Uji aturan permainan dan edge case |
| `backend/cmd/snake-wasm/` | Baru | Jembatan JavaScript/WebAssembly untuk mesin Go |
| `scripts/build-snake-wasm.mjs` | Baru | Membangun WASM dan menyalin runtime Go |
| `frontend/src/games/snakeWasm.js` | Baru | Memuat WASM dan mengelola skor tertinggi lokal |
| `frontend/src/games/snakeWasm.test.js` | Baru | Uji penyimpanan skor tertinggi |
| `frontend/src/pages/SnakeGamePage.jsx` | Baru | Halaman menu game: menu, petunjuk, arena grid, jeda, game over, panel Seven Stages, kontrol sentuh |
| `frontend/src/components/Navbar.jsx` | Diubah | Menambah tautan menu “Snake Game” (ikon gamepad) |
| `frontend/src/App.jsx` | Diubah | Menambah route `/snake` |
| `frontend/src/styles/global.css` | Diubah | Gaya arena, panel stage, tombol arah, overlay menu/jeda/game over |
| `frontend/package.json` | Diubah | Membangun WASM sebelum menjalankan Vite atau build produksi |
| `README.md` | Diubah | Menjelaskan prasyarat Go/WASM dan cara menjalankan |

Catatan: mesin Go berjalan di browser melalui WASM; API REST dan penyimpanan backend tidak diubah. High score menggunakan `localStorage`.

## 9. Kriteria Penerimaan (Acceptance Criteria)

1. Menu “Snake Game” terlihat di navbar pada semua halaman utama dan membuka `/snake`.
2. Dari menu utama, pemain bisa membuka Petunjuk, memulai Main, dan Keluar ke Dashboard.
3. Ular bergerak terus dengan panah/WASD; balik 180° langsung tidak pernah terjadi.
4. Makanan selalu muncul di sel kosong; memakannya menambah panjang dan skor +10 dengan pesan umpan balik.
5. Jeda membekukan permainan dan bisa dilanjutkan; status Jeda terlihat jelas.
6. Tabrakan dinding/tubuh sendiri menampilkan Game Over berisi skor akhir, high score, Main Lagi, dan Menu Utama.
7. High score bertahan setelah halaman dimuat ulang (penyimpanan lokal).
8. Panel Seven Stages menyorot tahap yang sesuai dengan peristiwa terakhir (menu→1, mulai→2/3, bergerak→4, makan→5/6, game over→7).
9. `go test ./...`, tes frontend, build WASM, dan build frontend lolos; tidak ada regresi pada Dashboard/Editor/Pengaturan/UT.

## 10. Urutan Pengerjaan Nanti (saat mode coding dibuka)

1. Mesin Go murni + uji unit.
2. Binding Go/WASM dan skrip build aset browser.
3. Halaman React, route/navbar, kontrol sentuh, dan panel Seven Stages.
4. Uji alur penuh, `go test ./...`, tes frontend, build WASM, dan build frontend.
5. Perbarui README; jalankan checklist usability pada 1–2 pemain uji.

## 11. Risiko & Mitigasi

| Risiko | Mitigasi |
|---|---|
| Spesifikasi awal menyebut Python/Pygame | Adaptasi Go/WASM untuk Novel Notebook dicatat secara eksplisit; pemetaan Seven Stages tetap berlaku. |
| Pemain bingung karena ular bergerak terus | Petunjuk di menu + tombol Jeda yang selalu terlihat; kecepatan awal dibuat tenang. |
| Kontrol bertabrakan dengan scroll halaman | Tombol panah/spasi dicegah perilakunya hanya saat game aktif. |
