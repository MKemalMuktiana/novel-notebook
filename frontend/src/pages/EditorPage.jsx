import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Settings,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useSettings } from '../context/SettingsContext';
import { countWords, formatDuration } from '../utils/format';

const AUTOSAVE_DEBOUNCE_MS = 500;
const MAX_IDLE_GAP_MS = 30000;

export function EditorPage() {
  const { id: novelId } = useParams();
  const navigate = useNavigate();
  const { focusMode } = useSettings();

  const [novel, setNovel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [activeChapterId, setActiveChapterId] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [saveState, setSaveState] = useState('idle'); // idle | pending | saving | saved | error
  const [saveError, setSaveError] = useState('');

  const [showNewChapter, setShowNewChapter] = useState(false);
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [creatingChapter, setCreatingChapter] = useState(false);

  const [editingChapterId, setEditingChapterId] = useState('');
  const [editingChapterTitle, setEditingChapterTitle] = useState('');

  const newChapterInputRef = useRef(null);

  const debounceTimerRef = useRef(null);
  const lastKeystrokeAtRef = useRef(null);
  const pendingWritingMsRef = useRef(0);
  const latestDraftRef = useRef({ chapterId: '', content: '', dirty: false });
  const activeChapterIdRef = useRef('');

  useEffect(() => {
    activeChapterIdRef.current = activeChapterId;
  }, [activeChapterId]);

  const loadNovel = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await api.getNovel(novelId);
      const chapters = Array.isArray(data.chapters) ? data.chapters : [];
      setNovel({ ...data, chapters });
      if (chapters.length > 0) {
        const first = chapters[0];
        setActiveChapterId(first.id);
        setDraftContent(first.content || '');
        latestDraftRef.current = {
          chapterId: first.id,
          content: first.content || '',
          dirty: false,
        };
      } else {
        setActiveChapterId('');
        setDraftContent('');
        latestDraftRef.current = { chapterId: '', content: '', dirty: false };
      }
      setSaveState('idle');
    } catch (err) {
      setLoadError(err.message || 'Gagal memuat novel.');
    } finally {
      setLoading(false);
    }
  }, [novelId]);

  useEffect(() => {
    loadNovel();
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [loadNovel]);

  const performSave = useCallback(
    async (targetChapterId, contentToSave) => {
      if (!targetChapterId) return;

      const consumedMs = pendingWritingMsRef.current;
      const deltaSeconds =
        consumedMs > 0 ? Math.max(1, Math.round(consumedMs / 1000)) : 0;
      pendingWritingMsRef.current = 0;

      setSaveState('saving');
      setSaveError('');

      try {
        const updated = await api.updateChapter(novelId, targetChapterId, {
          content: contentToSave,
          writingTimeDelta: deltaSeconds,
          lastActivityAt: new Date().toISOString(),
        });

        setNovel((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            updatedAt: updated.updatedAt,
            chapters: prev.chapters.map((ch) => {
              if (ch.id !== targetChapterId) return ch;
              const isStillEditingSame =
                latestDraftRef.current.chapterId === targetChapterId &&
                latestDraftRef.current.content !== contentToSave;
              return {
                ...ch,
                ...updated,
                content: isStillEditingSame
                  ? latestDraftRef.current.content
                  : updated.content,
                wordCount: isStillEditingSame
                  ? countWords(latestDraftRef.current.content)
                  : updated.wordCount,
              };
            }),
          };
        });

        if (
          latestDraftRef.current.chapterId === targetChapterId &&
          latestDraftRef.current.content === contentToSave
        ) {
          latestDraftRef.current.dirty = false;
          setSaveState('saved');
        }
      } catch (err) {
        pendingWritingMsRef.current += consumedMs;
        setSaveState('error');
        setSaveError(err.message || 'Gagal menyimpan draf.');
      }
    },
    [novelId],
  );

  const flushPendingSave = useCallback(async () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    const { chapterId, content, dirty } = latestDraftRef.current;
    if (dirty && chapterId) {
      await performSave(chapterId, content);
    }
  }, [performSave]);

  const handleDraftChange = (event) => {
    const nextContent = event.target.value;
    const targetChapterId = activeChapterId;
    const now = Date.now();

    if (lastKeystrokeAtRef.current === null) {
      pendingWritingMsRef.current += 1000;
    } else {
      const gap = now - lastKeystrokeAtRef.current;
      pendingWritingMsRef.current += Math.min(Math.max(gap, 0), MAX_IDLE_GAP_MS);
    }
    lastKeystrokeAtRef.current = now;

    setDraftContent(nextContent);
    latestDraftRef.current = {
      chapterId: targetChapterId,
      content: nextContent,
      dirty: true,
    };

    const liveWords = countWords(nextContent);
    setNovel((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        chapters: prev.chapters.map((ch) =>
          ch.id === targetChapterId
            ? { ...ch, content: nextContent, wordCount: liveWords }
            : ch,
        ),
      };
    });

    setSaveState('pending');
    setSaveError('');

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      performSave(targetChapterId, nextContent);
    }, AUTOSAVE_DEBOUNCE_MS);
  };

  const handleSelectChapter = async (nextChapterId) => {
    if (nextChapterId === activeChapterId || !novel) return;
    await flushPendingSave();

    const target = novel.chapters.find((ch) => ch.id === nextChapterId);
    if (!target) return;

    lastKeystrokeAtRef.current = null;
    pendingWritingMsRef.current = 0;
    setActiveChapterId(target.id);
    setDraftContent(target.content || '');
    latestDraftRef.current = {
      chapterId: target.id,
      content: target.content || '',
      dirty: false,
    };
    setSaveState('idle');
    setSaveError('');
  };

  const handleCreateChapter = async (event) => {
    event.preventDefault();
    const trimmed = newChapterTitle.trim();
    if (!trimmed) return;

    setCreatingChapter(true);
    setSaveError('');
    try {
      await flushPendingSave();
      const created = await api.createChapter(novelId, { title: trimmed });
      setNovel((prev) =>
        prev ? { ...prev, chapters: [...prev.chapters, created] } : prev,
      );
      lastKeystrokeAtRef.current = null;
      pendingWritingMsRef.current = 0;
      setActiveChapterId(created.id);
      setDraftContent('');
      latestDraftRef.current = {
        chapterId: created.id,
        content: '',
        dirty: false,
      };
      setNewChapterTitle('');
      setShowNewChapter(false);
      setSaveState('idle');
    } catch (err) {
      setSaveError(err.message || 'Gagal menambah chapter.');
    } finally {
      setCreatingChapter(false);
    }
  };

  const handleStartRename = (chapter, event) => {
    event.stopPropagation();
    setEditingChapterId(chapter.id);
    setEditingChapterTitle(chapter.title);
  };

  const handleSaveRename = async (chapterId, event) => {
    event.preventDefault();
    const trimmed = editingChapterTitle.trim();
    if (!trimmed) return;

    try {
      const updated = await api.updateChapter(novelId, chapterId, {
        title: trimmed,
      });
      setNovel((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          chapters: prev.chapters.map((ch) =>
            ch.id === chapterId ? { ...ch, title: updated.title, updatedAt: updated.updatedAt } : ch,
          ),
        };
      });
      setEditingChapterId('');
      setEditingChapterTitle('');
    } catch (err) {
      setSaveError(err.message || 'Gagal mengubah judul chapter.');
    }
  };

  const handleDeleteChapter = async (chapter, event) => {
    event.stopPropagation();
    const confirmed = window.confirm(`Hapus chapter "${chapter.title}"?`);
    if (!confirmed) return;

    try {
      if (chapter.id === activeChapterId && debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }

      await api.deleteChapter(novelId, chapter.id);
      const remaining = (novel?.chapters || []).filter((ch) => ch.id !== chapter.id);
      setNovel((prev) => (prev ? { ...prev, chapters: remaining } : prev));

      if (chapter.id === activeChapterId) {
        lastKeystrokeAtRef.current = null;
        pendingWritingMsRef.current = 0;
        if (remaining.length > 0) {
          const next = remaining[0];
          setActiveChapterId(next.id);
          setDraftContent(next.content || '');
          latestDraftRef.current = {
            chapterId: next.id,
            content: next.content || '',
            dirty: false,
          };
        } else {
          setActiveChapterId('');
          setDraftContent('');
          latestDraftRef.current = { chapterId: '', content: '', dirty: false };
        }
        setSaveState('idle');
      }
    } catch (err) {
      setSaveError(err.message || 'Gagal menghapus chapter.');
    }
  };

  const handleBack = async () => {
    await flushPendingSave();
    navigate('/');
  };

  const activeChapter = useMemo(() => {
    if (!novel || !activeChapterId) return null;
    return novel.chapters.find((ch) => ch.id === activeChapterId) || null;
  }, [novel, activeChapterId]);

  const totalNovelWords = useMemo(() => {
    if (!novel) return 0;
    return novel.chapters.reduce((sum, ch) => sum + (ch.wordCount || 0), 0);
  }, [novel]);

  const totalNovelTime = useMemo(() => {
    if (!novel) return 0;
    return novel.chapters.reduce((sum, ch) => sum + (ch.writingTime || 0), 0);
  }, [novel]);

  const currentChapterWords = countWords(draftContent);

  if (loading) {
    return (
      <div className="editor-shell">
        <div className="page-container">
          <div className="card">Memuat editor novel...</div>
        </div>
      </div>
    );
  }

  if (loadError || !novel) {
    return (
      <div className="editor-shell">
        <div className="page-container">
          <div className="alert-error" role="alert">
            <span className="alert-content">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{loadError || 'Novel tidak ditemukan.'}</span>
            </span>
            <Link to="/" className="btn btn-secondary">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Kembali ke Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="editor-shell">
      <header className="editor-header">
        <div className="editor-header-left">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleBack}
            aria-label="Kembali ke Dashboard"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Kembali</span>
          </button>

          <div className="editor-titles">
            <h1 className="editor-novel-title">{novel.title}</h1>
            <p className="editor-chapter-subtitle">
              {activeChapter ? activeChapter.title : 'Belum ada chapter'}
            </p>
          </div>
        </div>

        <div className="editor-header-right">
          {focusMode && (
            <div className="focus-chapter-switcher">
              {novel.chapters.length > 0 && (
                <select
                  aria-label="Pilih chapter"
                  className="focus-chapter-select"
                  value={activeChapterId}
                  onChange={(e) => handleSelectChapter(e.target.value)}
                >
                  {novel.chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.title}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowNewChapter((prev) => !prev)}
                title="Chapter Baru"
              >
                <Plus size={15} aria-hidden="true" />
                <span>Chapter</span>
              </button>
            </div>
          )}

          <div className="editor-metrics">
            <span className="metric-pill" title="Jumlah kata chapter ini (total novel)">
              <FileText size={14} aria-hidden="true" />
              <span>
                {currentChapterWords.toLocaleString('id-ID')} kata
                {!focusMode && ` (total ${totalNovelWords.toLocaleString('id-ID')})`}
              </span>
            </span>
            <span className="metric-pill" title="Waktu menulis chapter ini (total novel)">
              <Clock size={14} aria-hidden="true" />
              <span>
                Waktu menulis: {formatDuration(activeChapter?.writingTime || 0)}
                {!focusMode && ` / ${formatDuration(totalNovelTime)}`}
              </span>
            </span>
          </div>

          <div
            className={`save-status ${
              saveState === 'idle' && activeChapter ? 'saved' : saveState
            }`}
            aria-live="polite"
          >
            {saveState === 'saving' && (
              <>
                <Loader2 size={15} className="spin" aria-hidden="true" />
                <span>Menyimpan...</span>
              </>
            )}
            {saveState === 'pending' && <span>Menunggu jeda ketik...</span>}
            {(saveState === 'saved' || (saveState === 'idle' && activeChapter)) && (
              <>
                <Check size={15} aria-hidden="true" />
                <span>Tersimpan</span>
              </>
            )}
            {saveState === 'error' && (
              <>
                <AlertCircle size={15} aria-hidden="true" />
                <span>Gagal</span>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => performSave(activeChapterId, draftContent)}
                >
                  Ulangi
                </button>
              </>
            )}
          </div>

          <Link
            to="/settings"
            className="icon-btn"
            title="Pengaturan tema & usability"
            aria-label="Pengaturan"
          >
            <Settings size={18} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <div className={`editor-workspace ${focusMode ? 'focus-mode' : ''}`}>
        {!focusMode && (
          <aside className="editor-sidebar" aria-label="Daftar chapter">
            {novel.synopsis && <p className="sidebar-synopsis">{novel.synopsis}</p>}

            <div className="sidebar-section-header">
              <h2 className="sidebar-heading">Daftar Chapter</h2>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '5px 10px', fontSize: '0.82rem' }}
                onClick={() => setShowNewChapter((prev) => !prev)}
              >
                <Plus size={14} aria-hidden="true" />
                <span>Chapter Baru</span>
              </button>
            </div>

            {showNewChapter && (
              <form onSubmit={handleCreateChapter} className="form-grid" style={{ gap: 8 }}>
                <input
                  ref={newChapterInputRef}
                  type="text"
                  className="input"
                  placeholder="Judul chapter baru..."
                  value={newChapterTitle}
                  onChange={(e) => setNewChapterTitle(e.target.value)}
                  autoFocus
                />
                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setShowNewChapter(false)}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={creatingChapter || !newChapterTitle.trim()}
                  >
                    {creatingChapter ? 'Menambah...' : 'Tambah'}
                  </button>
                </div>
              </form>
            )}

            {novel.chapters.length === 0 ? (
              <p style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)' }}>
                Belum ada chapter. Tambahkan chapter baru untuk mulai menulis.
              </p>
            ) : (
              <ul className="chapter-list">
                {novel.chapters.map((chapter) => {
                  const isActive = chapter.id === activeChapterId;
                  const isRenaming = editingChapterId === chapter.id;

                  return (
                    <li
                      key={chapter.id}
                      className={`chapter-item ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        if (!isRenaming) handleSelectChapter(chapter.id);
                      }}
                    >
                      {isRenaming ? (
                        <form
                          onSubmit={(e) => handleSaveRename(chapter.id, e)}
                          style={{ width: '100%', display: 'flex', gap: 6 }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            className="input"
                            style={{ padding: '4px 8px', fontSize: '0.85rem' }}
                            value={editingChapterTitle}
                            onChange={(e) => setEditingChapterTitle(e.target.value)}
                            autoFocus
                          />
                          <button type="submit" className="icon-btn" aria-label="Simpan judul">
                            <Check size={15} aria-hidden="true" />
                          </button>
                        </form>
                      ) : (
                        <>
                          <div className="chapter-item-main">
                            <div className="chapter-item-title">{chapter.title}</div>
                            <div className="chapter-item-meta">
                              {(chapter.wordCount || 0).toLocaleString('id-ID')} kata &middot;{' '}
                              {formatDuration(chapter.writingTime || 0)}
                            </div>
                          </div>
                          <div className="chapter-item-actions">
                            <button
                              type="button"
                              className="icon-btn"
                              title={`Ubah judul ${chapter.title}`}
                              aria-label={`Ubah judul ${chapter.title}`}
                              onClick={(e) => handleStartRename(chapter, e)}
                            >
                              <Pencil size={14} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="icon-btn danger"
                              title={`Hapus ${chapter.title}`}
                              aria-label={`Hapus ${chapter.title}`}
                              onClick={(e) => handleDeleteChapter(chapter, e)}
                            >
                              <Trash2 size={14} aria-hidden="true" />
                            </button>
                          </div>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>
        )}

        <main className="editor-main">
          <div className="editor-paper">
            {saveError && (
              <div className="alert-error" role="alert">
                <span className="alert-content">
                  <AlertCircle size={18} aria-hidden="true" />
                  <span>{saveError}</span>
                </span>
                {activeChapter && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => performSave(activeChapter.id, draftContent)}
                  >
                    Simpan Ulang
                  </button>
                )}
              </div>
            )}

            {focusMode && showNewChapter && (
              <form
                onSubmit={handleCreateChapter}
                className="form-panel"
                style={{ marginBottom: 16 }}
              >
                <div style={{ display: 'flex', gap: 10 }}>
                  <input
                    type="text"
                    className="input"
                    placeholder="Judul chapter baru..."
                    value={newChapterTitle}
                    onChange={(e) => setNewChapterTitle(e.target.value)}
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={creatingChapter || !newChapterTitle.trim()}
                  >
                    Tambah
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowNewChapter(false)}
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

            {!activeChapter ? (
              <div className="empty-state">
                <FileText size={34} className="empty-state-icon" aria-hidden="true" />
                <h2>Belum ada chapter dipilih</h2>
                <p>Tambahkan chapter baru untuk mulai menulis draf markdown novel Anda.</p>
                {!showNewChapter ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setShowNewChapter(true);
                      setTimeout(() => newChapterInputRef.current?.focus(), 0);
                    }}
                  >
                    <Plus size={16} aria-hidden="true" />
                    <span>Tambah Chapter Pertama</span>
                  </button>
                ) : (
                  <form
                    onSubmit={handleCreateChapter}
                    style={{
                      maxWidth: 380,
                      margin: '0 auto',
                      display: 'flex',
                      gap: 8,
                    }}
                  >
                    <input
                      type="text"
                      className="input"
                      placeholder="Contoh: Bab 1: Stasiun"
                      value={newChapterTitle}
                      onChange={(e) => setNewChapterTitle(e.target.value)}
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={creatingChapter || !newChapterTitle.trim()}
                    >
                      {creatingChapter ? 'Menambah...' : 'Tambah'}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <>
                <div className="editor-chapter-bar">
                  <h2 className="editor-chapter-heading">{activeChapter.title}</h2>
                  <span
                    style={{
                      fontSize: '0.82rem',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    Format: Markdown
                  </span>
                </div>

                <textarea
                  aria-label={`Editor draf ${activeChapter.title}`}
                  className="editor-textarea"
                  value={draftContent}
                  onChange={handleDraftChange}
                  placeholder={`Mulai menulis draf "${activeChapter.title}" dengan Markdown...\n\nContoh:\n# Adegan Pembuka\n\nHujan turun perlahan di atap peron.`}
                />

                <div className="editor-footer-hint">
                  <span>Autosave aktif (jeda 500 md setelah berhenti mengetik)</span>
                  <span>{currentChapterWords.toLocaleString('id-ID')} kata</span>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
