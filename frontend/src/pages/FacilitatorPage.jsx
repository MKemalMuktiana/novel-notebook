import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  ClipboardList,
  Copy,
  Download,
  FileText,
  Play,
  Plus,
  RotateCcw,
  Square,
  Trash2,
  Users,
} from 'lucide-react';
import { api } from '../api/client';
import { Navbar } from '../components/Navbar';
import {
  APPENDIX_A_SCRIPT,
  APPENDIX_B_PROBING,
  APPENDIX_C_CONSENT,
  FORMATIVE_METHOD_SUMMARY,
  PARTICIPANT_PROFILE_CRITERIA,
  PROCEDURE_CHECKLIST,
  SEVERITY_LEVELS,
  TASK_STATUS_OPTIONS,
  UT_SCENARIOS,
  computeDurationSeconds,
  createEmptyParticipant,
  createInitialUTWorkspace,
  formatTaskSeconds,
  generateUTReportMarkdown,
  getCurrentTimeString,
  normalizeUTWorkspace,
  sortFindingsByPriority,
  summarizeTasksResults,
} from '../data/utProtocol';

const LOCAL_UT_KEY = 'novel-notebook-ut-workspace';
const SCORE_SCALE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function loadLocalWorkspace() {
  try {
    const raw = localStorage.getItem(LOCAL_UT_KEY);
    if (!raw) return createInitialUTWorkspace();
    const parsed = JSON.parse(raw);
    return normalizeUTWorkspace(parsed);
  } catch {
    return createInitialUTWorkspace();
  }
}

function ScaleSelector({ idPrefix, value, onChange, label, lowLabel, highLabel }) {
  const numericValue = value === '' || value === undefined ? null : Number(value);
  return (
    <div>
      <div className="ut-scale-header">
        <span className="field-label" style={{ marginBottom: 0 }}>
          {label}
        </span>
        <span className="ut-scale-value">
          {numericValue !== null && !Number.isNaN(numericValue)
            ? `${numericValue} / 10`
            : 'Belum dinilai'}
        </span>
      </div>
      <div className="ut-scale-group" role="group" aria-label={label}>
        {SCORE_SCALE.map((num) => {
          const active = numericValue === num;
          return (
            <button
              key={num}
              id={`${idPrefix}-${num}`}
              type="button"
              className={`ut-scale-btn ${active ? 'active' : ''}`}
              aria-pressed={active}
              onClick={() => onChange(active ? '' : num)}
            >
              {num}
            </button>
          );
        })}
      </div>
      <div className="ut-scale-hints">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
    </div>
  );
}

export function FacilitatorPage() {
  const [workspace, setWorkspace] = useState(loadLocalWorkspace);
  const [activeTab, setActiveTab] = useState('observasi');
  const [activeParticipantId, setActiveParticipantId] = useState(
    () => loadLocalWorkspace().participants[0]?.id || '',
  );
  const [syncStatus, setSyncStatus] = useState('idle');
  const [copiedReport, setCopiedReport] = useState(false);

  // Per-task stopwatch state
  const [runningTaskId, setRunningTaskId] = useState('');
  const syncTimerRef = useRef(null);

  // Findings form state
  const [findingTitle, setFindingTitle] = useState('');
  const [findingTaskId, setFindingTaskId] = useState('T1');
  const [findingEvidence, setFindingEvidence] = useState('');
  const [findingFrequency, setFindingFrequency] = useState(1);
  const [findingSeverity, setFindingSeverity] = useState('Sedang');
  const [findingRecommendation, setFindingRecommendation] = useState('');

  // Load workspace from backend on mount if available and non-empty.
  useEffect(() => {
    let active = true;
    api
      .getUTWorkspace()
      .then((remote) => {
        if (!active || !remote) return;
        if (Array.isArray(remote.participants) && remote.participants.length > 0) {
          const normalized = normalizeUTWorkspace(remote);
          setWorkspace(normalized);
          setActiveParticipantId(normalized.participants[0].id);
        }
      })
      .catch(() => {
        // Fallback to localStorage seamlessly.
      });
    return () => {
      active = false;
    };
  }, []);

  // Persist workspace to localStorage and debounce sync to backend.
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_UT_KEY, JSON.stringify(workspace));
    } catch {
      // Ignore storage quota errors.
    }

    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      setSyncStatus('saving');
      api
        .saveUTWorkspace(workspace)
        .then(() => setSyncStatus('saved'))
        .catch(() => setSyncStatus('local'));
    }, 500);

    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [workspace]);

  // Stopwatch tick every 1 second for the active participant & runningTaskId.
  useEffect(() => {
    if (!runningTaskId || !activeParticipantId) return undefined;
    const interval = setInterval(() => {
      setWorkspace((prev) => ({
        ...prev,
        participants: prev.participants.map((p) => {
          if (p.id !== activeParticipantId) return p;
          const prevTask = p.tasks?.[runningTaskId] || { durationSec: 0 };
          return {
            ...p,
            tasks: {
              ...p.tasks,
              [runningTaskId]: {
                ...prevTask,
                durationSec: (Number(prevTask.durationSec) || 0) + 1,
              },
            },
          };
        }),
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, [runningTaskId, activeParticipantId]);

  const activeParticipant = useMemo(() => {
    return (
      workspace.participants.find((p) => p.id === activeParticipantId) ||
      workspace.participants[0] ||
      null
    );
  }, [workspace.participants, activeParticipantId]);

  const recapSummary = useMemo(
    () => summarizeTasksResults(workspace.participants || []),
    [workspace.participants],
  );

  const updateParticipant = (participantId, updater) => {
    setWorkspace((prev) => ({
      ...prev,
      participants: prev.participants.map((p) =>
        p.id === participantId ? updater(p) : p,
      ),
    }));
  };

  const handleAddParticipant = () => {
    const nextIndex = workspace.participants.length + 1;
    const created = createEmptyParticipant(nextIndex);
    setRunningTaskId('');
    setWorkspace((prev) => ({
      ...prev,
      participants: [...prev.participants, created],
    }));
    setActiveParticipantId(created.id);
  };

  const handleDeleteParticipant = (participantId) => {
    if (workspace.participants.length <= 1) return;
    const target = workspace.participants.find((p) => p.id === participantId);
    if (!window.confirm(`Hapus catatan peserta ${target?.code || ''}?`)) return;
    setRunningTaskId('');
    setWorkspace((prev) => {
      const remaining = prev.participants.filter((p) => p.id !== participantId);
      if (activeParticipantId === participantId && remaining[0]) {
        setActiveParticipantId(remaining[0].id);
      }
      return { ...prev, participants: remaining };
    });
  };

  const handleTaskFieldChange = (taskId, field, value) => {
    if (!activeParticipant) return;
    updateParticipant(activeParticipant.id, (p) => {
      const currentTask = p.tasks?.[taskId] || {};
      const nextTask = {
        ...currentTask,
        [field]: value,
      };
      if (field === 'startTime' || field === 'endTime') {
        const computed = computeDurationSeconds(nextTask.startTime, nextTask.endTime);
        if (computed !== null) {
          nextTask.durationSec = computed;
        }
      }
      return {
        ...p,
        tasks: {
          ...p.tasks,
          [taskId]: nextTask,
        },
      };
    });
  };

  const handleStartTask = (taskId) => {
    if (!activeParticipant) return;
    const nowStr = getCurrentTimeString();
    updateParticipant(activeParticipant.id, (p) => {
      const prevTask = p.tasks?.[taskId] || {};
      return {
        ...p,
        tasks: {
          ...p.tasks,
          [taskId]: {
            ...prevTask,
            startTime: prevTask.startTime || nowStr,
          },
        },
      };
    });
    setRunningTaskId(taskId);
  };

  const handleFinishTask = (taskId) => {
    if (!activeParticipant) return;
    const nowStr = getCurrentTimeString();
    if (runningTaskId === taskId) {
      setRunningTaskId('');
    }
    updateParticipant(activeParticipant.id, (p) => {
      const prevTask = p.tasks?.[taskId] || {};
      const startTime = prevTask.startTime || nowStr;
      const computed = computeDurationSeconds(startTime, nowStr);
      return {
        ...p,
        tasks: {
          ...p.tasks,
          [taskId]: {
            ...prevTask,
            startTime,
            endTime: nowStr,
            durationSec: computed !== null ? computed : prevTask.durationSec || 0,
          },
        },
      };
    });
  };

  const handleResetTaskTiming = (taskId) => {
    if (!activeParticipant) return;
    if (runningTaskId === taskId) setRunningTaskId('');
    updateParticipant(activeParticipant.id, (p) => ({
      ...p,
      tasks: {
        ...p.tasks,
        [taskId]: {
          ...p.tasks?.[taskId],
          startTime: '',
          endTime: '',
          durationSec: 0,
        },
      },
    }));
  };

  const handleAddFinding = (event) => {
    event.preventDefault();
    if (!findingTitle.trim()) return;

    const nextNum = (workspace.findings?.length || 0) + 1;
    const nextId = `F${String(nextNum).padStart(2, '0')}`;

    const newFinding = {
      id: nextId,
      title: findingTitle.trim(),
      taskId: findingTaskId,
      evidence: findingEvidence.trim(),
      frequency: Math.max(1, Number(findingFrequency) || 1),
      severity: findingSeverity,
      recommendation: findingRecommendation.trim(),
    };

    setWorkspace((prev) => ({
      ...prev,
      findings: [...(prev.findings || []), newFinding],
    }));
    setFindingTitle('');
    setFindingEvidence('');
    setFindingFrequency(1);
    setFindingRecommendation('');
  };

  const handleDeleteFinding = (findingId) => {
    setWorkspace((prev) => ({
      ...prev,
      findings: (prev.findings || []).filter((f) => f.id !== findingId),
    }));
  };

  const sortedFindings = useMemo(
    () => sortFindingsByPriority(workspace.findings || []),
    [workspace.findings],
  );

  const reportMarkdown = useMemo(
    () => generateUTReportMarkdown(workspace),
    [workspace],
  );

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(reportMarkdown);
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    } catch {
      // Clipboard may be unavailable in test environments.
    }
  };

  const handleDownloadReport = () => {
    const blob = new Blob([reportMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ut-report-${workspace.meta?.iterationDate || 'session'}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const completedTasksCount = useMemo(() => {
    if (!activeParticipant) return 0;
    return UT_SCENARIOS.filter((s) => {
      const st = activeParticipant.tasks?.[s.id]?.status;
      return st && st !== 'Belum';
    }).length;
  }, [activeParticipant]);

  return (
    <div className="app-shell">
      <Navbar />

      <main className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Formative Usability Testing</h1>
            <p className="page-subtitle">
              Pengujian berbasis tugas (T1–T5) untuk mengevaluasi alur menulis, tema, dan Mode Fokus.
            </p>
          </div>
          <span className="metric-pill">
            {syncStatus === 'saving'
              ? 'Menyimpan...'
              : syncStatus === 'saved'
                ? 'Tersimpan di server'
                : 'Tersimpan lokal'}
          </span>
        </div>
        <div className="ut-tabs" role="tablist" aria-label="Menu fasilitator usability testing">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'observasi'}
            className={`ut-tab ${activeTab === 'observasi' ? 'active' : ''}`}
            onClick={() => setActiveTab('observasi')}
          >
            <Users size={16} aria-hidden="true" />
            <span>Lembar Observasi</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'rekap'}
            className={`ut-tab ${activeTab === 'rekap' ? 'active' : ''}`}
            onClick={() => setActiveTab('rekap')}
          >
            <BarChart3 size={16} aria-hidden="true" />
            <span>Metode, Profil &amp; Rekap</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'temuan'}
            className={`ut-tab ${activeTab === 'temuan' ? 'active' : ''}`}
            onClick={() => setActiveTab('temuan')}
          >
            <AlertTriangle size={16} aria-hidden="true" />
            <span>Temuan &amp; Prioritas ({workspace.findings?.length || 0})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'panduan'}
            className={`ut-tab ${activeTab === 'panduan' ? 'active' : ''}`}
            onClick={() => setActiveTab('panduan')}
          >
            <ClipboardList size={16} aria-hidden="true" />
            <span>Panduan &amp; Lampiran</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'laporan'}
            className={`ut-tab ${activeTab === 'laporan' ? 'active' : ''}`}
            onClick={() => setActiveTab('laporan')}
          >
            <FileText size={16} aria-hidden="true" />
            <span>Laporan Hasil</span>
          </button>
        </div>

        {activeTab === 'observasi' && activeParticipant && (
          <section aria-label="Lembar observasi peserta berbasis tugas">
            <div className="ut-participant-bar">
              <div className="ut-participant-pills">
                {workspace.participants.map((p) => {
                  const pillLabel = p.participantName
                    ? `${p.code} — ${p.participantName}`
                    : p.code;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`btn ${
                        p.id === activeParticipant.id ? 'btn-primary' : 'btn-secondary'
                      }`}
                      onClick={() => {
                        setRunningTaskId('');
                        setActiveParticipantId(p.id);
                      }}
                    >
                      <span>{pillLabel}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleAddParticipant}
                >
                  <Plus size={16} aria-hidden="true" />
                  <span>Tambah Peserta</span>
                </button>
              </div>
              {workspace.participants.length > 1 && (
                <button
                  type="button"
                  className="btn btn-danger-ghost"
                  onClick={() => handleDeleteParticipant(activeParticipant.id)}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  <span>Hapus {activeParticipant.code}</span>
                </button>
              )}
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
              <div className="ut-card-title-row">
                <h2 className="settings-section-title">
                  Data Sesi &amp; Profil Peserta — {activeParticipant.code}
                </h2>
                <span className="metric-pill">
                  Progres Tugas: {completedTasksCount}/{UT_SCENARIOS.length}
                </span>
              </div>

              <div className="ut-meta-grid" style={{ marginTop: 14 }}>
                <div>
                  <label htmlFor="ut-participant-name" className="field-label">
                    Nama / Inisial Peserta
                  </label>
                  <input
                    id="ut-participant-name"
                    type="text"
                    className="input"
                    placeholder="Contoh: Rina S. / R.S."
                    value={activeParticipant.participantName || ''}
                    onChange={(e) =>
                      updateParticipant(activeParticipant.id, (p) => ({
                        ...p,
                        participantName: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="ut-session-date" className="field-label">
                    Tanggal Sesi
                  </label>
                  <input
                    id="ut-session-date"
                    type="date"
                    className="input"
                    value={activeParticipant.sessionDate || ''}
                    onChange={(e) =>
                      updateParticipant(activeParticipant.id, (p) => ({
                        ...p,
                        sessionDate: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="ut-code" className="field-label">
                    Kode Anonim (Laporan)
                  </label>
                  <input
                    id="ut-code"
                    type="text"
                    className="input"
                    value={activeParticipant.code}
                    onChange={(e) =>
                      updateParticipant(activeParticipant.id, (p) => ({
                        ...p,
                        code: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="ut-meta-grid" style={{ marginTop: 14 }}>
                <div>
                  <label htmlFor="ut-habit" className="field-label">
                    Profil / Kebiasaan Menulis
                  </label>
                  <input
                    id="ut-habit"
                    type="text"
                    className="input"
                    placeholder="Mis. Mahasiswa / penulis fiksi di Docs"
                    value={activeParticipant.writingHabit || ''}
                    onChange={(e) =>
                      updateParticipant(activeParticipant.id, (p) => ({
                        ...p,
                        writingHabit: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="ut-device" className="field-label">
                    Perangkat / Browser
                  </label>
                  <input
                    id="ut-device"
                    type="text"
                    className="input"
                    placeholder="Contoh: Laptop Windows / Chrome"
                    value={activeParticipant.deviceBrowser || ''}
                    onChange={(e) =>
                      updateParticipant(activeParticipant.id, (p) => ({
                        ...p,
                        deviceBrowser: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="ut-markdown" className="field-label">
                    Pengalaman Markdown
                  </label>
                  <select
                    id="ut-markdown"
                    className="select"
                    value={activeParticipant.markdownExperience || 'Belum'}
                    onChange={(e) =>
                      updateParticipant(activeParticipant.id, (p) => ({
                        ...p,
                        markdownExperience: e.target.value,
                      }))
                    }
                  >
                    <option value="Belum">Belum</option>
                    <option value="Pernah">Pernah</option>
                  </select>
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <ScaleSelector
                  idPrefix="ut-overall-score"
                  label="Nilai Keseluruhan (Skala 1–10)"
                  value={activeParticipant.overallScore}
                  lowLabel="1 — Sangat sulit digunakan"
                  highLabel="10 — Sangat mudah & nyaman"
                  onChange={(val) =>
                    updateParticipant(activeParticipant.id, (p) => ({
                      ...p,
                      overallScore: val,
                    }))
                  }
                />
              </div>

              <div style={{ marginTop: 14 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={Boolean(activeParticipant.consentGiven)}
                    onChange={(e) =>
                      updateParticipant(activeParticipant.id, (p) => ({
                        ...p,
                        consentGiven: e.target.checked,
                      }))
                    }
                  />
                  <span>Peserta menyetujui perekaman dan etika sesi (Lampiran C)</span>
                </label>
              </div>
            </div>

            <div className="ut-tasks-list">
              {UT_SCENARIOS.map((item) => {
                const taskData = activeParticipant.tasks?.[item.id] || {};
                const isRunning = runningTaskId === item.id;
                const computedDur = computeDurationSeconds(
                  taskData.startTime,
                  taskData.endTime,
                );
                const displayDur =
                  computedDur !== null ? computedDur : taskData.durationSec;

                return (
                  <article key={item.id} className="card">
                    <div className="ut-task-header">
                      <div style={{ flex: 1, minWidth: 260 }}>
                        <div className="ut-task-title-line">
                          <span className="ut-task-badge">{item.id}</span>
                          <strong>Tugas yang diuji: {item.title}</strong>
                        </div>
                        <p style={{ margin: '8px 0 4px', fontSize: '0.95rem' }}>
                          <strong>Skenario:</strong> &ldquo;{item.scenario}&rdquo;
                        </p>
                        <p
                          style={{
                            margin: 0,
                            fontSize: '0.83rem',
                            color: 'var(--color-text-secondary)',
                          }}
                        >
                          Alur: {item.feature} &middot; Kriteria berhasil:{' '}
                          {item.successCriteria}
                        </p>
                      </div>

                      <div className="ut-timer-box">
                        <span className="metric-pill" title="Durasi tugas">
                          {formatTaskSeconds(displayDur)}
                        </span>
                        {!isRunning ? (
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => handleStartTask(item.id)}
                            aria-label={`Mulai ${item.id}`}
                          >
                            <Play size={15} aria-hidden="true" />
                            <span>Mulai</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => handleFinishTask(item.id)}
                            aria-label={`Selesai ${item.id}`}
                          >
                            <Square size={14} aria-hidden="true" />
                            <span>Selesai</span>
                          </button>
                        )}
                        {!isRunning && (
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => handleFinishTask(item.id)}
                            title="Catat timestamp selesai sekarang"
                            aria-label={`Catat selesai ${item.id}`}
                          >
                            <span>Catat Selesai</span>
                          </button>
                        )}
                        <button
                          type="button"
                          className="icon-btn"
                          title={`Reset waktu ${item.id}`}
                          aria-label={`Reset waktu ${item.id}`}
                          onClick={() => handleResetTaskTiming(item.id)}
                        >
                          <RotateCcw size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="ut-task-timing-row">
                      <div>
                        <label htmlFor={`start-${item.id}`} className="field-label">
                          Timestamp Mulai
                        </label>
                        <input
                          id={`start-${item.id}`}
                          type="time"
                          step="1"
                          className="input"
                          value={taskData.startTime || ''}
                          onChange={(e) =>
                            handleTaskFieldChange(item.id, 'startTime', e.target.value)
                          }
                        />
                      </div>
                      <div>
                        <label htmlFor={`end-${item.id}`} className="field-label">
                          Timestamp Selesai
                        </label>
                        <input
                          id={`end-${item.id}`}
                          type="time"
                          step="1"
                          className="input"
                          value={taskData.endTime || ''}
                          onChange={(e) =>
                            handleTaskFieldChange(item.id, 'endTime', e.target.value)
                          }
                        />
                      </div>
                      <div>
                        <span className="field-label">Status Tugas</span>
                        <div
                          className="ut-status-group"
                          role="group"
                          aria-label={`Status ${item.id}`}
                        >
                          {TASK_STATUS_OPTIONS.map((opt) => {
                            const active = (taskData.status || 'Belum') === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                className={`ut-status-btn ${active ? 'active' : ''}`}
                                aria-pressed={active}
                                onClick={() =>
                                  handleTaskFieldChange(item.id, 'status', opt)
                                }
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div style={{ marginTop: 14 }}>
                      <ScaleSelector
                        idPrefix={`ease-${item.id}`}
                        label="Nilai Kemudahan (Skala 1–10)"
                        value={taskData.easeScore}
                        lowLabel="1 — Sangat sulit"
                        highLabel="10 — Sangat mudah"
                        onChange={(val) =>
                          handleTaskFieldChange(item.id, 'easeScore', val)
                        }
                      />
                    </div>

                    <div className="ut-meta-grid" style={{ marginTop: 14 }}>
                      <div>
                        <label htmlFor={`feedback-${item.id}`} className="field-label">
                          Kritik dan Saran
                        </label>
                        <textarea
                          id={`feedback-${item.id}`}
                          className="textarea"
                          rows={2}
                          placeholder="Masukan langsung peserta untuk tugas ini..."
                          value={taskData.feedback || ''}
                          onChange={(e) =>
                            handleTaskFieldChange(item.id, 'feedback', e.target.value)
                          }
                        />
                      </div>
                      <div>
                        <label htmlFor={`observer-${item.id}`} className="field-label">
                          Catatan Observer (opsional)
                        </label>
                        <textarea
                          id={`observer-${item.id}`}
                          className="textarea"
                          rows={2}
                          placeholder="Momen ragu, salah klik, kutipan think-aloud..."
                          value={taskData.observerNotes || ''}
                          onChange={(e) =>
                            handleTaskFieldChange(
                              item.id,
                              'observerNotes',
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="card" style={{ marginTop: 20 }}>
              <h2 className="settings-section-title" style={{ marginBottom: 14 }}>
                Ringkasan Wawancara Akhir Sesi — {activeParticipant.code}
              </h2>
              <div className="form-grid">
                <div className="ut-meta-grid">
                  <div>
                    <label htmlFor="ut-confusing" className="field-label">
                      Bagian paling membingungkan
                    </label>
                    <input
                      id="ut-confusing"
                      type="text"
                      className="input"
                      value={activeParticipant.mostConfusing || ''}
                      onChange={(e) =>
                        updateParticipant(activeParticipant.id, (p) => ({
                          ...p,
                          mostConfusing: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="ut-helpful" className="field-label">
                      Bagian paling membantu
                    </label>
                    <input
                      id="ut-helpful"
                      type="text"
                      className="input"
                      value={activeParticipant.mostHelpful || ''}
                      onChange={(e) =>
                        updateParticipant(activeParticipant.id, (p) => ({
                          ...p,
                          mostHelpful: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="ut-suggestion" className="field-label">
                      Saran umum peserta
                    </label>
                    <input
                      id="ut-suggestion"
                      type="text"
                      className="input"
                      value={activeParticipant.suggestion || ''}
                      onChange={(e) =>
                        updateParticipant(activeParticipant.id, (p) => ({
                          ...p,
                          suggestion: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'rekap' && (
          <section aria-label="Ringkasan metode formative, profil peserta, dan tabel rekap hasil per tugas">
            <div className="ut-summary-grid" style={{ marginBottom: 20 }}>
              <div className="card ut-stat-card">
                <span className="ut-stat-label">Total Peserta Sesi</span>
                <strong className="ut-stat-value">{recapSummary.participantCount}</strong>
              </div>
              <div className="card ut-stat-card">
                <span className="ut-stat-label">Rata-rata Nilai Keseluruhan</span>
                <strong className="ut-stat-value">
                  {recapSummary.avgOverallScore !== null
                    ? `${recapSummary.avgOverallScore} / 10`
                    : '-'}
                </strong>
              </div>
              <div className="card ut-stat-card">
                <span className="ut-stat-label">Temuan Tercatat</span>
                <strong className="ut-stat-value">{workspace.findings?.length || 0}</strong>
              </div>
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
              <h2 className="settings-section-title" style={{ marginBottom: 12 }}>
                Tabel Rekap Hasil per Tugas (T1–T5)
              </h2>
              <div style={{ overflowX: 'auto' }}>
                <table className="ut-table">
                  <thead>
                    <tr>
                      <th>Kode</th>
                      <th>Tugas yang Diuji</th>
                      <th>Berhasil</th>
                      <th>Berhasil sebagian</th>
                      <th>Gagal</th>
                      <th>Belum</th>
                      <th>Rata-rata Durasi</th>
                      <th>Rata-rata Kemudahan (1–10)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recapSummary.rows.map((row) => (
                      <tr key={row.id}>
                        <td>
                          <span className="ut-task-badge">{row.id}</span>
                        </td>
                        <td>
                          <strong>{row.title}</strong>
                          <div
                            style={{
                              fontSize: '0.78rem',
                              color: 'var(--color-text-secondary)',
                            }}
                          >
                            {row.feature}
                          </div>
                        </td>
                        <td>{row.success}</td>
                        <td>{row.partial}</td>
                        <td>{row.fail}</td>
                        <td>{row.pending}</td>
                        <td>
                          {row.avgDurationSec !== null
                            ? formatTaskSeconds(row.avgDurationSec)
                            : '-'}
                        </td>
                        <td>
                          <strong>
                            {row.avgEaseScore !== null ? `${row.avgEaseScore} / 10` : '-'}
                          </strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
              <h2 className="settings-section-title" style={{ marginBottom: 12 }}>
                Ringkasan Metode Formative
              </h2>
              <div style={{ overflowX: 'auto' }}>
                <table className="ut-table">
                  <thead>
                    <tr>
                      <th>Aspek</th>
                      <th>Pendekatan</th>
                      <th>Alasan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FORMATIVE_METHOD_SUMMARY.map((item) => (
                      <tr key={item.aspect}>
                        <td>
                          <strong>{item.aspect}</strong>
                        </td>
                        <td>{item.value}</td>
                        <td>{item.rationale}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card">
              <h2 className="settings-section-title" style={{ marginBottom: 12 }}>
                Profil Peserta
              </h2>
              <ul className="ut-list" style={{ marginBottom: 18 }}>
                {PARTICIPANT_PROFILE_CRITERIA.map((item) => (
                  <li key={item.label}>
                    <strong>{item.label}:</strong> {item.detail}
                  </li>
                ))}
              </ul>

              <h3 className="theme-group-title" style={{ marginTop: 0 }}>
                Daftar Peserta Tercatat
              </h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="ut-table">
                  <thead>
                    <tr>
                      <th>Kode</th>
                      <th>Nama / Inisial</th>
                      <th>Tanggal Sesi</th>
                      <th>Kebiasaan Menulis</th>
                      <th>Markdown</th>
                      <th>Perangkat / Browser</th>
                      <th>Nilai Keseluruhan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workspace.participants.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <strong>{p.code}</strong>
                        </td>
                        <td>{p.participantName || '-'}</td>
                        <td>{p.sessionDate || '-'}</td>
                        <td>{p.writingHabit || '-'}</td>
                        <td>{p.markdownExperience || '-'}</td>
                        <td>{p.deviceBrowser || '-'}</td>
                        <td>
                          <strong>
                            {p.overallScore !== '' && p.overallScore !== undefined
                              ? `${p.overallScore} / 10`
                              : '-'}
                          </strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'temuan' && (
          <section aria-label="Klasifikasi temuan dan prioritas">
            <div className="card" style={{ marginBottom: 20 }}>
              <h2 className="settings-section-title" style={{ marginBottom: 12 }}>
                Tambah Temuan Usability
              </h2>
              <form onSubmit={handleAddFinding} className="form-grid">
                <div className="ut-meta-grid">
                  <div>
                    <label htmlFor="finding-title" className="field-label">
                      Deskripsi Temuan
                    </label>
                    <input
                      id="finding-title"
                      type="text"
                      className="input"
                      placeholder="Contoh: Status tersimpan kurang terlihat saat pertama mengetik"
                      value={findingTitle}
                      onChange={(e) => setFindingTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="finding-task" className="field-label">
                      Tugas Terkait
                    </label>
                    <select
                      id="finding-task"
                      className="select"
                      value={findingTaskId}
                      onChange={(e) => setFindingTaskId(e.target.value)}
                    >
                      {UT_SCENARIOS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.id} — {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="finding-severity" className="field-label">
                      Tingkat Keparahan
                    </label>
                    <select
                      id="finding-severity"
                      className="select"
                      value={findingSeverity}
                      onChange={(e) => setFindingSeverity(e.target.value)}
                    >
                      {SEVERITY_LEVELS.map((lvl) => (
                        <option key={lvl.id} value={lvl.id}>
                          {lvl.id}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="finding-freq" className="field-label">
                      Frekuensi (jumlah peserta)
                    </label>
                    <input
                      id="finding-freq"
                      type="number"
                      min="1"
                      className="input"
                      value={findingFrequency}
                      onChange={(e) => setFindingFrequency(e.target.value)}
                    />
                  </div>
                </div>
                <div className="ut-meta-grid">
                  <div>
                    <label htmlFor="finding-evidence" className="field-label">
                      Bukti (Peserta / Kutipan)
                    </label>
                    <input
                      id="finding-evidence"
                      type="text"
                      className="input"
                      placeholder="Mis. P01, P03: 'Apakah ini sudah tersimpan?'"
                      value={findingEvidence}
                      onChange={(e) => setFindingEvidence(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="finding-rec" className="field-label">
                      Rekomendasi Perbaikan
                    </label>
                    <input
                      id="finding-rec"
                      type="text"
                      className="input"
                      placeholder="Tindakan perbaikan yang diusulkan..."
                      value={findingRecommendation}
                      onChange={(e) => setFindingRecommendation(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-actions">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={!findingTitle.trim()}
                  >
                    <Plus size={16} aria-hidden="true" />
                    <span>Tambah Temuan</span>
                  </button>
                </div>
              </form>
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
              <h2 className="settings-section-title" style={{ marginBottom: 12 }}>
                Daftar Temuan Terurut Prioritas
              </h2>
              {sortedFindings.length === 0 ? (
                <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>
                  Belum ada temuan dicatat.
                </p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="ut-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Keparahan</th>
                        <th>Tugas</th>
                        <th>Temuan</th>
                        <th>Bukti</th>
                        <th>Frek.</th>
                        <th>Rekomendasi</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {sortedFindings.map((f) => (
                        <tr key={f.id}>
                          <td>
                            <strong>{f.id}</strong>
                          </td>
                          <td>
                            <span
                              className={`severity-pill severity-${f.severity.toLowerCase()}`}
                            >
                              {f.severity}
                            </span>
                          </td>
                          <td>{f.taskId}</td>
                          <td>{f.title}</td>
                          <td>{f.evidence || '-'}</td>
                          <td>{f.frequency}</td>
                          <td>{f.recommendation || '-'}</td>
                          <td>
                            <button
                              type="button"
                              className="icon-btn danger"
                              aria-label={`Hapus temuan ${f.id}`}
                              onClick={() => handleDeleteFinding(f.id)}
                            >
                              <Trash2 size={15} aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card">
              <h2 className="settings-section-title" style={{ marginBottom: 10 }}>
                Acuan Tingkat Keparahan
              </h2>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8 }}>
                {SEVERITY_LEVELS.map((lvl) => (
                  <li key={lvl.id}>
                    <strong>{lvl.id}:</strong> {lvl.definition} ({lvl.action})
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {activeTab === 'panduan' && (
          <section aria-label="Panduan pelaksanaan dan lampiran">
            <div className="card" style={{ marginBottom: 20 }}>
              <h2 className="settings-section-title" style={{ marginBottom: 12 }}>
                Prosedur Pelaksanaan
              </h2>
              <div className="ut-procedure-grid">
                <div>
                  <h3 className="theme-group-title">Sebelum Sesi</h3>
                  <ul className="ut-list">
                    {PROCEDURE_CHECKLIST.before.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="theme-group-title">Saat Sesi (30-45 Menit)</h3>
                  <ul className="ut-list">
                    {PROCEDURE_CHECKLIST.during.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="theme-group-title">Setelah Sesi</h3>
                  <ul className="ut-list">
                    {PROCEDURE_CHECKLIST.after.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
              <h2 className="settings-section-title" style={{ marginBottom: 10 }}>
                Lampiran A — Skrip Pembuka Fasilitator
              </h2>
              <blockquote className="ut-blockquote">{APPENDIX_A_SCRIPT}</blockquote>
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
              <h2 className="settings-section-title" style={{ marginBottom: 10 }}>
                Lampiran B — Pertanyaan Probing
              </h2>
              <ul className="ut-list">
                {APPENDIX_B_PROBING.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>

            <div className="card">
              <h2 className="settings-section-title" style={{ marginBottom: 10 }}>
                Lampiran C — Formulir Persetujuan Singkat
              </h2>
              <p style={{ margin: 0 }}>{APPENDIX_C_CONSENT}</p>
            </div>
          </section>
        )}

        {activeTab === 'laporan' && (
          <section aria-label="Generator laporan hasil usability testing">
            <div className="card" style={{ marginBottom: 20 }}>
              <h2 className="settings-section-title" style={{ marginBottom: 12 }}>
                Ringkasan &amp; Metadata Laporan
              </h2>
              <div className="form-grid">
                <div className="ut-meta-grid">
                  <div>
                    <label htmlFor="report-date" className="field-label">
                      Tanggal Iterasi
                    </label>
                    <input
                      id="report-date"
                      type="date"
                      className="input"
                      value={workspace.meta?.iterationDate || ''}
                      onChange={(e) =>
                        setWorkspace((prev) => ({
                          ...prev,
                          meta: { ...prev.meta, iterationDate: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="report-env" className="field-label">
                      Lingkungan Pengujian
                    </label>
                    <input
                      id="report-env"
                      type="text"
                      className="input"
                      value={workspace.meta?.environment || ''}
                      onChange={(e) =>
                        setWorkspace((prev) => ({
                          ...prev,
                          meta: { ...prev.meta, environment: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="report-summary" className="field-label">
                    Ringkasan Eksekutif (3-5 temuan terpenting dan dampaknya)
                  </label>
                  <textarea
                    id="report-summary"
                    className="textarea"
                    value={workspace.meta?.executiveSummary || ''}
                    onChange={(e) =>
                      setWorkspace((prev) => ({
                        ...prev,
                        meta: { ...prev.meta, executiveSummary: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="report-verify" className="field-label">
                    Rencana Verifikasi
                  </label>
                  <input
                    id="report-verify"
                    type="text"
                    className="input"
                    value={workspace.meta?.verificationPlan || ''}
                    onChange={(e) =>
                      setWorkspace((prev) => ({
                        ...prev,
                        meta: { ...prev.meta, verificationPlan: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="card">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <h2 className="settings-section-title">Pratinjau Laporan Markdown</h2>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCopyReport}
                  >
                    {copiedReport ? (
                      <>
                        <Check size={16} aria-hidden="true" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy size={16} aria-hidden="true" />
                        <span>Salin Markdown</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleDownloadReport}
                  >
                    <Download size={16} aria-hidden="true" />
                    <span>Unduh .md</span>
                  </button>
                </div>
              </div>

              <pre className="ut-report-preview">{reportMarkdown}</pre>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
