# Usability Testing (Formative): Novel Notebook Web App

**Tanggal:** 8 Desember 2026  
**Jenis:** Formative usability testing (berbasis tugas, bukan survei umum)  
**Stack Aplikasi:** React (Vite) + Go (Chi), penyimpanan JSON tanpa database  
**Halaman Interaktif Fasilitator:** `/ut` (`frontend/src/pages/FacilitatorPage.jsx`)  
**Referensi Desain & PRD:** [2026-12-07-novel-notebook-design.md](file:///d:/kuliah/Interaksi%20Manusia%20dan%20Komputer/novel/documentation/2026-12-07-novel-notebook-design.md), [2026-12-08-novel-notebook-prd.md](file:///d:/kuliah/Interaksi%20Manusia%20dan%20Komputer/novel/documentation/2026-12-08-novel-notebook-prd.md)

---

## 1. Overview & Tujuan Pengujian

Dokumen ini menjadi panduan sekaligus lembar kerja **formative usability testing berbasis tugas** untuk proyek **Novel Notebook Web App**. Fokus pengujian bukan menilai peserta atau melakukan survei opini umum, melainkan mengamati langsung bagaimana pengguna menyelesaikan 5 alur inti aplikasi dan menemukan hambatan kegunaan (*usability issues*) untuk perbaikan iterasi berikutnya.

Pertanyaan yang ingin dijawab:

1. Apakah pengguna dapat membuat novel baru dari Dashboard dan menambah chapter di Editor tanpa bantuan?
2. Apakah pengguna menyadari status autosave dan perhitungan *word count* berjalan otomatis saat menulis draf Markdown?
3. Apakah pengguna mudah menemukan dan mengganti tema di halaman Pengaturan?
4. Apakah pengguna memahami cara mengaktifkan Mode Fokus serta melanjutkan menulis dan berpindah chapter di dalamnya?
5. Bagian mana yang paling sering memicu keraguan atau salah klik, dan apa penyebabnya?

---

## 2. Ringkasan Metode Formative

| Aspek | Pendekatan | Alasan |
| --- | --- | --- |
| **Jenis Pengujian** | Formative usability testing (berbasis tugas) | Desain dan MVP masih iteratif; fokus utama menemukan masalah alur dan memperbaikinya |
| **Teknik Moderasi** | Moderated + *Think-Aloud* | Fasilitator dapat melihat langsung alur langkah dan menggali alasan di balik kebingungan peserta |
| **Lokasi & Media** | Tatap muka (atau daring sinkron berbagi layar) | Memudahkan pengamatan ekspresi, keraguan, dan konteks penggunaan |
| **Lingkungan Uji** | Aplikasi aktif (`React + Go`) dengan `DATA_FILE` sementara | Menguji interaksi nyata, termasuk autosave debounce 500 ms, word count, tema, dan Mode Fokus |
| **Durasi Sesi** | ±30–45 menit per peserta (5 skenario tugas T1–T5) | Cukup untuk pembukaan, pengerjaan tugas, penilaian kemudahan (1–10), dan umpan balik |
| **Siklus Iterasi** | Uji awal (5–8 peserta) → perbaikan prioritas → uji verifikasi | Menutup siklus temukan → perbaiki → verifikasi sebelum evaluasi summative |

---

## 3. Profil Peserta

### 3.1 Kriteria Target Peserta

- **Jumlah:** 5–8 peserta per iterasi (cukup untuk mengungkap mayoritas masalah usability utama).
- **Kriteria utama:** Penulis individu, pegiat fiksi, atau mahasiswa yang pernah menulis cerita/draf panjang.
- **Kriteria tambahan:** Terbiasa menggunakan aplikasi web sehari-hari dan bukan anggota tim pengembang aplikasi.
- **Variasi yang disarankan:** Gabungan pengguna yang familier dengan sintaks Markdown dan pengguna yang belum terbiasa Markdown, pada perangkat desktop maupun mobile.

### 3.2 Tabel Profil Peserta Sesi

| Kode | Nama / Inisial Peserta | Tanggal Sesi | Kebiasaan Menulis / Peran | Pengalaman Markdown | Perangkat / Browser | Nilai Keseluruhan (1–10) |
| --- | --- | --- | --- | --- | --- | --- |
| P01 | | | | Belum / Pernah | | / 10 |
| P02 | | | | Belum / Pernah | | / 10 |
| P03 | | | | Belum / Pernah | | / 10 |
| P04 | | | | Belum / Pernah | | / 10 |
| P05 | | | | Belum / Pernah | | / 10 |

---

## 4. Skenario Tugas yang Diuji (T1–T5)

Tugas diberikan satu per satu tanpa petunjuk langkah demi langkah. Fasilitator membacakan skenario dan meminta peserta menyuarakan pikirannya (*think aloud*).

| Kode | Tugas yang Diuji | Skenario untuk Peserta | Fitur / Halaman | Kriteria Berhasil |
| --- | --- | --- | --- | --- |
| **T1** | Membuat novel baru dari Dashboard | *“Bayangkan Anda ingin mulai menulis novel baru. Buatlah novel berjudul **Langit Senja** beserta sinopsis singkat.”* | Dashboard → form Novel Baru | Novel tersimpan, muncul di daftar, dan halaman Editor terbuka |
| **T2** | Menambah chapter baru di halaman Editor | *“Tambahkan satu chapter baru bernama **Bab 1: Stasiun** pada novel tersebut.”* | Editor → sidebar tambah chapter | Chapter baru muncul di daftar chapter dan dapat dibuka di editor |
| **T3** | Menulis draf dan memastikan autosave/word count berjalan | *“Tulis satu paragraf draf di editor, lalu pastikan jumlah kata bertambah dan tulisan Anda tersimpan otomatis tanpa menekan tombol simpan.”* | Editor Markdown, autosave (500 ms), word count | Jumlah kata terbarui dan peserta menyadari indikator status **Tersimpan** |
| **T4** | Mengubah tema di halaman Pengaturan | *“Buka halaman Pengaturan dan ubah tampilan aplikasi ke tema gelap.”* | Pengaturan → Tema Warna | Tema berubah seketika dan tetap bertahan saat kembali ke Editor |
| **T5** | Mengaktifkan Mode Fokus lalu lanjut menulis | *“Aktifkan Mode Fokus di halaman Pengaturan agar sidebar tersembunyi, lalu kembali ke editor dan lanjutkan menulis.”* | Pengaturan → Mode Fokus, Editor | Sidebar tersembunyi di Editor dan peserta tetap dapat menulis serta berganti chapter |

---

## 5. Lembar Pengisian Sesi Peserta (Siap Isi)

> Salin bagian ini untuk setiap peserta (`P01`, `P02`, dst.), atau gunakan halaman interaktif **`http://localhost:5173/ut`** agar timestamp, status, skala 1–10, dan rekap hasil tersimpan otomatis.

### 5.1 Data Sesi Peserta

| Field | Isian |
| --- | --- |
| **Nama / Inisial Peserta** | `______________________________` (Kode anonim laporan: `P01`) |
| **Tanggal Sesi** | `____ - __ - ____` |
| **Nilai Keseluruhan (Skala 1–10)** | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ] [ 6 ] [ 7 ] [ 8 ] [ 9 ] [ 10 ]` *(1 = Sangat sulit, 10 = Sangat mudah & nyaman)* |
| **Pengalaman Markdown** | `[ ] Belum`  `[ ] Pernah` |
| **Perangkat / Browser** | `______________________________` |
| **Persetujuan Etika (Lampiran C)** | `[ ] Setuju direkam & data draf uji dihapus setelah sesi` |

### 5.2 Formulir Observasi per Tugas (T1–T5)

#### Tugas 1 (T1)

| Field | Isian |
| --- | --- |
| **Tugas yang diuji** | Membuat novel baru dari Dashboard |
| **Timestamp mulai** | `__:__:__` |
| **Timestamp selesai** | `__:__:__` |
| **Status** | `[ ] Berhasil` &nbsp; `[ ] Berhasil sebagian` &nbsp; `[ ] Gagal` |
| **Nilai kemudahan (skala 1–10)** | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ] [ 6 ] [ 7 ] [ 8 ] [ 9 ] [ 10 ]` |
| **Kritik dan saran** | |
| **Catatan observer (opsional)** | |

#### Tugas 2 (T2)

| Field | Isian |
| --- | --- |
| **Tugas yang diuji** | Menambah chapter baru di halaman Editor |
| **Timestamp mulai** | `__:__:__` |
| **Timestamp selesai** | `__:__:__` |
| **Status** | `[ ] Berhasil` &nbsp; `[ ] Berhasil sebagian` &nbsp; `[ ] Gagal` |
| **Nilai kemudahan (skala 1–10)** | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ] [ 6 ] [ 7 ] [ 8 ] [ 9 ] [ 10 ]` |
| **Kritik dan saran** | |
| **Catatan observer (opsional)** | |

#### Tugas 3 (T3)

| Field | Isian |
| --- | --- |
| **Tugas yang diuji** | Menulis draf dan memastikan autosave/word count berjalan |
| **Timestamp mulai** | `__:__:__` |
| **Timestamp selesai** | `__:__:__` |
| **Status** | `[ ] Berhasil` &nbsp; `[ ] Berhasil sebagian` &nbsp; `[ ] Gagal` |
| **Nilai kemudahan (skala 1–10)** | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ] [ 6 ] [ 7 ] [ 8 ] [ 9 ] [ 10 ]` |
| **Kritik dan saran** | |
| **Catatan observer (opsional)** | |

#### Tugas 4 (T4)

| Field | Isian |
| --- | --- |
| **Tugas yang diuji** | Mengubah tema di halaman Pengaturan |
| **Timestamp mulai** | `__:__:__` |
| **Timestamp selesai** | `__:__:__` |
| **Status** | `[ ] Berhasil` &nbsp; `[ ] Berhasil sebagian` &nbsp; `[ ] Gagal` |
| **Nilai kemudahan (skala 1–10)** | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ] [ 6 ] [ 7 ] [ 8 ] [ 9 ] [ 10 ]` |
| **Kritik dan saran** | |
| **Catatan observer (opsional)** | |

#### Tugas 5 (T5)

| Field | Isian |
| --- | --- |
| **Tugas yang diuji** | Mengaktifkan Mode Fokus lalu lanjut menulis |
| **Timestamp mulai** | `__:__:__` |
| **Timestamp selesai** | `__:__:__` |
| **Status** | `[ ] Berhasil` &nbsp; `[ ] Berhasil sebagian` &nbsp; `[ ] Gagal` |
| **Nilai kemudahan (skala 1–10)** | `[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ] [ 6 ] [ 7 ] [ 8 ] [ 9 ] [ 10 ]` |
| **Kritik dan saran** | |
| **Catatan observer (opsional)** | |

### 5.3 Ringkasan Wawancara Akhir Sesi

- **Bagian paling membingungkan:** `__________________________________________________`
- **Bagian paling membantu:** `__________________________________________________`
- **Saran umum peserta:** `__________________________________________________`

---

## 6. Tabel Rekap Hasil per Tugas (Lintas Peserta)

Isi tabel ini setelah seluruh sesi peserta selesai untuk melihat pola keberhasilan dan tingkat kemudahan tiap tugas.

- **Jumlah Peserta:** `___`
- **Rata-rata Nilai Keseluruhan (1–10):** `___ / 10`

| Kode | Tugas yang Diuji | Berhasil | Berhasil sebagian | Gagal | Rata-rata Durasi | Rata-rata Nilai Kemudahan (1–10) | Ringkasan Temuan Utama |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **T1** | Membuat novel baru dari Dashboard | | | | | | |
| **T2** | Menambah chapter baru di halaman Editor | | | | | | |
| **T3** | Menulis draf dan memastikan autosave/word count berjalan | | | | | | |
| **T4** | Mengubah tema di halaman Pengaturan | | | | | | |
| **T5** | Mengaktifkan Mode Fokus lalu lanjut menulis | | | | | | |

---

## 7. Klasifikasi Temuan & Prioritas Perbaikan

### 7.1 Tingkat Keparahan

| Tingkat | Definisi | Tindakan |
| --- | --- | --- |
| **Berat** | Peserta gagal menyelesaikan tugas inti atau salah paham yang menghentikan alur | Perbaiki sebelum iterasi berikutnya |
| **Sedang** | Tugas selesai tetapi dengan kebingungan, salah klik berulang, atau butuh waktu jauh lebih lama | Perbaiki pada iterasi berikutnya |
| **Ringan** | Gangguan kecil yang tidak menghambat tugas (mis. label kurang jelas) | Masukkan ke backlog perbaikan |

### 7.2 Daftar Temuan Lintas Peserta

| ID | Temuan | Tugas Terkait | Bukti (Peserta / Kutipan) | Frekuensi | Keparahan | Rekomendasi Perbaikan |
| --- | --- | --- | --- | --- | --- | --- |
| F01 | | | | | | |
| F02 | | | | | | |

---

## 8. Prosedur Pelaksanaan & Etika

### 8.1 Sebelum Sesi

1. Jalankan sesi bersih dengan skrip `.\scripts\start-ut-session.ps1 -ParticipantCode P01` (atau jalankan backend `go run .` + frontend `npm run dev` dengan `DATA_FILE` sementara).
2. Buka halaman peserta (`http://localhost:5173/`) pada perangkat uji dan halaman fasilitator (`http://localhost:5173/ut`) pada perangkat observer.
3. Siapkan perekam layar (dengan izin) dan bacakan Lampiran A serta minta persetujuan Lampiran C.

### 8.2 Saat Sesi (±30–45 menit)

1. **Pembuka (5 menit):** tegaskan bahwa aplikasi yang diuji, bukan kemampuan peserta.
2. **Pemanasan (5 menit):** gali kebiasaan menulis dan pengalaman Markdown peserta.
3. **Pengerjaan Tugas T1–T5 (±20 menit):** catat timestamp mulai dan selesai, amati tanpa menuntun kecuali peserta benar-benar macet (catat sebagai temuan).
4. **Evaluasi & Penutup (±10 menit):** minta nilai kemudahan (1–10) per tugas, kritik dan saran, serta nilai keseluruhan (1–10).

### 8.3 Etika dan Privasi

- Gunakan kode anonim (`P01`, `P02`, …) pada laporan publikasi; simpan nama/inisial secara terpisah bila diperlukan.
- Peserta berhak menghentikan sesi kapan saja tanpa konsekuensi.
- Draf tulisan peserta pada `DATA_FILE` sementara dihapus setelah sesi berakhir.

---

## Lampiran A — Skrip Pembuka Fasilitator

> “Terima kasih sudah meluangkan waktu. Hari ini kami menguji aplikasi menulis novel yang sedang kami kembangkan, bukan menguji kemampuan Anda. Tidak ada jawaban benar atau salah. Selama sesi, mohon kerjakan tugas sambil menjelaskan apa yang Anda pikirkan dan rasakan. Kalau ada yang membingungkan, itu justru temuan berharga. Saya tidak akan banyak membantu karena kami ingin melihat pengalaman Anda yang sebenarnya. Anda boleh berhenti kapan saja. Apakah Anda setuju sesi ini direkam?”

## Lampiran B — Pertanyaan Probing

- “Apa yang Anda harapkan terjadi saat mengklik tombol itu?”
- “Mengapa Anda memilih langkah tersebut?”
- “Apa yang membuat bagian ini terasa membingungkan?”
- “Apakah Anda yakin tulisan Anda sudah tersimpan? Apa yang membuat Anda yakin?”
- “Jika Anda bisa mengubah satu hal dari layar ini, apa itu?”

## Lampiran C — Formulir Persetujuan Singkat

> Saya bersedia mengikuti sesi usability testing ini. Saya memahami bahwa sesi dapat direkam (layar/suara) dan hasilnya dipakai untuk perbaikan aplikasi dengan identitas disamarkan. Saya tahu saya dapat berhenti kapan saja tanpa konsekuensi.
>
> Nama/Inisial: ____________________  Tanggal: ____________________  
> Tanda tangan: ____________________
