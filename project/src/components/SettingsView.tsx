import { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Cpu,
  Database,
  Globe,
  LogOut,
  Monitor,
  Moon,
  Palette,
  RefreshCw,
  Smartphone,
  Sun,
  Terminal,
  UserCheck,
} from 'lucide-react';
import {
  usePreferences,
  type AccentColor,
  type ThemeMode,
} from '../contexts/PreferencesContext';
import { SUPPORTED_LANGUAGES, type AppLanguage } from '../i18n/translations';
import { syncUserPreferencesToCloud } from '../services/auth';
import { loadCloudConfig, saveCloudConfig, testFirebaseConnection } from '../services/database';
import type { CloudDbConfig, DbStatus, EngineMode, UserProfile } from '../types/oct';

interface SettingsViewProps {
  dbStatus: DbStatus;
  user: UserProfile | null;
  onSignOut: () => Promise<void>;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onConfigSaved: () => Promise<void>;
}

export function SettingsView({
  dbStatus,
  user,
  onSignOut,
  onOpenAuth,
  onConfigSaved,
}: SettingsViewProps) {
  const { prefs, t, setLanguage, setTheme, setAccent } = usePreferences();
  const [form, setForm] = useState<CloudDbConfig>(() => loadCloudConfig());
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [testing, setTesting] = useState(false);

  const handleLanguageChange = (lang: AppLanguage) => {
    setLanguage(lang);
    void syncUserPreferencesToCloud(user, { ...prefs, language: lang });
  };

  const handleThemeChange = (theme: ThemeMode) => {
    setTheme(theme);
    void syncUserPreferencesToCloud(user, { ...prefs, theme });
  };

  const handleAccentChange = (accent: AccentColor) => {
    setAccent(accent);
    void syncUserPreferencesToCloud(user, { ...prefs, accent });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    saveCloudConfig(form);
    await onConfigSaved();
    setTestResult({
      ok: true,
      message:
        'Firebase & U-Net settings saved! Both Web and Android will sync via Cloud Firestore.',
    });
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      const res = await testFirebaseConnection(form);
      setTestResult(res);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="theme-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Cloud className="h-4 w-4 text-cyan-400" />
            {t.settingsTitle}
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">{t.settingsSubtitle}</p>
        </div>

        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
            dbStatus.mode === 'firebase-cloud' && dbStatus.connected
              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              dbStatus.mode === 'firebase-cloud' && dbStatus.connected
                ? 'bg-emerald-400'
                : 'bg-amber-400'
            }`}
          />
          {dbStatus.mode === 'firebase-cloud' && dbStatus.connected
            ? 'Firebase Firestore Active'
            : 'Local Device Cache Mode'}
        </span>
      </div>

      {/* Theme, Language & Account Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Theme & Appearance Card */}
        <div className="theme-card space-y-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Palette className="h-4 w-4 text-cyan-400" />
              {t.appearanceTitle}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">{t.appearanceDesc}</p>
          </div>

          <div>
            <div className="mb-2 text-xs font-medium text-slate-400">{t.themeLabel}</div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'dark', label: t.themeDark, icon: Moon },
                  { id: 'light', label: t.themeLight, icon: Sun },
                  { id: 'system', label: t.themeSystem, icon: Monitor },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = prefs.theme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleThemeChange(id)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center text-[11px] font-semibold transition ${
                      active
                        ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="leading-tight">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-medium text-slate-400">{t.accentLabel}</div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'cyan', label: 'Cyan', dot: 'bg-cyan-400' },
                  { id: 'emerald', label: 'Emerald', dot: 'bg-emerald-400' },
                  { id: 'indigo', label: 'Indigo', dot: 'bg-indigo-400' },
                ] as const
              ).map((item) => {
                const active = prefs.accent === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleAccentChange(item.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-medium transition ${
                      active
                        ? 'border-cyan-500 bg-cyan-500/15 text-white'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400'
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Language Preferences Card */}
        <div className="theme-card space-y-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Globe className="h-4 w-4 text-cyan-400" />
              {t.languageTitle}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">{t.languageDesc}</p>
          </div>

          <div className="space-y-2">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const active = prefs.language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleLanguageChange(lang.code)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs transition ${
                    active
                      ? 'border-cyan-500 bg-cyan-500/15 font-semibold text-cyan-300'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span>{lang.nativeName}</span>
                  <span className="text-[11px] text-slate-400">{lang.englishName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Account & Session Card */}
        <div className="theme-card flex flex-col justify-between space-y-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <UserCheck className="h-4 w-4 text-emerald-400" />
              {t.accountTitle}
            </h3>

            {user ? (
              <div className="theme-surface space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
                <div className="text-sm font-bold text-white">{user.fullName}</div>
                <div className="font-mono text-[11px] text-cyan-300">{user.email}</div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                    {user.role}
                  </span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                    {user.institution}
                  </span>
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-300">
                    {user.authMode.toUpperCase()} AUTH
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Not signed in. Sign in to sync your personal preferences across Web & Android.
              </p>
            )}
          </div>

          <div className="space-y-2">
            {user && user.authMode !== 'demo' ? (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 py-2.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
              >
                <LogOut className="h-4 w-4" />
                {t.signOutButton}
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="rounded-xl border border-slate-700 bg-slate-950 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-500/60"
                >
                  {t.landingSignIn}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="rounded-xl bg-cyan-500 py-2 text-xs font-semibold text-slate-950 hover:brightness-110"
                >
                  {t.landingGetStarted}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Firebase & Engine Config Form */}
      <form
        onSubmit={handleSave}
        className="theme-card space-y-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4"
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Database className="h-4 w-4 text-amber-400" />
              {t.firebaseTitle}
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Firebase API Key *</label>
                <input
                  type="password"
                  value={form.firebaseApiKey}
                  onChange={(e) => setForm((p) => ({ ...p, firebaseApiKey: e.target.value }))}
                  placeholder="AIzaSy..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Project ID *</label>
                <input
                  type="text"
                  value={form.firebaseProjectId}
                  onChange={(e) => setForm((p) => ({ ...p, firebaseProjectId: e.target.value }))}
                  placeholder="retina-system"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">App ID *</label>
                <input
                  type="text"
                  value={form.firebaseAppId}
                  onChange={(e) => setForm((p) => ({ ...p, firebaseAppId: e.target.value }))}
                  placeholder="1:826703672899:web:..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Auth Domain</label>
                <input
                  type="text"
                  value={form.firebaseAuthDomain}
                  onChange={(e) => setForm((p) => ({ ...p, firebaseAuthDomain: e.target.value }))}
                  placeholder="retina-system.firebaseapp.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Storage Bucket</label>
                <input
                  type="text"
                  value={form.firebaseStorageBucket}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, firebaseStorageBucket: e.target.value }))
                  }
                  placeholder="retina-system.firebasestorage.app"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Messaging Sender ID</label>
                <input
                  type="text"
                  value={form.firebaseMessagingSenderId}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, firebaseMessagingSenderId: e.target.value }))
                  }
                  placeholder="826703672899"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-slate-400">
                  Measurement ID (Analytics, optional)
                </label>
                <input
                  type="text"
                  value={form.firebaseMeasurementId ?? ''}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, firebaseMeasurementId: e.target.value }))
                  }
                  placeholder="G-3G1WV4VP0W"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-500"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Cpu className="h-4 w-4 text-cyan-400" />
              U-Net Segmentation Engine
            </h3>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Active Inference Mode</label>
              <select
                value={form.engineMode}
                onChange={(e) =>
                  setForm((p) => ({ ...p, engineMode: e.target.value as EngineMode }))
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-cyan-500"
              >
                <option value="builtin-unet">
                  Built-in JS/TS Enhanced Preprocessing + U-Net (Instant on Web & Android)
                </option>
                <option value="python-keras-unet">
                  External Python TensorFlow/Keras U-Net API (with Built-in Fallback)
                </option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Python TensorFlow/Keras FastAPI Endpoint
              </label>
              <input
                type="url"
                value={form.pythonUnetUrl}
                onChange={(e) => setForm((p) => ({ ...p, pythonUnetUrl: e.target.value }))}
                placeholder="http://localhost:8000"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-500"
              />
            </div>
            <p className="text-[11px] text-slate-400">
              See <code className="text-cyan-300">backend-python/unet_server.py</code> to attach your
              trained <code className="text-cyan-300">.h5</code> U-Net weights.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:brightness-110"
          >
            <CheckCircle2 className="h-4 w-4" />
            Save & Sync Now
          </button>
          <button
            type="button"
            disabled={testing}
            onClick={handleTest}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-500/60 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${testing ? 'animate-spin' : ''}`} />
            {testing ? 'Testing...' : 'Test Firebase Connection'}
          </button>
        </div>

        {testResult && (
          <div
            className={`rounded-xl border px-3 py-2 text-xs ${
              testResult.ok
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            {testResult.message}
          </div>
        )}
      </form>

      {/* Android & Python Build Reference */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="theme-card rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Smartphone className="h-4 w-4 text-emerald-400" />
            Android APK Build (Capacitor)
          </h3>
          <pre className="theme-surface mt-3 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] text-slate-300">
{`npm run build
npx cap sync android
npx cap open android   # Build / Run APK in Android Studio`}
          </pre>
        </div>

        <div className="theme-card rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Terminal className="h-4 w-4 text-cyan-400" />
            Optional Python TensorFlow/Keras Server
          </h3>
          <pre className="theme-surface mt-3 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] text-slate-300">
{`cd backend-python
pip install -r requirements.txt
uvicorn unet_server:app --host 0.0.0.0 --port 8000`}
          </pre>
        </div>
      </div>
    </div>
  );
}
