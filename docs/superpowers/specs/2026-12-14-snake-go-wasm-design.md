# Desain Implementasi Snake Game dengan Go/WASM

**Tanggal:** 14 Desember 2026  
**Status:** Disetujui; implementasi selesai dan validasi otomatis lulus  
**Dokumen acuan:** `documentation/snake.md`, `documentation/snake-game-plan.md`, `documentation/snake-game-menu-design.md`, `documentation/seven-stages-mapping.md`, `documentation/snake-usability-checklist.md`

## Tujuan

Menambahkan game Snake yang dapat dimainkan dari Novel Notebook, dengan mesin permainan ditulis dalam Go dan dijalankan di browser melalui WebAssembly. React tetap menangani antarmuka. Pengalaman permainan menerapkan Seven Stages of Action secara nyata dan mempertahankan alur aplikasi yang sudah ada.

## Keputusan platform

Spesifikasi awal menyebut aplikasi desktop Python/Pygame. Proyek Novel Notebook saat ini adalah aplikasi React/Vite dengan backend Go. Untuk memenuhi permintaan Go sekaligus menjaga game terintegrasi di aplikasi, implementasi ini menggunakan mesin Go/WASM di browser dan antarmuka React, bukan Pygame atau game server-side.

## Arsitektur

- **Mesin Go:** aturan permainan murni—state, arah, gerakan per tick, makanan, tabrakan, skor, jeda, dan peristiwa.
- **Jembatan WASM:** menyediakan operasi mesin kepada JavaScript dan mengirim hasil state/peristiwa dalam bentuk yang mudah dirender.
- **React:** halaman `/snake`, menu, petunjuk, arena, panel skor dan Seven Stages, input keyboard/tombol sentuh, serta pesan status.
- **Penyimpanan skor:** `localStorage` browser; tidak memerlukan endpoint atau perubahan penyimpanan backend.
- **Jadwal gerakan:** timer browser memanggil tick mesin Go dengan interval tetap. Input arah diproses mesin pada tick berikutnya.

Tidak ada fallback diam-diam ke mesin JavaScript. Kegagalan memuat WASM atau membaca/menyimpan skor harus ditampilkan sebagai status atau pesan yang bisa dipahami pengguna.

## Alur dan perilaku

Halaman menyediakan state `menu`, `instructions`, `playing`, `paused`, dan `gameover`.

- Menu menampilkan tujuan, skor tertinggi, **Main**, **Petunjuk**, dan **Keluar** ke Dashboard.
- Permainan mendukung panah/WASD; arah berlawanan langsung ditolak.
- Makanan hanya ditempatkan pada sel kosong. Memakannya menambah panjang satu segmen dan skor 10, memunculkan makanan baru, serta memberi umpan balik “Makanan dimakan! +10”.
- Spasi/P atau tombol **Jeda** menghentikan tick; **Lanjutkan** melanjutkan permainan.
- Tabrakan dinding atau tubuh sendiri mengakhiri permainan dan menyebutkan penyebabnya.
- Game Over menampilkan skor akhir, skor tertinggi/rekor baru, **Main Lagi**, dan **Menu Utama**.
- Panel Seven Stages menandai tahap yang relevan dengan state/peristiwa saat ini.
- Layout menyesuaikan layar kecil; tombol arah layar tersedia untuk perangkat sentuh.

## Pemetaan Seven Stages

| Stage | Bukti dalam pengalaman |
|---|---|
| 1. Goals | Tujuan dan skor tertinggi terlihat sebelum mulai. |
| 2. Intention to Act | Makanan mudah dibedakan dan menjadi target gerak. |
| 3. Sequence of Action | Petunjuk kontrol tersedia; putaran 180° dicegah. |
| 4. Execution | Input mengubah arah pada tick; gerak konsisten. |
| 5. Perceiving States | Gerak, pertumbuhan, makanan baru, skor, jeda, dan game over terlihat. |
| 6. Interpreting Perceptions | Pesan menjelaskan makanan yang dimakan, status jeda, dan alasan game over. |
| 7. Evaluating Interpretations | Skor akhir dibandingkan dengan rekor; pemain memilih Main Lagi atau Menu Utama. |

## Batas modul dan file

- `backend/internal/snake/` — mesin permainan dan unit test Go; tanpa dependensi HTTP.
- `backend/cmd/snake-wasm/` — entry point serta binding untuk build `GOOS=js GOARCH=wasm`.
- `scripts/build-snake-wasm.mjs` — membangun modul WASM dan menyiapkan runtime WASM Go untuk frontend.
- `frontend/src/games/snakeWasm.js` — pemuatan WASM dan facade JavaScript bertipe kontrak data.
- `frontend/src/pages/SnakeGamePage.jsx` — layar Snake dan interaksi React.
- `frontend/src/App.jsx`, `frontend/src/components/Navbar.jsx`, `frontend/src/styles/global.css` — route, navigasi, dan gaya.
- `frontend/package.json` — skrip build WASM serta pengait ke dev/build frontend.
- `README.md` — langkah prasyarat dan cara menjalankan.

Backend REST Novel Notebook tidak diubah. Aset WASM dihasilkan oleh skrip build, bukan diedit manual.

## Penanganan kegagalan

- Jika Go/WASM tidak tersedia atau gagal dimuat, halaman menampilkan error yang jelas dan tidak memulai permainan.
- Error penyimpanan skor ditampilkan; sesi permainan tetap dapat berjalan tanpa mengklaim bahwa rekor berhasil tersimpan.
- Data skor yang tidak valid di `localStorage` ditangani sebagai data rusak dengan pesan yang sesuai, bukan dianggap sebagai rekor valid.
- Validasi arah, posisi makanan, dan tabrakan menjadi tanggung jawab mesin Go.

## Pengujian dan kriteria penerimaan

1. `go test ./...` menguji aturan mesin, termasuk gerak, penolakan arah berlawanan, makan/skor/tumbuh, posisi makanan valid, jeda, dan tabrakan.
2. Build WASM berhasil dan loader dapat memulai mesin serta menerima/mengembalikan state.
3. Tes frontend mencakup alur state utama, kontrol, panel Seven Stages, serta kegagalan pemuatan/penyimpanan.
4. Build frontend berhasil setelah proses build WASM.
5. Uji manual mencakup menu, petunjuk, permainan, jeda/lanjut, game over, restart, kembali ke dashboard, dan viewport sentuh.
6. Route baru tidak mengubah perilaku Dashboard, Editor, Pengaturan, dan Usability Testing.
7. Checklist usability yang sudah ada dapat dijalankan terhadap fitur yang terimplementasi.

## Di luar cakupan

Multiplayer, papan skor online, penyimpanan server, efek suara wajib, level tambahan, serta aplikasi desktop Python/Pygame.
