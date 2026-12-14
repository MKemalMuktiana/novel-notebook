import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Clock,
  FileText,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { Navbar } from '../components/Navbar';
import { formatDate, formatDuration } from '../utils/format';

export function DashboardPage() {
  const navigate = useNavigate();
  const [novels, setNovels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchNovels = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.listNovels();
      setNovels(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar novel.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNovels();
  }, [fetchNovels]);

  const handleCreateNovel = async (event) => {
    event.preventDefault();
    if (!title.trim()) {
      setFormError('Judul novel wajib diisi.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const created = await api.createNovel({
        title: title.trim(),
        synopsis: synopsis.trim(),
      });
      setNovels((prev) => [...prev, created]);
      setTitle('');
      setSynopsis('');
      setShowCreateForm(false);
      navigate(`/novels/${created.id}`);
    } catch (err) {
      setFormError(err.message || 'Gagal membuat novel baru.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNovel = async (novel) => {
    const confirmed = window.confirm(
      `Hapus novel "${novel.title}" beserta seluruh chapternya?`,
    );
    if (!confirmed) return;

    try {
      await api.deleteNovel(novel.id);
      setNovels((prev) => prev.filter((item) => item.id !== novel.id));
    } catch (err) {
      setError(err.message || 'Gagal menghapus novel.');
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Daftar Novel</h1>
            <p className="page-subtitle">
              Kelola proyek novel Anda dan lanjutkan menulis draf chapter.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setShowCreateForm((prev) => !prev);
              setFormError('');
            }}
          >
            <Plus size={18} aria-hidden="true" />
            <span>Novel Baru</span>
          </button>
        </div>

        {error && (
          <div className="alert-error" role="alert">
            <span className="alert-content">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </span>
            <button type="button" className="btn btn-secondary" onClick={fetchNovels}>
              Coba Lagi
            </button>
          </div>
        )}

        {showCreateForm && (
          <section className="form-panel" aria-label="Form buat novel baru">
            <form onSubmit={handleCreateNovel} className="form-grid">
              <div>
                <label htmlFor="novel-title" className="field-label">
                  Judul Novel
                </label>
                <input
                  id="novel-title"
                  type="text"
                  className="input"
                  placeholder="Contoh: Langit Senja di Stasiun"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="novel-synopsis" className="field-label">
                  Sinopsis
                </label>
                <textarea
                  id="novel-synopsis"
                  className="textarea"
                  placeholder="Ringkasan cerita atau premis novel Anda..."
                  value={synopsis}
                  onChange={(e) => setSynopsis(e.target.value)}
                />
              </div>
              {formError && (
                <p style={{ margin: 0, color: 'var(--color-danger)', fontSize: '0.88rem' }}>
                  {formError}
                </p>
              )}
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCreateForm(false)}
                  disabled={submitting}
                >
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  <Plus size={16} aria-hidden="true" />
                  <span>{submitting ? 'Menyimpan...' : 'Buat Novel'}</span>
                </button>
              </div>
            </form>
          </section>
        )}

        {loading ? (
          <div className="card">Memuat daftar novel...</div>
        ) : novels.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={36} className="empty-state-icon" aria-hidden="true" />
            <h2>Belum ada novel</h2>
            <p>Mulai buku catatan novel pertama Anda dengan menambahkan judul dan sinopsis.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowCreateForm(true)}
            >
              <Plus size={17} aria-hidden="true" />
              <span>Buat Novel Pertama</span>
            </button>
          </div>
        ) : (
          <div className="novel-grid">
            {novels.map((novel) => {
              const chapters = Array.isArray(novel.chapters) ? novel.chapters : [];
              const totalWords = chapters.reduce(
                (sum, ch) => sum + (ch.wordCount || 0),
                0,
              );
              const totalTime = chapters.reduce(
                (sum, ch) => sum + (ch.writingTime || 0),
                0,
              );

              return (
                <article key={novel.id} className="novel-card">
                  <div>
                    <div className="novel-card-header">
                      <div className="novel-card-title-wrap">
                        <BookOpen size={19} className="novel-card-icon" aria-hidden="true" />
                        <h2 className="novel-card-title">{novel.title}</h2>
                      </div>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title={`Hapus ${novel.title}`}
                        aria-label={`Hapus ${novel.title}`}
                        onClick={() => handleDeleteNovel(novel)}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                    <p className="novel-card-synopsis">
                      {novel.synopsis || 'Belum ada sinopsis.'}
                    </p>
                  </div>

                  <div>
                    <div className="novel-stats">
                      <span className="stat-item">
                        <FileText size={14} aria-hidden="true" />
                        <span>{chapters.length} chapter</span>
                      </span>
                      <span className="stat-item">
                        <span>{totalWords.toLocaleString('id-ID')} kata</span>
                      </span>
                      <span className="stat-item">
                        <Clock size={14} aria-hidden="true" />
                        <span>{formatDuration(totalTime)}</span>
                      </span>
                    </div>
                    <div className="novel-card-footer" style={{ marginTop: 12 }}>
                      <span
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--color-text-secondary)',
                        }}
                      >
                        Diperbarui {formatDate(novel.updatedAt)}
                      </span>
                      <Link to={`/novels/${novel.id}`} className="btn btn-primary">
                        <Pencil size={15} aria-hidden="true" />
                        <span>Tulis</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
