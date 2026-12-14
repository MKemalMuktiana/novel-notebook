import { describe, expect, it } from 'vitest';
import {
  UT_SCENARIOS,
  computeDurationSeconds,
  createEmptyParticipant,
  createInitialUTWorkspace,
  formatTaskSeconds,
  generateUTReportMarkdown,
  normalizeUTWorkspace,
  sortFindingsByPriority,
  summarizeTasksResults,
} from './utProtocol';

describe('utProtocol', () => {
  it('defines scenarios T1 through T5 with titles', () => {
    expect(UT_SCENARIOS.map((s) => s.id)).toEqual(['T1', 'T2', 'T3', 'T4', 'T5']);
    expect(UT_SCENARIOS.every((s) => Boolean(s.title && s.scenario))).toBe(true);
  });

  it('computes duration seconds from start and end timestamps', () => {
    expect(computeDurationSeconds('10:00:00', '10:01:05')).toBe(65);
    expect(computeDurationSeconds('10:05:00', '10:04:00')).toBeNull();
    expect(computeDurationSeconds('', '10:00:00')).toBeNull();
  });

  it('sorts findings by severity (Berat > Sedang > Ringan) then frequency', () => {
    const sorted = sortFindingsByPriority([
      { id: 'F01', severity: 'Ringan', frequency: 5 },
      { id: 'F02', severity: 'Berat', frequency: 2 },
      { id: 'F03', severity: 'Sedang', frequency: 4 },
      { id: 'F04', severity: 'Berat', frequency: 4 },
    ]);
    expect(sorted.map((f) => f.id)).toEqual(['F04', 'F02', 'F03', 'F01']);
  });

  it('summarizes per-task results and overall score across participants', () => {
    const p1 = createEmptyParticipant(1);
    p1.participantName = 'Rina S.';
    p1.sessionDate = '2026-12-08';
    p1.overallScore = 9;
    p1.tasks.T1 = {
      ...p1.tasks.T1,
      status: 'Berhasil',
      startTime: '09:00:00',
      endTime: '09:01:05',
      easeScore: 9,
      feedback: 'Cepat ditemukan',
      observerNotes: 'Langsung klik Novel Baru',
    };

    const p2 = createEmptyParticipant(2);
    p2.participantName = 'Budi';
    p2.sessionDate = '2026-12-08';
    p2.overallScore = 7;
    p2.tasks.T1 = {
      ...p2.tasks.T1,
      status: 'Berhasil sebagian',
      startTime: '09:30:00',
      endTime: '09:30:45',
      easeScore: 7,
      feedback: 'Sempat ragu tombol simpan',
      observerNotes: '',
    };

    const summary = summarizeTasksResults([p1, p2]);
    expect(summary.participantCount).toBe(2);
    expect(summary.avgOverallScore).toBe(8);
    expect(summary.rows[0]).toMatchObject({
      id: 'T1',
      success: 1,
      partial: 1,
      fail: 0,
      pending: 0,
      avgEaseScore: 8,
      avgDurationSec: 55,
    });
  });

  it('normalizes legacy participant shape cleanly', () => {
    const normalized = normalizeUTWorkspace({
      participants: [
        {
          id: 'legacy_1',
          code: 'P01',
          dateTime: '2026-12-08T10:00',
          tasks: {
            T1: {
              status: 'Berhasil Sebagian',
              durationSec: 40,
              obstacle: 'Ragu tombol',
              quote: 'Oh di sini',
            },
          },
        },
      ],
    });

    expect(normalized.participants[0].sessionDate).toBe('2026-12-08');
    expect(normalized.participants[0].tasks.T1.status).toBe('Berhasil sebagian');
    expect(normalized.participants[0].tasks.T1.observerNotes).toBe('Ragu tombol | Oh di sini');
  });

  it('generates Markdown report with formative summary, profile, and task recap', () => {
    const workspace = createInitialUTWorkspace();
    const p1 = createEmptyParticipant(1);
    p1.participantName = 'Ayu';
    p1.sessionDate = '2026-12-08';
    p1.overallScore = 8;
    p1.tasks.T1.status = 'Berhasil';
    p1.tasks.T1.startTime = '10:00:00';
    p1.tasks.T1.endTime = '10:01:05';
    p1.tasks.T1.durationSec = 65;
    p1.tasks.T1.easeScore = 9;
    p1.tasks.T1.feedback = 'Jelas';

    workspace.participants = [p1];
    workspace.findings = [
      {
        id: 'F01',
        title: 'Status tersimpan kurang menonjol',
        taskId: 'T3',
        evidence: 'P01 ragu apakah draf tersimpan',
        frequency: 1,
        severity: 'Sedang',
        recommendation: 'Tampilkan indikator Tersimpan sejak awal',
      },
    ];

    const md = generateUTReportMarkdown(workspace);
    expect(md).toContain('# Laporan Hasil Formative Usability Testing: Novel Notebook Web App');
    expect(md).toContain('## 2. Ringkasan Metode Formative');
    expect(md).toContain('## 3. Profil Peserta');
    expect(md).toContain('## 4. Tabel Rekap Hasil per Tugas');
    expect(md).toContain('| T1 | Membuat novel baru dari Dashboard | 1 | 0 | 0 | 0 | 01:05 | 9 |');
    expect(md).toContain('| F01 | Status tersimpan kurang menonjol | T3 |');
    expect(formatTaskSeconds(p1.tasks.T1.durationSec)).toBe('01:05');
  });
});
