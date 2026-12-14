import { ArrowLeft, Check, Palette, Sliders } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useSettings } from '../context/SettingsContext';
import { THEME_CATEGORIES, THEMES } from '../themes/themes';

export function SettingsPage() {
  const { themeId, focusMode, setThemeId, setFocusMode } = useSettings();

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Pengaturan</h1>
            <p className="page-subtitle">
              Sesuaikan tema warna tampilan dan opsi usability aplikasi.
            </p>
          </div>
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Kembali ke Dashboard</span>
          </Link>
        </div>

        <section className="settings-section" aria-labelledby="theme-section-title">
          <div className="settings-section-header">
            <Palette size={20} style={{ color: 'var(--color-accent)' }} aria-hidden="true" />
            <h2 id="theme-section-title" className="settings-section-title">
              Tema Warna
            </h2>
          </div>

          {THEME_CATEGORIES.map((category) => {
            const categoryThemes = THEMES.filter((t) => t.category === category.id);
            return (
              <div key={category.id}>
                <h3 className="theme-group-title">{category.label}</h3>
                <div className="theme-grid">
                  {categoryThemes.map((theme) => {
                    const selected = theme.id === themeId;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        className={`theme-card ${selected ? 'active' : ''}`}
                        onClick={() => setThemeId(theme.id)}
                        aria-pressed={selected}
                      >
                        <div className="theme-card-top">
                          <span className="theme-card-name">{theme.name}</span>
                          {selected && (
                            <Check
                              size={17}
                              style={{ color: 'var(--color-accent)' }}
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <p className="theme-card-desc">{theme.description}</p>
                        <div className="theme-swatches" aria-hidden="true">
                          <span
                            className="swatch"
                            style={{ backgroundColor: theme.colors.bg }}
                            title="Background"
                          />
                          <span
                            className="swatch"
                            style={{ backgroundColor: theme.colors.surface }}
                            title="Surface"
                          />
                          <span
                            className="swatch"
                            style={{ backgroundColor: theme.colors.text }}
                            title="Teks"
                          />
                          <span
                            className="swatch"
                            style={{ backgroundColor: theme.colors.accent }}
                            title="Aksen"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>

        <section className="settings-section" aria-labelledby="usability-section-title">
          <div className="settings-section-header">
            <Sliders size={20} style={{ color: 'var(--color-accent)' }} aria-hidden="true" />
            <h2 id="usability-section-title" className="settings-section-title">
              Usability
            </h2>
          </div>

          <div className="usability-card">
            <div className="usability-info">
              <h3>Mode Fokus Penulisan</h3>
              <p>
                Sembunyikan sidebar daftar chapter dan elemen sekunder di halaman editor untuk
                pengalaman menulis bebas gangguan (distraction-free).
              </p>
            </div>

            <label className="toggle-switch">
              <input
                type="checkbox"
                className="toggle-input"
                checked={focusMode}
                onChange={(e) => setFocusMode(e.target.checked)}
                aria-label="Aktifkan Mode Fokus Penulisan"
              />
              <span className="toggle-track" aria-hidden="true">
                <span className="toggle-thumb" />
              </span>
              <span className="toggle-badge">{focusMode ? 'Aktif' : 'Nonaktif'}</span>
            </label>
          </div>
        </section>
      </main>
    </div>
  );
}
