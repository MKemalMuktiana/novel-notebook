export const UT_SCENARIOS = [
  {
    id: 'T1',
    title: 'Membuat novel baru dari Dashboard',
    scenario:
      'Bayangkan Anda ingin mulai menulis novel baru. Buatlah novel berjudul Langit Senja beserta sinopsis singkat.',
    feature: 'Dashboard -> form novel baru',
    successCriteria: 'Novel muncul di daftar dan editor terbuka',
  },
  {
    id: 'T2',
    title: 'Menambah chapter baru di halaman Editor',
    scenario:
      'Tambahkan satu chapter baru bernama Bab 1: Stasiun pada novel tersebut.',
    feature: 'Editor -> tambah chapter',
    successCriteria: 'Chapter muncul di sidebar dan dapat dipilih',
  },
  {
    id: 'T3',
    title: 'Menulis draf dan memastikan autosave/word count berjalan',
    scenario:
      'Tulis satu paragraf draf di editor, lalu pastikan jumlah kata bertambah dan tulisan Anda tersimpan otomatis tanpa menekan tombol simpan.',
    feature: 'Editor markdown, autosave, word count',
    successCriteria:
      'Word count bertambah dan peserta menyadari indikator status "Tersimpan"',
  },
  {
    id: 'T4',
    title: 'Mengubah tema di halaman Pengaturan',
    scenario: 'Buka halaman Pengaturan dan ubah tampilan aplikasi ke tema gelap.',
    feature: 'Pengaturan -> tema warna',
    successCriteria: 'Tema berubah dan tetap berlaku saat kembali ke editor',
  },
  {
    id: 'T5',
    title: 'Mengaktifkan Mode Fokus lalu lanjut menulis',
    scenario:
      'Aktifkan Mode Fokus di halaman Pengaturan agar sidebar tersembunyi, lalu kembali ke editor dan lanjutkan menulis.',
    feature: 'Pengaturan -> Mode Fokus, editor',
    successCriteria:
      'Sidebar tersembunyi dan peserta dapat menulis serta berpindah chapter',
  },
];

export const TASK_STATUS_OPTIONS = [
  'Belum',
  'Berhasil',
  'Berhasil sebagian',
  'Gagal',
];

export const FORMATIVE_METHOD_SUMMARY = [
  {
    aspect: 'Jenis Pengujian',
    value: 'Formative Usability Testing (berbasis tugas, bukan survei umum)',
    rationale:
      'Fokus menemukan hambatan alur sejak dini dan memperbaikinya sebelum iterasi berikutnya.',
  },
  {
    aspect: 'Teknik Moderasi',
    value: 'Moderated + Think-Aloud',
    rationale:
      'Fasilitator mengamati langsung dan menggali alasan di balik kebingungan peserta.',
  },
  {
    aspect: 'Lingkungan & Prototipe',
    value: 'Aplikasi aktif (React + Go) dengan data sesi bersih',
    rationale:
      'Menguji interaksi nyata termasuk autosave 500 ms, word count, pergantian tema, dan Mode Fokus.',
  },
  {
    aspect: 'Durasi & Pengukuran',
    value: '±30-45 menit per peserta (5 skenario tugas T1-T5)',
    rationale:
      'Mencatat timestamp mulai/selesai, status tugas, nilai kemudahan (1-10), nilai keseluruhan (1-10), serta kritik dan saran.',
  },
];

export const PARTICIPANT_PROFILE_CRITERIA = [
  {
    label: 'Target Jumlah',
    detail: '5-8 peserta per iterasi (cukup untuk menangkap mayoritas masalah usability utama).',
  },
  {
    label: 'Kriteria Utama',
    detail: 'Penulis individu, pegiat fiksi, atau mahasiswa yang pernah menulis cerita/draf panjang.',
  },
  {
    label: 'Kriteria Tambahan',
    detail: 'Terbiasa menggunakan aplikasi web; bukan anggota tim pengembang aplikasi.',
  },
  {
    label: 'Variasi Disarankan',
    detail: 'Campuran pengguna yang familier dengan Markdown dan pengguna awam, pada perangkat desktop/mobile.',
  },
];

export const SEVERITY_LEVELS = [
  {
    id: 'Berat',
    definition:
      'Peserta gagal menyelesaikan tugas inti atau salah paham yang menghentikan alur',
    action: 'Perbaiki sebelum iterasi berikutnya',
  },
  {
    id: 'Sedang',
    definition:
      'Tugas selesai tetapi dengan kebingungan, salah klik berulang, atau butuh waktu jauh lebih lama',
    action: 'Perbaiki pada iterasi berikutnya',
  },
  {
    id: 'Ringan',
    definition:
      'Gangguan kecil yang tidak menghambat tugas (mis. label kurang jelas)',
    action: 'Masukkan ke backlog perbaikan',
  },
];

export const PROCEDURE_CHECKLIST = {
  before: [
    'Jalankan backend (go run .) dan frontend (npm run dev).',
    'Pastikan data uji bersih (gunakan DATA_FILE sementara agar data contoh tidak tercampur).',
    'Siapkan perangkat, perekam layar (dengan izin), dan lembar observasi.',
    'Bacakan dan minta persetujuan peserta (Lampiran A & C).',
  ],
  during: [
    'Pembuka (5 menit): jelaskan tujuan, tegaskan yang diuji adalah aplikasi, bukan peserta.',
    'Pemanasan (5 menit): tanyakan kebiasaan menulis dan alat yang biasa dipakai.',
    'Tugas T1-T5 (20 menit): bacakan skenario, catat timestamp mulai/selesai, amati tanpa membantu kecuali peserta macet.',
    'Evaluasi per tugas & akhir sesi: minta nilai kemudahan (1-10), kritik dan saran, serta nilai keseluruhan (1-10).',
    'Penutup (5 menit): terima kasih dan jelaskan bagaimana masukan dipakai untuk perbaikan.',
  ],
  after: [
    'Rapikan catatan observer dan kritik/saran peserta dalam hari yang sama.',
    'Tinjau tabel rekap hasil per tugas (tingkat keberhasilan dan rata-rata kemudahan).',
    'Gabungkan temuan lintas peserta dan urutkan prioritas berdasarkan keparahan & frekuensi.',
    'Terapkan perbaikan lalu lakukan sesi verifikasi ulang dengan skenario yang sama.',
  ],
};

export const APPENDIX_A_SCRIPT =
  'Terima kasih sudah meluangkan waktu. Hari ini kami menguji aplikasi menulis novel yang sedang kami kembangkan, bukan menguji kemampuan Anda. Tidak ada jawaban benar atau salah. Selama sesi, mohon kerjakan tugas sambil menjelaskan apa yang Anda pikirkan dan rasakan. Kalau ada yang membingungkan, itu justru temuan berharga. Saya tidak akan banyak membantu karena kami ingin melihat pengalaman Anda yang sebenarnya. Anda boleh berhenti kapan saja. Apakah Anda setuju sesi ini direkam?';

export const APPENDIX_B_PROBING = [
  'Apa yang Anda harapkan terjadi saat mengklik tombol itu?',
  'Mengapa Anda memilih langkah tersebut?',
  'Apa yang membuat bagian ini terasa membingungkan?',
  'Apakah Anda yakin tulisan Anda sudah tersimpan? Apa yang membuat Anda yakin?',
  'Jika Anda bisa mengubah satu hal dari layar ini, apa itu?',
];

export const APPENDIX_C_CONSENT =
  'Saya bersedia mengikuti sesi usability testing ini. Saya memahami bahwa sesi dapat direkam (layar/suara) dan hasilnya dipakai untuk perbaikan aplikasi dengan identitas disamarkan. Saya tahu saya dapat berhenti kapan saja tanpa konsekuensi.';

export function getCurrentTimeString(date = new Date()) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function computeDurationSeconds(startTime, endTime) {
  const parse = (val) => {
    if (!val || typeof val !== 'string') return null;
    const parts = val.trim().split(':').map(Number);
    if (parts.length < 2 || parts.some((n) => Number.isNaN(n))) return null;
    const [h, m, s = 0] = parts;
    if (h < 0 || h > 23 || m < 0 || m > 59 || s < 0 || s > 59) return null;
    return h * 3600 + m * 60 + s;
  };
  const startSec = parse(startTime);
  const endSec = parse(endTime);
  if (startSec === null || endSec === null) return null;
  if (endSec < startSec) return null;
  return endSec - startSec;
}

export function normalizeTaskStatus(status) {
  if (status === 'Berhasil') return 'Berhasil';
  if (status === 'Berhasil sebagian' || status === 'Berhasil Sebagian') {
    return 'Berhasil sebagian';
  }
  if (status === 'Gagal') return 'Gagal';
  return 'Belum';
}

function createEmptyTaskEntry() {
  return {
    status: 'Belum',
    startTime: '',
    endTime: '',
    durationSec: 0,
    easeScore: '',
    feedback: '',
    observerNotes: '',
    severity: '',
  };
}

export function createEmptyParticipant(index = 1) {
  const code = `P${String(index).padStart(2, '0')}`;
  const today = new Date().toISOString().slice(0, 10);
  const tasks = {};
  for (const t of UT_SCENARIOS) {
    tasks[t.id] = createEmptyTaskEntry();
  }
  return {
    id: `part_${Date.now()}_${index}`,
    code,
    participantName: '',
    sessionDate: today,
    dateTime: new Date().toISOString().slice(0, 16),
    overallScore: '',
    writingHabit: '',
    deviceBrowser: '',
    markdownExperience: 'Belum',
    consentGiven: false,
    tasks,
    mostConfusing: '',
    mostHelpful: '',
    suggestion: '',
  };
}

export function normalizeParticipant(raw, index = 0) {
  const base = createEmptyParticipant(index + 1);
  const rawDate = raw?.sessionDate || (raw?.dateTime ? String(raw.dateTime).slice(0, 10) : base.sessionDate);
  const tasks = {};

  for (const scenario of UT_SCENARIOS) {
    const src = raw?.tasks?.[scenario.id] || {};
    const legacyNotes = [src.obstacle, src.quote].filter(Boolean).join(' | ');
    tasks[scenario.id] = {
      status: normalizeTaskStatus(src.status),
      startTime: src.startTime || '',
      endTime: src.endTime || '',
      durationSec: Number(src.durationSec) || 0,
      easeScore: src.easeScore ?? '',
      feedback: src.feedback || '',
      observerNotes: src.observerNotes ?? legacyNotes,
      severity: src.severity || '',
    };
  }

  return {
    ...base,
    ...raw,
    code: raw?.code || base.code,
    participantName: raw?.participantName ?? '',
    sessionDate: rawDate,
    overallScore: raw?.overallScore ?? '',
    writingHabit: raw?.writingHabit ?? '',
    deviceBrowser: raw?.deviceBrowser ?? '',
    markdownExperience: raw?.markdownExperience || 'Belum',
    consentGiven: Boolean(raw?.consentGiven),
    tasks,
  };
}

export function normalizeUTWorkspace(raw) {
  const fallback = createInitialUTWorkspace();
  if (!raw || typeof raw !== 'object') return fallback;
  const participants =
    Array.isArray(raw.participants) && raw.participants.length > 0
      ? raw.participants.map((p, idx) => normalizeParticipant(p, idx))
      : fallback.participants;

  return {
    meta: { ...fallback.meta, ...(raw.meta || {}) },
    participants,
    findings: Array.isArray(raw.findings) ? raw.findings : [],
  };
}

export function createInitialUTWorkspace() {
  return {
    meta: {
      iterationDate: new Date().toISOString().slice(0, 10),
      environment: 'Lokal (Go + React Vite)',
      executiveSummary: '',
      verificationPlan:
        'Uji ulang tugas T1-T5 pada peserta baru setelah perbaikan prioritas Berat dan Sedang diterapkan.',
    },
    participants: [createEmptyParticipant(1)],
    findings: [],
  };
}

function severityRank(sev) {
  if (sev === 'Berat') return 0;
  if (sev === 'Sedang') return 1;
  if (sev === 'Ringan') return 2;
  return 3;
}

export function sortFindingsByPriority(findings) {
  return [...findings].sort((a, b) => {
    const rankDiff = severityRank(a.severity) - severityRank(b.severity);
    if (rankDiff !== 0) return rankDiff;
    return (Number(b.frequency) || 0) - (Number(a.frequency) || 0);
  });
}

export function formatTaskSeconds(seconds) {
  const sec = Math.max(0, Math.floor(Number(seconds) || 0));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function summarizeTasksResults(participants = []) {
  const rows = UT_SCENARIOS.map((scenario) => {
    let success = 0;
    let partial = 0;
    let fail = 0;
    let pending = 0;
    let easeSum = 0;
    let easeCount = 0;
    let durationSum = 0;
    let durationCount = 0;

    for (const p of participants) {
      const task = p.tasks?.[scenario.id] || {};
      const status = normalizeTaskStatus(task.status);
      if (status === 'Berhasil') success += 1;
      else if (status === 'Berhasil sebagian') partial += 1;
      else if (status === 'Gagal') fail += 1;
      else pending += 1;

      const ease = Number(task.easeScore);
      if (task.easeScore !== '' && !Number.isNaN(ease) && ease >= 1 && ease <= 10) {
        easeSum += ease;
        easeCount += 1;
      }

      const computedDur = computeDurationSeconds(task.startTime, task.endTime);
      const effectiveDur = computedDur !== null ? computedDur : Number(task.durationSec) || 0;
      if (effectiveDur > 0 || status !== 'Belum') {
        durationSum += effectiveDur;
        durationCount += 1;
      }
    }

    const testedCount = success + partial + fail;
    return {
      id: scenario.id,
      title: scenario.title,
      feature: scenario.feature,
      testedCount,
      success,
      partial,
      fail,
      pending,
      avgEaseScore: easeCount > 0 ? Number((easeSum / easeCount).toFixed(1)) : null,
      avgDurationSec: durationCount > 0 ? Math.round(durationSum / durationCount) : null,
    };
  });

  let overallSum = 0;
  let overallCount = 0;
  for (const p of participants) {
    const score = Number(p.overallScore);
    if (p.overallScore !== '' && !Number.isNaN(score) && score >= 1 && score <= 10) {
      overallSum += score;
      overallCount += 1;
    }
  }

  return {
    rows,
    participantCount: participants.length,
    avgOverallScore: overallCount > 0 ? Number((overallSum / overallCount).toFixed(1)) : null,
  };
}

export function generateUTReportMarkdown(workspace) {
  const normalized = normalizeUTWorkspace(workspace);
  const participants = normalized.participants;
  const findings = sortFindingsByPriority(normalized.findings);
  const meta = normalized.meta;
  const recap = summarizeTasksResults(participants);

  const lines = [];
  lines.push('# Laporan Hasil Formative Usability Testing: Novel Notebook Web App');
  lines.push('');
  lines.push(`- **Tanggal Iterasi:** ${meta.iterationDate || '-'}`);
  lines.push(`- **Jumlah Peserta:** ${participants.length}`);
  lines.push(`- **Lingkungan:** ${meta.environment || 'Lokal (Go + React Vite)'}`);
  lines.push(
    `- **Rata-rata Nilai Keseluruhan (1-10):** ${recap.avgOverallScore !== null ? `${recap.avgOverallScore} / 10` : '-'}`,
  );
  lines.push('');

  lines.push('## 1. Ringkasan Eksekutif');
  lines.push('');
  lines.push(
    meta.executiveSummary?.trim() ||
      (findings.length > 0
        ? `Ditemukan ${findings.length} temuan usability dari ${participants.length} sesi peserta.`
        : 'Belum ada ringkasan eksekutif yang diisi.'),
  );
  lines.push('');

  lines.push('## 2. Ringkasan Metode Formative');
  lines.push('');
  lines.push('| Aspek | Pilihan | Alasan |');
  lines.push('| --- | --- | --- |');
  for (const item of FORMATIVE_METHOD_SUMMARY) {
    lines.push(`| ${item.aspect} | ${item.value} | ${item.rationale} |`);
  }
  lines.push('');

  lines.push('## 3. Profil Peserta');
  lines.push('');
  lines.push('| Kode | Nama/Inisial | Tanggal Sesi | Pengalaman Markdown | Kebiasaan Menulis | Perangkat/Browser | Nilai Keseluruhan (1-10) |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- |');
  for (const p of participants) {
    lines.push(
      `| ${p.code || '-'} | ${p.participantName || '-'} | ${p.sessionDate || '-'} | ${p.markdownExperience || '-'} | ${p.writingHabit || '-'} | ${p.deviceBrowser || '-'} | ${p.overallScore !== '' ? p.overallScore : '-'} |`,
    );
  }
  lines.push('');

  lines.push('## 4. Tabel Rekap Hasil per Tugas');
  lines.push('');
  lines.push(
    '| Kode | Tugas yang Diuji | Berhasil | Berhasil sebagian | Gagal | Belum Diuji | Rata-rata Durasi | Rata-rata Kemudahan (1-10) |',
  );
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const row of recap.rows) {
    lines.push(
      `| ${row.id} | ${row.title} | ${row.success} | ${row.partial} | ${row.fail} | ${row.pending} | ${row.avgDurationSec !== null ? formatTaskSeconds(row.avgDurationSec) : '-'} | ${row.avgEaseScore !== null ? row.avgEaseScore : '-'} |`,
    );
  }
  lines.push('');

  lines.push('## 5. Temuan Utama & Prioritas Perbaikan');
  lines.push('');
  if (findings.length === 0) {
    lines.push('Belum ada temuan yang dicatat.');
  } else {
    lines.push(
      '| ID | Temuan | Tugas terkait | Bukti (peserta/kutipan) | Frekuensi | Keparahan | Rekomendasi |',
    );
    lines.push('| --- | --- | --- | --- | --- | --- | --- |');
    for (const f of findings) {
      lines.push(
        `| ${f.id} | ${f.title || '-'} | ${f.taskId || '-'} | ${f.evidence || '-'} | ${f.frequency || 1} | ${f.severity || '-'} | ${f.recommendation || '-'} |`,
      );
    }
  }
  lines.push('');

  lines.push('## 6. Rencana Verifikasi');
  lines.push('');
  lines.push(
    meta.verificationPlan?.trim() ||
      'Uji ulang skenario T1-T5 setelah perbaikan dilakukan.',
  );
  lines.push('');

  lines.push('## 7. Detail Observasi Sesi Peserta');
  lines.push('');
  for (const p of participants) {
    const label = p.participantName ? `${p.code} — ${p.participantName}` : p.code;
    lines.push(`### ${label}`);
    lines.push(
      `- **Tanggal Sesi:** ${p.sessionDate || '-'} | **Nilai Keseluruhan:** ${p.overallScore !== '' ? `${p.overallScore}/10` : '-'} | **Perangkat/Browser:** ${p.deviceBrowser || '-'} | **Markdown:** ${p.markdownExperience || '-'} | **Persetujuan:** ${p.consentGiven ? 'Ya' : 'Belum'}`,
    );
    lines.push('');
    lines.push(
      '| Tugas | Tugas yang Diuji | Mulai | Selesai | Durasi | Status | Kemudahan (1-10) | Kritik dan Saran | Catatan Observer |',
    );
    lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const scenario of UT_SCENARIOS) {
      const row = p.tasks?.[scenario.id] || {};
      const computedDur = computeDurationSeconds(row.startTime, row.endTime);
      const durText = formatTaskSeconds(computedDur !== null ? computedDur : row.durationSec);
      lines.push(
        `| ${scenario.id} | ${scenario.title} | ${row.startTime || '-'} | ${row.endTime || '-'} | ${durText} | ${row.status || 'Belum'} | ${row.easeScore !== '' && row.easeScore !== undefined ? row.easeScore : '-'} | ${row.feedback || '-'} | ${row.observerNotes || '-'} |`,
      );
    }
    lines.push('');
    lines.push(`- **Bagian paling membingungkan:** ${p.mostConfusing || '-'}`);
    lines.push(`- **Bagian paling membantu:** ${p.mostHelpful || '-'}`);
    lines.push(`- **Saran umum peserta:** ${p.suggestion || '-'}`);
    lines.push('');
  }

  return lines.join('\n');
}
