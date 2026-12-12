import {
  Activity,
  ArrowRight,
  BarChart3,
  Clock,
  Database,
  Eye,
  FileText,
  Monitor,
  ScanEye,
  Smartphone,
  UserPlus,
  Users,
} from 'lucide-react';
import type {
  DbStatus,
  OctScanRecord,
  PatientRecord,
  PlatformType,
  UserProfile,
} from '../types/oct';

interface DashboardViewProps {
  platform: PlatformType;
  user: UserProfile | null;
  dbStatus: DbStatus;
  patients: PatientRecord[];
  scans: OctScanRecord[];
  onNavigate: (tab: 'studio' | 'reports' | 'patients' | 'history' | 'benchmarks' | 'settings') => void;
  onOpenReport: (scan: OctScanRecord) => void;
}

export function DashboardView({
  platform,
  user,
  dbStatus,
  patients,
  scans,
  onNavigate,
  onOpenReport,
}: DashboardViewProps) {
  const webScansCount = scans.filter((s) => s.platform === 'web').length;
  const androidScansCount = scans.filter((s) => s.platform === 'android').length;

  const meanDice =
    scans.length > 0
      ? (scans.reduce((acc, s) => acc + s.metrics.dice, 0) / scans.length) * 100
      : 95.38;

  const meanReaction =
    scans.length > 0
      ? scans.reduce((acc, s) => acc + s.reactionTimeMs, 0) / scans.length
      : 31.81;

  // Compute clinical condition distribution across scans & patients
  const conditionBuckets = [
    { label: 'Healthy Retina', color: 'bg-emerald-400', match: ['healthy', 'normal'] },
    { label: 'Diabetic Retinopathy', color: 'bg-cyan-400', match: ['diabetic', 'edema'] },
    { label: 'AMD / Drusen', color: 'bg-amber-400', match: ['amd', 'drusen', 'macular'] },
    { label: 'Glaucoma', color: 'bg-rose-400', match: ['glaucoma', 'rnfl'] },
  ].map((bucket) => {
    const count = scans.filter((s) =>
      bucket.match.some((kw) => s.diagnosisTag.toLowerCase().includes(kw)),
    ).length;
    return { ...bucket, count };
  });

  const maxBucketCount = Math.max(1, ...conditionBuckets.map((b) => b.count));

  return (
    <div className="space-y-5">
      {/* Hero Clinical Welcome & Quick Actions */}
      <div className="theme-card flex flex-col justify-between gap-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-5 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-semibold text-cyan-300">
              {platform === 'android' ? (
                <Smartphone className="h-3 w-3" />
              ) : (
                <Monitor className="h-3 w-3" />
              )}
              {platform.toUpperCase()} WORKSPACE
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold ${
                dbStatus.mode === 'firebase-cloud' && dbStatus.connected
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
              }`}
            >
              <Database className="h-3 w-3" />
              {dbStatus.mode === 'firebase-cloud' && dbStatus.connected
                ? 'Firebase Cloud Synced'
                : 'Local Device Cache'}
            </span>
          </div>

          <h2 className="text-lg font-bold text-white sm:text-xl">
            Welcome{user?.fullName ? `, ${user.fullName}` : ''}
          </h2>
          <p className="text-xs text-slate-400">
            {user?.role ?? 'Clinician'} · {user?.institution ?? 'SIMATS Engineering'} — Real-time
            RetinaOCT U-Net overview shared across Web & Android.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-md shadow-cyan-500/20 transition hover:brightness-110"
          >
            <ScanEye className="h-4 w-4" />
            New OCT Segmentation
          </button>

          <button
            type="button"
            onClick={() => onNavigate('patients')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/60"
          >
            <UserPlus className="h-4 w-4 text-cyan-400" />
            Add Patient
          </button>

          {scans[0] && (
            <button
              type="button"
              onClick={() => onOpenReport(scans[0])}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
            >
              <FileText className="h-4 w-4" />
              Latest Report
            </button>
          )}
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={<Eye className="h-4 w-4 text-cyan-400" />}
          label="Total OCT Scans"
          value={String(scans.length)}
          subtext={`${webScansCount} Web · ${androidScansCount} Android`}
          onClick={() => onNavigate('history')}
        />
        <KpiCard
          icon={<Users className="h-4 w-4 text-emerald-400" />}
          label="Registered Patients"
          value={String(patients.length)}
          subtext="Synced across Web & Android"
          onClick={() => onNavigate('patients')}
        />
        <KpiCard
          icon={<Activity className="h-4 w-4 text-indigo-400" />}
          label="Mean U-Net Dice"
          value={`${meanDice.toFixed(2)}%`}
          subtext="6-Layer Retinal Segmentation"
          onClick={() => onNavigate('benchmarks')}
        />
        <KpiCard
          icon={<Clock className="h-4 w-4 text-amber-400" />}
          label="Mean Reaction Time"
          value={`${meanReaction.toFixed(2)} ms`}
          subtext="Enhanced Preprocessing + U-Net"
          onClick={() => onNavigate('benchmarks')}
        />
      </div>

      {/* Middle Analytics & Platform Split */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Pathology Distribution */}
        <div className="theme-card space-y-3 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <BarChart3 className="h-4 w-4 text-cyan-400" />
              Detected Clinical Findings Breakdown
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('benchmarks')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:underline"
            >
              View Benchmarks
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="space-y-3 pt-1">
            {conditionBuckets.map((b) => {
              const pct = Math.max(6, (b.count / maxBucketCount) * 100);
              return (
                <div key={b.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200">{b.label}</span>
                    <span className="font-mono font-semibold text-white">{b.count} scans</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full ${b.color} transition-all`}
                      style={{ width: `${b.count === 0 ? 4 : pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cross-Platform Sync Card */}
        <div className="theme-card flex flex-col justify-between space-y-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 lg:col-span-5">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-white">
              Cross-Platform Sync Status
            </h3>
            <p className="text-xs text-slate-400">
              Scans and patient records created in your Android APK and Web browser share the same
              Firestore collections (`patients` & `oct_scans`).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="theme-surface rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                <Monitor className="h-4 w-4" />
                Web Scans
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-white">{webScansCount}</div>
            </div>
            <div className="theme-surface rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <Smartphone className="h-4 w-4" />
                Android Scans
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-white">
                {androidScansCount}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/60"
          >
            Manage Firebase, Language & Theme
          </button>
        </div>
      </div>

      {/* Recent OCT Scans Feed */}
      <div className="theme-card space-y-3 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Recent OCT Segmentation Reports</h3>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:underline"
          >
            Open Full Archive
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {scans.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-400">
            No scans yet. Click &ldquo;New OCT Segmentation&rdquo; to analyze your first scan.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            {scans.slice(0, 4).map((scan) => (
              <div
                key={scan.id}
                className="theme-surface flex flex-col justify-between overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70"
              >
                <div className="relative aspect-[16/9] bg-black/60">
                  <img
                    src={scan.overlayImageUrl || scan.originalImageUrl}
                    alt={scan.patientLabel}
                    className="h-full w-full object-contain"
                  />
                  <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-slate-950/90 px-2 py-0.5 text-[10px] font-semibold text-slate-200">
                    {scan.platform === 'android' ? (
                      <Smartphone className="h-2.5 w-2.5 text-emerald-400" />
                    ) : (
                      <Monitor className="h-2.5 w-2.5 text-cyan-400" />
                    )}
                    {scan.platform.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-2 p-3">
                  <div>
                    <div className="truncate text-xs font-semibold text-white">
                      {scan.patientLabel}
                    </div>
                    <div className="truncate text-[11px] text-cyan-300">{scan.diagnosisTag}</div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      Eye: <strong className="text-slate-200">{scan.eyeSide}</strong>
                    </span>
                    <span className="font-mono text-emerald-300">
                      Dice {(scan.metrics.dice * 100).toFixed(1)}%
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenReport(scan)}
                    className="w-full rounded-lg border border-cyan-500/40 bg-cyan-500/10 py-1.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/20"
                  >
                    Open Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  subtext,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtext: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="theme-card flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 text-left transition hover:border-cyan-500/50"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span className="theme-surface rounded-lg border border-slate-800 bg-slate-950 p-1.5">
          {icon}
        </span>
      </div>
      <div className="mt-2 font-mono text-2xl font-bold text-white">{value}</div>
      <div className="mt-1 text-[11px] text-slate-400">{subtext}</div>
    </button>
  );
}
