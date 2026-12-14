# Pemetaan Seven Stages of Action → Fitur Snake Game

Dokumen ini adalah jawaban Tahap 1: tabel yang menghubungkan setiap tahap Seven Stages of Action (Donald Norman) pada `documentation/snake.md` dengan fitur konkret di menu Snake Game, beserta cara memverifikasinya saat pengujian.

Prinsip rancangan: ketujuh tahap harus **terintegrasi dalam pengalaman bermain nyata**, bukan hanya ditulis di dokumen (sesuai penekanan di `snake.md` §4).

## Tabel Pemetaan Utama

| Stage | Pertanyaan pemain | Fitur di Snake Game | Bukti yang bisa diamati pemain | Cara verifikasi |
|---|---|---|---|---|
| **1. Goals** | “Saya ingin mencapai apa?” | Judul + kalimat tujuan di menu utama (“Makan makanan untuk tumbuh dan mencapai skor tertinggi”); skor saat ini dan high score selalu tampil | Pemain dapat menceritakan tujuan sebelum menekan Main | Tanya pemain sebelum bermain: “Tujuannya apa?” (lihat checklist T1) |
| **2. Intention to Act** | “Saya ingin melakukan apa sekarang?” | Makanan merah kontras (berbeda dari ular hijau dan latar gelap); makanan baru selalu terlihat jelas lokasi berikutnya | Pemain mengarahkan ular menuju makanan tanpa diarahkan fasilitator | Amati apakah pemain bergerak menuju makanan secara sadar (checklist T2) |
| **3. Sequence of Action** | “Bagaimana urutan tindakannya?” | Petunjuk kontrol di layar Petunjuk dan panel samping (Panah/WASD, Spasi/P jeda); tombol arah di layar untuk sentuh; sistem mencegah putaran 180° | Pemain menekan arah yang valid; ular tidak pernah langsung berbalik ke tubuhnya | Uji tekan arah berlawanan — ular tetap lurus (checklist T3) |
| **4. Execution of Action Sequence** | “Saya sedang melakukannya.” | Input diproses tiap tick dengan kecepatan tetap; gerakan mulus, satu sel per tick | Ular berubah arah tepat setelah tombol ditekan, tanpa lompatan aneh | Rasakan responsivitas; tidak ada jeda panjang antara tekan dan bergerak (checklist T4) |
| **5. Perceiving States** | “Apa yang terjadi?” | Gerakan ular, makanan lenyap & muncul baru, skor langsung bertambah, overlay Jeda/Game Over muncul | Pemain spontan berkomentar “skornya naik” / “makanannya pindah” | Bandingkan skor sebelum–sesudah makan satu makanan (checklist T5) |
| **6. Interpreting Perceptions** | “Apa artinya?” | Pesan teks momen: “Makanan dimakan! +10”; “Jeda”; “Game Over — menabrak dinding/tubuh sendiri”; label status permainan | Pemain dapat menjelaskan mengapa skor naik / mengapa game berakhir tanpa menebak | Tanya “Kenapa permainan berhenti?” setelah game over (checklist T6) |
| **7. Evaluating Interpretations** | “Hasilnya sesuai tujuan saya?” | Layar Game Over: skor akhir vs high score, penanda “Skor tertinggi baru!”, tombol **Main Lagi** & **Menu Utama** | Pemain memutuskan sendiri: mencoba lagi untuk mengalahkan skor, atau kembali ke menu | Amati keputusan pemain setelah game over pertama (checklist T7) |

## Penjelasan per Stage

### Stage 1 — Goals (Tujuan)
Menu utama menampilkan tujuan secara eksplisit sebelum permainan dimulai, bukan hanya setelah pemain menekan tombol. High score yang sudah ada membuat tujuan “mengalahkan skor tertinggi” terasa personal bahkan pada sesi pertama.

### Stage 2 — Intention to Act (Niat Bertindak)
Niat hanya bisa terbentuk bila target terlihat. Karena itu makanan memakai warna yang paling kontras di arena dan tidak pernah tertutup tubuh ular. Tidak ada elemen dekoratif interaktif lain yang bersaing sebagai target.

### Stage 3 — Sequence of Action (Urutan Tindakan)
Pemain perlu tahu urutan “tekan arah → ular berbelok → makan”. Urutan itu diajarkan lewat layar Petunjuk dan panel kontrol yang permanen. Aturan “tidak boleh berbalik 180°” adalah contoh *error prevention*: sistem menolak urutan yang mustahil alih-alih menghukum pemain.

### Stage 4 — Execution of Action Sequence (Eksekusi)
Eksekusi yang baik terasa “langsung”. Kecepatan tick tetap (tidak bertambah saat tombol ditekan berulang) menjaga konsistensi, dan arah yang ditekan disimpan sebagai arah *berikutnya* sehingga tidak ada belokan yang hilang.

### Stage 5 — Perceiving States (Mempersepsi Keadaan)
Setiap perubahan penting dibuat terlihat: tubuh ular memanjang, makanan berpindah, angka skor berubah, status (Bermain/Jeda/Game Over) berganti. Bila pemain tidak mempersepsikan perubahan, stage berikutnya mustahil — karena itu panel Seven Stages di halaman ikut berpindah sorotan pada momen ini.

### Stage 6 — Interpreting Perceptions (Menafsirkan Persepsi)
Perubahan visual saja ambigu (“kenapa berhenti?”). Karena itu setiap peristiwa penting diterjemahkan menjadi kalimat pendek dan status yang jelas, bukan warna saja. Warna tetap dipakai, tetapi selalu didampingi teks (baik untuk buta warna maupun kejelasan).

### Stage 7 — Evaluating Interpretations (Evaluasi Hasil)
Di akhir permainan pemain membandingkan hasil dengan tujuannya di Stage 1: “Apakah saya mengalahkan high score?” Layar Game Over menyajikan perbandingan itu secara langsung, lalu menyerahkan keputusan berikutnya kepada pemain (Main Lagi untuk memperbaiki, atau Menu Utama). Siklus tujuh tahap pun dapat berputar lagi dari Stage 1.

## Kaitan dengan Prinsip Usability (`snake.md` §7)

| Prinsip | Wujud di game |
|---|---|
| Visibility of system status | Skor, status, dan panel stage selalu terlihat |
| Feedback | Pesan “+10”, perubahan skor, overlay jeda/game over |
| Consistency | Kontrol dan label sama di semua layar |
| Error prevention | Putaran 180° dicegah; makanan tidak spawn di tubuh ular |
| User control & freedom | Jeda kapan saja, Main Lagi, Menu Utama, Keluar ke Dashboard |
| Learnability | Layar Petunjuk dapat dibuka sebelum dan sesudah bermain |
