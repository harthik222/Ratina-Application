import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { TRANSLATIONS, type AppLanguage, type TranslationStrings } from '../i18n/translations';

export type ThemeMode = 'dark' | 'light' | 'system';
export type AccentColor = 'cyan' | 'emerald' | 'indigo';

export interface UserPreferences {
  language: AppLanguage;
  theme: ThemeMode;
  accent: AccentColor;
}

const PREFS_STORAGE_KEY = 'retinaoct_preferences_v1';

const DEFAULT_PREFS: UserPreferences = {
  language: 'en',
  theme: 'dark',
  accent: 'cyan',
};

interface PreferencesContextValue {
  prefs: UserPreferences;
  resolvedTheme: 'dark' | 'light';
  t: TranslationStrings;
  setLanguage: (lang: AppLanguage) => void;
  setTheme: (theme: ThemeMode) => void;
  setAccent: (accent: AccentColor) => void;
  applyRemotePreferences: (remote: Partial<UserPreferences>) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function loadStoredPrefs(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      language: parsed.language && parsed.language in TRANSLATIONS ? parsed.language : 'en',
      theme: parsed.theme === 'light' || parsed.theme === 'system' ? parsed.theme : 'dark',
      accent:
        parsed.accent === 'emerald' || parsed.accent === 'indigo' ? parsed.accent : 'cyan',
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<UserPreferences>(loadStoredPrefs);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme: 'dark' | 'light' =
    prefs.theme === 'system' ? (systemDark ? 'dark' : 'light') : prefs.theme;

  useEffect(() => {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    const root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-accent', prefs.accent);
    root.lang = prefs.language;
  }, [prefs, resolvedTheme]);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      prefs,
      resolvedTheme,
      t: TRANSLATIONS[prefs.language] ?? TRANSLATIONS.en,
      setLanguage: (language) => setPrefs((p) => ({ ...p, language })),
      setTheme: (theme) => setPrefs((p) => ({ ...p, theme })),
      setAccent: (accent) => setPrefs((p) => ({ ...p, accent })),
      applyRemotePreferences: (remote) =>
        setPrefs((p) => ({
          language:
            remote.language && remote.language in TRANSLATIONS ? remote.language : p.language,
          theme: remote.theme ?? p.theme,
          accent: remote.accent ?? p.accent,
        })),
    }),
    [prefs, resolvedTheme],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
