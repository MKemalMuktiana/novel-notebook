import { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_THEME_ID, getThemeById } from '../themes/themes';

const STORAGE_KEY = 'novel-notebook-settings';

const SettingsContext = createContext(null);

function loadStoredSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { themeId: DEFAULT_THEME_ID, focusMode: false };
    }
    const parsed = JSON.parse(raw);
    return {
      themeId: parsed.themeId || DEFAULT_THEME_ID,
      focusMode: Boolean(parsed.focusMode),
    };
  } catch {
    return { themeId: DEFAULT_THEME_ID, focusMode: false };
  }
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(loadStoredSettings);

  const activeTheme = getThemeById(settings.themeId);

  useEffect(() => {
    const root = document.documentElement;
    const { colors } = activeTheme;

    root.style.setProperty('--color-bg', colors.bg);
    root.style.setProperty('--color-surface', colors.surface);
    root.style.setProperty('--color-surface-hover', colors.surfaceHover);
    root.style.setProperty('--color-text', colors.text);
    root.style.setProperty('--color-text-secondary', colors.textSecondary);
    root.style.setProperty('--color-border', colors.border);
    root.style.setProperty('--color-accent', colors.accent);
    root.style.setProperty('--color-accent-hover', colors.accentHover);
    root.style.setProperty('--color-accent-soft', colors.accentSoft);
    root.style.setProperty('--color-accent-text', colors.accentText);
    root.style.setProperty('--color-danger', colors.danger);
    root.style.setProperty('--color-danger-soft', colors.dangerSoft);
    root.style.setProperty('--color-success', colors.success);
    root.style.setProperty('--color-warning', colors.warning);
    root.dataset.theme = activeTheme.id;
    root.dataset.usabilityMode = settings.focusMode ? 'focus' : 'standard';

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors.
    }
  }, [activeTheme, settings]);

  const setThemeId = (themeId) => {
    setSettings((prev) => ({ ...prev, themeId }));
  };

  const setFocusMode = (focusMode) => {
    setSettings((prev) => ({ ...prev, focusMode: Boolean(focusMode) }));
  };

  return (
    <SettingsContext.Provider
      value={{
        themeId: activeTheme.id,
        activeTheme,
        focusMode: settings.focusMode,
        setThemeId,
        setFocusMode,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }
  return ctx;
}
