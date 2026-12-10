import {
  Activity,
  ArrowRight,
  Cpu,
  Database,
  Eye,
  Globe,
  Layers,
  Monitor,
  Moon,
  ShieldCheck,
  Sliders,
  Smartphone,
  Sun,
} from 'lucide-react';
import { RETINAL_LAYERS } from '../engine/octLayers';
import { usePreferences } from '../contexts/PreferencesContext';
import { SUPPORTED_LANGUAGES, type AppLanguage } from '../i18n/translations';
import type { PlatformType } from '../types/oct';

interface LandingPageProps {
  platform: PlatformType;
  onGoToLogin: () => void;
  onGoToRegister: () => void;
  onEnterDemo: () => void;
}

export function LandingPage({
  platform,
  onGoToLogin,
  onGoToRegister,
  onEnterDemo,
}: LandingPageProps) {
  const { prefs, resolvedTheme, t, setLanguage, setTheme } = usePreferences();

  return (
    <div className="theme-shell min-h-screen bg-[#070b14] text-slate-100">
      {/* Top Navbar */}
      <header className="safe-top theme-header sticky top-0 z-30 border-b border-slate-800/80 bg-[#070b14]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 lg:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-teal-400 text-slate-950 shadow-lg shadow-cyan-500/20">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white">{t.appTitle}</div>
              <div className="text-[11px] text-cyan-400">{t.unifiedBadge}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Language Switcher */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-2 py-1">
              <Globe className="h-3.5 w-3.5 text-cyan-400" />
              <select
                aria-label="Language"
                value={prefs.language}
                onChange={(e) => setLanguage(e.target.value as AppLanguage)}
                className="bg-transparent text-xs font-medium text-slate-200 outline-none"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                    {lang.nativeName}
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
              className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-300 transition hover:border-cyan-500/60"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-500" />
              )}
            </button>

            <button
              type="button"
              onClick={onGoToLogin}
              className="hidden rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/60 sm:inline-flex"
            >
              {t.landingSignIn}
            </button>
            <button
              type="button"
              onClick={onGoToRegister}
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-md shadow-cyan-500/20 transition hover:brightness-110"
            >
              {t.landingGetStarted}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-7xl space-y-12 px-4 py-10 lg:px-6 lg:py-16">
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
              <span>{t.landingBadge}</span>
              <span className="opacity-50">•</span>
              <span className="inline-flex items-center gap-1">
                {platform === 'android' ? (
                  <Smartphone className="h-3.5 w-3.5" />
                ) : (
                  <Monitor className="h-3.5 w-3.5" />
                )}
                {platform.toUpperCase()}
              </span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {t.landingHeadline}
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
              {t.landingSubhead}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onGoToRegister}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
              >
                {t.landingGetStarted}
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onGoToLogin}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-cyan-500/60"
              >
                {t.landingSignIn}
              </button>

              <button
                type="button"
                onClick={onEnterDemo}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
              >
                {t.landingDemoAccess}
              </button>
            </div>

            <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Firebase Auth + Cloud Firestore
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-cyan-400" />
                On-Device & Keras U-Net Ready
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-indigo-400" />
                5 Languages + Dark/Light Theme
              </span>
            </div>
          </div>

          {/* Right Preview Card */}
          <div className="theme-card rounded-3xl border border-slate-800/90 bg-slate-900/70 p-5 shadow-2xl lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold text-white">
                <Layers className="h-4 w-4 text-cyan-400" />
                {t.landingMetricsTitle}
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                p &gt; 0.05 Cross-Platform Parity
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Dice Coefficient', value: '95.84%' },
                { label: 'IoU Score', value: '92.10%' },
                { label: 'Web Latency', value: '28.00 ms' },
                { label: 'Mobile Latency', value: '30.15 ms' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="theme-surface rounded-2xl border border-slate-800 bg-slate-950/70 p-3"
                >
                  <div className="text-[11px] text-slate-400">{stat.label}</div>
                  <div className="mt-1 font-mono text-lg font-bold text-cyan-300">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Segmented Retinal Layers
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {RETINAL_LAYERS.map((layer) => (
                  <div
                    key={layer.id}
                    className="theme-surface flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-2.5 py-1.5 text-[11px]"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: layer.colorHex }}
                    />
                    <span className="font-semibold text-slate-100">{layer.shortName}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3 Core Architecture Pillars */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <FeatureCard
            icon={<Sliders className="h-5 w-5 text-cyan-400" />}
            title={t.landingFeature1Title}
            desc={t.landingFeature1Desc}
          />
          <FeatureCard
            icon={<Activity className="h-5 w-5 text-emerald-400" />}
            title={t.landingFeature2Title}
            desc={t.landingFeature2Desc}
          />
          <FeatureCard
            icon={<Database className="h-5 w-5 text-indigo-400" />}
            title={t.landingFeature3Title}
            desc={t.landingFeature3Desc}
          />
        </section>

        {/* Project Credits Footer */}
        <footer className="theme-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/60 px-5 py-4 text-xs text-slate-400">
          <div>
            <strong className="text-white">SIMATS Engineering</strong> · Tech Star Summit 2026
          </div>
          <div>Student: Peyala Harthik (Reg. No: 192373057) · Guide: Dr. D.S. Praveen</div>
        </footer>
      </main>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="theme-card rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5">
      <div className="theme-surface mb-3 inline-flex rounded-xl border border-slate-800 bg-slate-950 p-2.5">
        {icon}
      </div>
      <h2 className="text-sm font-bold text-white">{title}</h2>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{desc}</p>
    </div>
  );
}
