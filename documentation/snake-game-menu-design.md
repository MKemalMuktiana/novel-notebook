# Desain Menu: Snake Game (Seven Stages of Action)

Dokumen ini adalah hasil Tahap 5 (desain menu) untuk **menu “Snake Game”** di navbar Novel Notebook. UI menggunakan React; mesin game diimplementasikan dengan Go/WASM sesuai keputusan adaptasi platform pada `snake-game-plan.md`.

## 1. Posisi Menu

- Nama menu di navbar: **Snake Game** dengan ikon gamepad sederhana (Lucide `Gamepad2`, sejalan dengan keputusan ikon sederhana tanpa emoji pada `2026-12-07-novel-notebook-design.md`).
- Rute tujuan: `/snake`.
- Menu tampil di samping Dashboard, Pengaturan, dan Usability Testing; keadaan aktif menu ditandai seperti menu lain (konsistensi navigasi).

## 2. Struktur Layar di Halaman Snake Game

Halaman terdiri dari arena permainan di kiri dan panel informasi di kanan (menumpuk ke bawah pada layar sempit):

1. **Panel arena** — kanvas grid dengan overlay layar sesuai state (menu / petunjuk / jeda / game over).
2. **Panel skor** — Skor saat ini, Skor tertinggi, Panjang ular, status permainan.
3. **Panel Seven Stages** — daftar 7 tahap; tahap terakhir yang terpicu pada peristiwa permainan disorot. Panel ini adalah “jendela belajar” yang membuat kerangka Norman terlihat selama bermain, bukan hanya di laporan.
4. **Panel kontrol** — daftar kontrol keyboard dan, pada perangkat sentuh, tombol arah (D-pad) yang besar dan mudah diketuk.

## 3. Layar Menu Utama (overlay pertama yang dilihat)

Isi layar (urutan atas → bawah):

- Judul: **Snake Game**
- Tujuan (Stage 1): “Makan makanan untuk tumbuh dan mencapai skor tertinggi. Hindari dinding dan tubuhmu sendiri.”
- Skor tertinggi (bila ada): “Skor tertinggi: …”
- Tombol:
  - **Main** — memulai permainan baru
  - **Petunjuk** — membuka layar petunjuk
  - **Keluar** — kembali ke Dashboard Novel Notebook (padanan “Quit” pada versi desktop, karena aplikasi web tidak menutup peramban)

Penekanan tombol memberi umpan balik visual (perubahan warna/border) dan fokus keyboard terlihat jelas.

## 4. Layar Petunjuk

- Tujuan permainan dan cara menang/kalah.
- Kontrol: tombol panah atau WASD untuk bergerak; Spasi/P untuk jeda; tombol arah di layar pada perangkat sentuh.
- Aturan: makanan +10 poin dan memperpanjang ular; putaran balik langsung dicegah sistem; tabrakan dinding/tubuh sendiri mengakhiri permainan.
- Tombol **Kembali** menuju menu utama.

## 5. Layar Saat Bermain

- Arena gelap dengan grid samar; ular hijau dengan kepala lebih terang; makanan merah kontras berbentuk titik/lingkaran yang jelas.
- Skor terus terlihat; pesan sesaat muncul saat makan (“Makanan dimakan! +10”) lalu memudar.
- Tombol **Jeda** dan **Menu Utama** selalu dapat dicapai (kontrol pengguna, Stage 3–4).

## 6. Layar Jeda

- Overlay “Jeda” di atas arena yang membeku.
- Tombol **Lanjutkan** dan **Menu Utama**.
- Pemain paham permainan berhenti karena status tertulis, bukan karena macet (Stage 5–6).

## 7. Layar Game Over (Stage 7)

- Judul “Game Over” dan alasan berakhir (“Menabrak dinding” / “Menabrak tubuh sendiri”).
- **Skor akhir** vs **Skor tertinggi**, dengan penanda “Skor tertinggi baru!” bila rekor terpecahkan.
- Tombol **Main Lagi** dan **Menu Utama** — pemain menilai hasil terhadap tujuannya lalu memilih sendiri langkah berikutnya.

## 8. Aksesibilitas & Konsistensi

- Status tidak disampaikan lewat warna saja: selalu ada teks (Skor, Jeda, Game Over, alasan).
- Kontras arena mengikuti semangat tema aplikasi; ular vs makanan dapat dibedakan juga dari bentuk (segmentasi tubuh vs titik makanan), bukan warna semata.
- Semua aksi dapat dilakukan dengan keyboard; tombol D-pad hanya pelengkap untuk sentuh.
- Ikon mengikuti aturan proyek: sederhana, beragam per fungsi, tanpa emoji.

## 9. Alur Navigasi Ringkas

```text
Navbar “Snake Game” (/snake)
└─ Menu Utama ── Main ──▶ Bermain ── Jeda ──▶ (Lanjutkan) Bermain
│                         │                              └─ Menu Utama
│                         └─ Game Over ── Main Lagi ──▶ Bermain
│                                        └─ Menu Utama
├─ Petunjuk ── Kembali ──▶ Menu Utama
└─ Keluar ──▶ Dashboard Novel Notebook (/)
```

Rencana lengkapnya ada di `snake-game-plan.md`; pemetaan tahapnya di `seven-stages-mapping.md`; cara mengujinya di `snake-usability-checklist.md`.
