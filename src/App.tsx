import { useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import {
  BarChart3,
  Database,
  Eye,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Monitor,
  Moon,
  RefreshCw,
  ScanEye,
  Settings,
  Smartphone,
  Sun,
  Users,
} from 'lucide-react';
import { AuthPages } from './components/AuthPages';
import { BenchmarksView } from './components/BenchmarksView';
import { DashboardView } from './components/DashboardView';
import { HistoryView } from './components/HistoryView';
import { LandingPage } from './components/LandingPage';
import { PatientsView } from './components/PatientsView';
import { ReportsView, type ReportScanInput } from './components/ReportsView';
import { SegmentationStudio } from './components/SegmentationStudio';
import { SettingsView } from './components/SettingsView';
import { usePreferences } from './contexts/PreferencesContext';
import type { AppLanguage } from './i18n/translations';
import {
  createDemoProfile,
  loadActiveSession,
  signOutUser,
  subscribeFirebaseAuth,
  syncUserPreferencesToCloud,
} from './services/auth';
import {
  createPatient,
  deleteOctScan,
  fetchSharedData,
  saveOctScan,
  subscribeToCloudChanges,
} from './services/database';
import { getCurrentPlatform } from './services/platform';
import type { DbStatus, OctScanRecord, PatientRecord, UserProfile } from './types/oct';

type NavTab =
  | 'dashboard'
  | 'studio'
  | 'reports'
  | 'patients'
  | 'history'
  | 'benchmarks'
  | 'settings';
type AppScreen = 'landing' | 'login' | 'register' | 'workspace';

export default function App() {
  const platform = getCurrentPlatform();
  const { prefs, resolvedTheme, t, setTheme, applyRemotePreferences } = usePreferences();

  const [user, setUser] = useState<UserProfile | null>(() => loadActiveSession());
  const [screen, setScreen] = useState<AppScreen>(() =>
    loadActiveSession() ? 'workspace' : 'landing',
  );
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [scans, setScans] = useState<OctScanRecord[]>([]);
  const [dbStatus, setDbStatus] = useState<DbStatus>({
    mode: 'local-offline-cache',
    connected: false,
    lastSyncedAt: null,
    errorMessage: null,
  });
  const [loading, setLoading] = useState(true);
  const [selectedPatientForScan, setSelectedPatientForScan] = useState<string | null>(null);
  const [activeReport, setActiveReport] = useState<ReportScanInput | null>(null);

  // Sync Android StatusBar with active Dark/Light theme
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    void StatusBar.setStyle({
      style: resolvedTheme === 'dark' ? Style.Dark : Style.Light,
    }).catch(() => {});
    void StatusBar.setBackgroundColor({
      color: resolvedTheme === 'dark' ? '#070b14' : '#ffffff',
    }).catch(() => {});
  }, [resolvedTheme]);

  // Listen to Firebase Auth state restoration
  useEffect(() => {
    return subscribeFirebaseAuth((fbUser) => {
      if (fbUser) {
        setUser(fbUser);
        if (fbUser.language || fbUser.theme || fbUser.accent) {
          applyRemotePreferences({
            language: fbUser.language as AppLanguage | undefined,
            theme: fbUser.theme,
            accent: fbUser.accent,
          });
        }
      }
    });
  }, [applyRemotePreferences]);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchSharedData(user?.uid ?? null);
      setPatients(res.patients);
      setScans(res.scans);
      setDbStatus(res.status);
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    setPatients([]);
    setScans([]);
    setActiveReport(null);
    setSelectedPatientForScan(null);
    void refreshData();
    const unsubscribe = subscribeToCloudChanges(user?.uid ?? null, () => {
      void refreshData();
    });
    return unsubscribe;
  }, [refreshData, user?.uid]);

  const handleSaveScan = async (scan: Omit<OctScanRecord, 'id' | 'ownerUid' | 'createdAt'>) => {
    const ownerUid = user?.uid ?? 'demo-guest';
    const res = await saveOctScan({ ...scan, ownerUid });
    setActiveReport(res.record);
    await refreshData();
    return { syncedToCloud: res.syncedToCloud };
  };

  const handleOpenReport = (report: ReportScanInput) => {
    setActiveReport(report);
    setActiveTab('reports');
  };

  const handleCreatePatient = async (
    patient: Omit<PatientRecord, 'id' | 'ownerUid' | 'createdAt'>,
  ) => {
    const ownerUid = user?.uid ?? 'demo-guest';
    const res = await createPatient({ ...patient, ownerUid });
    await refreshData();
    return res;
  };

  const handleDeleteScan = async (id: string) => {
    await deleteOctScan(id, user?.uid ?? null);
    await refreshData();
  };

  const handleSelectPatientForScan = (patientId: string) => {
    setSelectedPatientForScan(patientId);
    setActiveTab('studio');
  };

  const handleAuthenticated = (profile: UserProfile, warning?: string) => {
    setPatients([]);
    setScans([]);
    setActiveReport(null);
    setSelectedPatientForScan(null);
    setUser(profile);
    setAuthNotice(warning ?? null);
    setScreen('workspace');
    setActiveTab('dashboard');
  };

  const handleEnterDemo = () => {
    setPatients([]);
    setScans([]);
    setActiveReport(null);
    setSelectedPatientForScan(null);
    const demo = createDemoProfile(platform);
    setUser(demo);
    setAuthNotice(null);
    setScreen('workspace');
    setActiveTab('dashboard');
  };

  const handleSignOut = async () => {
    await signOutUser();
    setUser(null);
    setPatients([]);
    setScans([]);
    setActiveReport(null);
    setSelectedPatientForScan(null);
    setAuthNotice(null);
    setScreen('landing');
  };

  const handleQuickThemeToggle = () => {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    void syncUserPreferencesToCloud(user, { ...prefs, theme: next });
  };

  if (screen === 'landing') {
    return (
      <LandingPage
        platform={platform}
        onGoToLogin={() => setScreen('login')}
        onGoToRegister={() => setScreen('register')}
        onEnterDemo={handleEnterDemo}
      />
    );
  }

  if (screen === 'login' || screen === 'register') {
    return (
      <AuthPages
        mode={screen}
        platform={platform}
        onSwitchMode={(nextMode) => setScreen(nextMode)}
        onBackToLanding={() => setScreen('landing')}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const navItems: {
    id: NavTab;
    label: string;
    shortLabel: string;
    icon: typeof ScanEye;
  }[] = [
    { id: 'dashboard', label: t.navDashboard, shortLabel: t.navDashboardShort, icon: LayoutDashboard },
    { id: 'studio', label: t.navStudio, shortLabel: t.navStudioShort, icon: ScanEye },
    { id: 'reports', label: t.navReports, shortLabel: t.navReportsShort, icon: FileText },
    { id: 'patients', label: t.navPatients, shortLabel: t.navPatientsShort, icon: Users },
    { id: 'history', label: t.navHistory, shortLabel: t.navHistoryShort, icon: History },
    { id: 'benchmarks', label: t.navBenchmarks, shortLabel: t.navBenchmarksShort, icon: BarChart3 },
    { id: 'settings', label: t.navSettings, shortLabel: t.navSettingsShort, icon: Settings },
  ];

  return (
    <div className="theme-shell flex min-h-screen bg-[#070b14] text-slate-100">
      {/* Desktop Sidebar Navigation (Hidden on Mobile/Android Portrait) */}
      <aside className="no-print theme-sidebar hidden w-64 shrink-0 flex-col justify-between border-r border-slate-800/80 bg-[#090f1d] p-4 lg:flex">
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => setScreen('landing')}
            className="flex w-full items-center gap-3 px-1 text-left transition hover:opacity-90"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-teal-400 text-slate-950 shadow-lg shadow-cyan-500/20">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white">{t.appTitle}</div>
              <div className="text-[11px] text-cyan-400">{t.unifiedBadge}</div>
            </div>
          </button>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-500/40'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-cyan-400' : 'text-slate-500'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          {user && (
            <div className="theme-surface rounded-2xl border border-slate-800/90 bg-slate-950/70 p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate font-semibold text-white">{user.fullName}</div>
                  <div className="truncate text-[10px] text-slate-400">{user.role}</div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  title={t.signOutButton}
                  aria-label={t.signOutButton}
                  className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          <div className="theme-surface space-y-2 rounded-2xl border border-slate-800/90 bg-slate-950/70 p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Active Platform</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                {platform === 'android' ? (
                  <Smartphone className="h-3 w-3" />
                ) : (
                  <Monitor className="h-3 w-3" />
                )}
                {platform.toUpperCase()}
              </span>
            </div>
            <div className="text-[11px] leading-relaxed text-slate-400">
              <div className="font-semibold text-slate-200">SIMATS Engineering</div>
              <div>Tech Star Summit 2026</div>
              <div>Peyala Harthik · Dr. D.S. Praveen</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area (Identical UI across Web & Android) */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
        {/* Top App Bar */}
        <header className="safe-top no-print theme-header sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-800/80 bg-[#070b14]/90 px-4 py-3 backdrop-blur-md lg:px-6">
          <button
            type="button"
            onClick={() => setScreen('landing')}
            className="flex items-center gap-2.5 text-left lg:hidden"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-teal-400 text-slate-950">
              <Eye className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">{t.appTitle}</div>
              <div className="text-[10px] text-cyan-400">
                {platform === 'android' ? 'Android App' : 'Web App'} · Shared UI
              </div>
            </div>
          </button>

          <div className="hidden lg:block">
            <h1 className="text-base font-semibold text-white">{t.landingHeadline}</h1>
            <p className="text-xs text-slate-400">{t.appSubtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleQuickThemeToggle}
              aria-label="Toggle theme"
              className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:border-cyan-500/50"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-500" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                dbStatus.mode === 'firebase-cloud' && dbStatus.connected
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
              }`}
            >
              <Database className="h-3 w-3" />
              <span className="hidden sm:inline">
                {dbStatus.mode === 'firebase-cloud' && dbStatus.connected
                  ? 'Firebase Firestore Synced'
                  : 'Local Cache (Setup Firebase)'}
              </span>
              <span className="sm:hidden">
                {dbStatus.mode === 'firebase-cloud' && dbStatus.connected ? 'Firebase' : 'Local'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void refreshData()}
              aria-label="Refresh shared database"
              className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:border-cyan-500/50 hover:text-white"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
            </button>
          </div>
        </header>

        {/* Optional Auth Notice Banner */}
        {authNotice && (
          <div className="mx-auto mt-3 w-full max-w-7xl px-4 lg:px-6">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              <span>{authNotice}</span>
              <button
                type="button"
                onClick={() => setAuthNotice(null)}
                className="font-semibold underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Active View */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 lg:p-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              platform={platform}
              user={user}
              dbStatus={dbStatus}
              patients={patients}
              scans={scans}
              onNavigate={(tab) => setActiveTab(tab)}
              onOpenReport={handleOpenReport}
            />
          )}
          {activeTab === 'studio' && (
            <SegmentationStudio
              key={user?.uid ?? 'anon'}
              platform={platform}
              patients={patients}
              preselectedPatientId={selectedPatientForScan}
              onSaveScan={handleSaveScan}
              onOpenReport={handleOpenReport}
            />
          )}
          {activeTab === 'reports' && (
            <ReportsView
              activeReport={activeReport}
              scans={scans}
              user={user}
              onSelectScan={(scan) => setActiveReport(scan)}
              onSaveDraftReport={handleSaveScan}
              onBackToStudio={() => setActiveTab('studio')}
            />
          )}
          {activeTab === 'patients' && (
            <PatientsView
              platform={platform}
              patients={patients}
              onCreatePatient={handleCreatePatient}
              onSelectForScan={handleSelectPatientForScan}
            />
          )}
          {activeTab === 'history' && (
            <HistoryView
              scans={scans}
              onDeleteScan={handleDeleteScan}
              onOpenReport={handleOpenReport}
            />
          )}
          {activeTab === 'benchmarks' && <BenchmarksView scans={scans} />}
          {activeTab === 'settings' && (
            <SettingsView
              dbStatus={dbStatus}
              user={user}
              onSignOut={handleSignOut}
              onOpenAuth={(mode) => setScreen(mode)}
              onConfigSaved={refreshData}
            />
          )}
        </main>
      </div>

      {/* Bottom Mobile / Android Tab Bar */}
      <nav className="safe-bottom no-print theme-bottom-nav fixed inset-x-0 bottom-0 z-40 flex overflow-x-auto border-t border-slate-800 bg-[#090f1d]/95 backdrop-blur-md lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex min-w-[58px] flex-1 flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium transition ${
                active ? 'text-cyan-400' : 'text-slate-400'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
