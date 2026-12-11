import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  Globe,
  Lock,
  LogIn,
  Mail,
  Moon,
  Sun,
  User,
  UserPlus,
} from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { SUPPORTED_LANGUAGES, type AppLanguage } from '../i18n/translations';
import {
  createDemoProfile,
  loginUserAccount,
  registerUserAccount,
} from '../services/auth';
import type { PlatformType, UserProfile } from '../types/oct';

interface AuthPagesProps {
  mode: 'login' | 'register';
  platform: PlatformType;
  onSwitchMode: (mode: 'login' | 'register') => void;
  onBackToLanding: () => void;
  onAuthenticated: (profile: UserProfile, warning?: string) => void;
}

export function AuthPages({
  mode,
  platform,
  onSwitchMode,
  onBackToLanding,
  onAuthenticated,
}: AuthPagesProps) {
  const { prefs, resolvedTheme, t, setLanguage, setTheme, applyRemotePreferences } =
    usePreferences();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserProfile['role']>('Clinician');
  const [institution, setInstitution] = useState('SIMATS Engineering');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'register') {
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await loginUserAccount({ email, password, platform });
        if (res.profile.language || res.profile.theme || res.profile.accent) {
          applyRemotePreferences({
            language: res.profile.language as AppLanguage | undefined,
            theme: res.profile.theme,
            accent: res.profile.accent,
          });
        }
        onAuthenticated(res.profile, res.warning);
      } else {
        const res = await registerUserAccount({
          fullName,
          email,
          password,
          role,
          institution,
          platform,
          preferences: prefs,
        });
        onAuthenticated(res.profile, res.warning);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = () => {
    const demo = createDemoProfile(platform);
    onAuthenticated(demo);
  };

  return (
    <div className="theme-shell flex min-h-screen flex-col justify-between bg-[#070b14] p-4 text-slate-100">
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between py-2">
        <button
          type="button"
          onClick={onBackToLanding}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-500/50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t.backToLanding}
        </button>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-2 py-1">
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            <select
              aria-label="Language"
              value={prefs.language}
              onChange={(e) => setLanguage(e.target.value as AppLanguage)}
              className="bg-transparent text-xs text-slate-200 outline-none"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                  {lang.nativeName}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle theme"
            className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:border-cyan-500/50"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-500" />
            )}
          </button>
        </div>
      </div>

      {/* Auth Card */}
      <div className="mx-auto my-6 w-full max-w-md">
        <div className="theme-card rounded-3xl border border-slate-800/90 bg-slate-900/80 p-6 shadow-2xl backdrop-blur">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-teal-400 text-slate-950">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">
                {mode === 'login' ? t.loginTitle : t.registerTitle}
              </h1>
              <p className="text-xs text-slate-400">
                {mode === 'login' ? t.loginSubtitle : t.registerSubtitle}
              </p>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="theme-surface mb-5 grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => {
                setError(null);
                onSwitchMode('login');
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                mode === 'login'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.landingSignIn}
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                onSwitchMode('register');
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                mode === 'register'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.landingGetStarted}
            </button>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">{t.fullNameLabel}</label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                    <input
                      required
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Dr. Peyala Harthik"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">{t.roleLabel}</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as UserProfile['role'])}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-cyan-500"
                    >
                      <option value="Clinician">Clinician</option>
                      <option value="Ophthalmologist">Ophthalmologist</option>
                      <option value="Researcher">Researcher</option>
                      <option value="Student">Student</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      {t.institutionLabel}
                    </label>
                    <input
                      type="text"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs text-slate-400">{t.emailLabel}</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="clinician@simats.edu"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">{t.passwordLabel}</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  {t.confirmPasswordLabel}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    required
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:opacity-50"
            >
              {mode === 'login' ? (
                <LogIn className="h-4 w-4" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              {submitting
                ? 'Authenticating...'
                : mode === 'login'
                  ? t.signInButton
                  : t.createAccountButton}
            </button>
          </form>

          <div className="mt-4 space-y-2 border-t border-slate-800 pt-4 text-center">
            <button
              type="button"
              onClick={() => onSwitchMode(mode === 'login' ? 'register' : 'login')}
              className="text-xs font-medium text-cyan-400 hover:underline"
            >
              {mode === 'login' ? t.switchToRegister : t.switchToLogin}
            </button>

            <div>
              <button
                type="button"
                onClick={handleDemo}
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 py-2 text-xs font-semibold text-slate-300 transition hover:border-emerald-500/50 hover:text-emerald-300"
              >
                {t.continueDemo}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="py-2 text-center text-[11px] text-slate-500">
        {t.appTitle} · {t.unifiedBadge} · Firebase (`retina-system`)
      </div>
    </div>
  );
}
