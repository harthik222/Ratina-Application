import { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Database,
  Download,
  Eye,
  FileText,
  Monitor,
  Printer,
  Smartphone,
} from 'lucide-react';
import { RETINAL_LAYERS } from '../engine/octLayers';
import type { OctScanRecord, UserProfile } from '../types/oct';

export type ReportScanInput = Omit<OctScanRecord, 'id' | 'ownerUid' | 'createdAt'> & {
  id?: string;
  ownerUid?: string;
  createdAt?: string;
};

interface ReportsViewProps {
  activeReport: ReportScanInput | null;
  scans: OctScanRecord[];
  user: UserProfile | null;
  onSelectScan: (scan: OctScanRecord) => void;
  onSaveDraftReport?: (
    draft: Omit<OctScanRecord, 'id' | 'ownerUid' | 'createdAt'>,
  ) => Promise<{ syncedToCloud: boolean }>;
  onBackToStudio: () => void;
}

function getClinicalRecommendation(report: ReportScanInput): string {
  const tag = report.diagnosisTag.toLowerCase();
  const abnormal = report.layerMeasurements.filter((m) => m.status !== 'Normal');

  if (tag.includes('glaucoma') || abnormal.some((a) => a.layerId === 'RNFL' && a.status === 'Thinned')) {
    return 'RNFL / GCL+IPL thinning detected. Recommend visual field perimetry (HFA 24-2), IOP correlation, and optic nerve head OCT follow-up.';
  }
  if (tag.includes('diabetic') || abnormal.some((a) => a.status === 'Thickened')) {
    return 'Intraretinal layer thickening observed. Recommend HbA1c review, macular volume monitoring, and clinical evaluation for Diabetic Macular Edema.';
  }
  if (tag.includes('amd') || tag.includes('drusen')) {
    return 'Sub-RPE contour undulation detected. Recommend Amsler grid monitoring, AREDS2 nutritional assessment, and serial macular OCT tracking.';
  }
  return 'All 6 retinal layers demonstrate normal thickness and intact anatomical boundaries. Routine annual ophthalmic screening advised.';
}

export function ReportsView({
  activeReport,
  scans,
  user,
  onSelectScan,
  onSaveDraftReport,
  onBackToStudio,
}: ReportsViewProps) {
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const report: ReportScanInput | null = activeReport ?? scans[0] ?? null;
  const isUnsavedDraft = Boolean(report && !report.id);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJson = () => {
    if (!report) return;
    const exportPayload = {
      reportTitle: 'RetinaOCT U-Net Clinical Segmentation Report',
      generatedAt: report.createdAt ?? new Date().toISOString(),
      clinician: user?.fullName ?? 'Clinician',
      institution: user?.institution ?? 'SIMATS Engineering',
      patient: report.patientLabel,
      eyeSide: report.eyeSide,
      platform: report.platform,
      diagnosisTag: report.diagnosisTag,
      metrics: report.metrics,
      layerMeasurements: report.layerMeasurements,
      preprocessingConfig: report.preprocessingConfig,
      latency: {
        dataConsumptionMs: report.dataConsumptionMs,
        reactionTimeMs: report.reactionTimeMs,
      },
      clinicianNotes: report.clinicianNotes,
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oct-report-${report.eyeSide}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveDraft = async () => {
    if (!report || !isUnsavedDraft || !onSaveDraftReport) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const { syncedToCloud } = await onSaveDraftReport(report);
      setSaveMessage(
        syncedToCloud
          ? 'Report saved to shared Firebase Cloud Firestore — synced across Web & Android!'
          : 'Report saved to local device cache.',
      );
    } finally {
      setSaving(false);
    }
  };

  if (!report) {
    return (
      <div className="theme-card rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-10 text-center">
        <FileText className="mx-auto mb-3 h-8 w-8 text-cyan-400" />
        <h2 className="text-base font-semibold text-white">No OCT Analysis Report Yet</h2>
        <p className="mt-1 text-xs text-slate-400">
          Run an OCT U-Net segmentation in OCT Studio to generate a clinical layer report.
        </p>
        <button
          type="button"
          onClick={onBackToStudio}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:brightness-110"
        >
          <ArrowLeft className="h-4 w-4" />
          Go to OCT Studio
        </button>
      </div>
    );
  }

  const recommendation = getClinicalRecommendation(report);
  const reportDate = new Date(report.createdAt ?? Date.now()).toLocaleString();

  return (
    <div className="space-y-4">
      {/* Top Action Bar (hidden when printing) */}
      <div className="no-print theme-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToStudio}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-500/60"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Studio
          </button>

          {scans.length > 0 && (
            <select
              aria-label="Select saved report"
              value={report.id ?? 'draft'}
              onChange={(e) => {
                const found = scans.find((s) => s.id === e.target.value);
                if (found) onSelectScan(found);
              }}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
            >
              {isUnsavedDraft && <option value="draft">Latest Analysis (Unsaved Draft)</option>}
              {scans.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.patientLabel} · {s.eyeSide} ({new Date(s.createdAt).toLocaleDateString()})
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isUnsavedDraft && onSaveDraftReport && (
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:brightness-110 disabled:opacity-50"
            >
              <Database className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save to Firebase DB'}
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-500/60"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:brightness-110"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
        </div>
      </div>

      {saveMessage && (
        <div className="no-print flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* Printable Clinical Report Sheet */}
      <div className="theme-card space-y-6 rounded-2xl border border-slate-800/90 bg-slate-900/80 p-5 sm:p-7">
        {/* Report Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-teal-400 text-slate-950">
              <Eye className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                OCT Retinal Layer Segmentation Report
              </h2>
              <p className="text-xs text-slate-400">
                SIMATS Engineering · Automated Enhanced Preprocessing & U-Net Architecture
              </p>
            </div>
          </div>

          <div className="space-y-1 text-right text-xs">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 font-mono text-[11px] text-cyan-300">
              {report.platform === 'android' ? (
                <Smartphone className="h-3 w-3 text-emerald-400" />
              ) : (
                <Monitor className="h-3 w-3 text-cyan-400" />
              )}
              {report.platform.toUpperCase()} · {report.engineMode}
            </div>
            <div className="text-slate-400">Generated: {reportDate}</div>
            <div className="font-mono text-[11px] text-slate-500">
              Report ID: {report.id ?? 'LIVE-DRAFT'}
            </div>
          </div>
        </div>

        {/* Patient & Clinical Impression Summary */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="theme-surface rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Patient / Scan Label
            </div>
            <div className="mt-1 text-sm font-bold text-white">{report.patientLabel}</div>
            <div className="mt-1 text-xs text-slate-400">
              Target Eye: <strong className="text-cyan-300">{report.eyeSide}</strong> ·{' '}
              {report.imageWidth}×{report.imageHeight} px
            </div>
          </div>

          <div className="theme-surface rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Automated U-Net Impression
            </div>
            <div className="mt-1 text-sm font-bold text-cyan-300">{report.diagnosisTag}</div>
            <div className="mt-1 text-xs text-slate-400">
              Reviewed by: {user?.fullName ?? 'Clinician'} ({user?.institution ?? 'SIMATS'})
            </div>
          </div>

          <div className="theme-surface rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Segmentation Confidence
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-emerald-300">
              Dice {(report.metrics.dice * 100).toFixed(2)}% · IoU{' '}
              {(report.metrics.iou * 100).toFixed(2)}%
            </div>
            <div className="mt-0.5 text-xs text-slate-400">
              Processing: {report.dataConsumptionMs.toFixed(2)} ms · Reaction:{' '}
              {report.reactionTimeMs.toFixed(2)} ms
            </div>
          </div>
        </div>

        {/* 4-Stage Visual Pipeline Strip */}
        <div>
          <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Multi-Stage OCT Image Pipeline
          </h3>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: '1. Raw OCT Input', src: report.originalImageUrl },
              { label: '2. Enhanced Preprocessed', src: report.preprocessedImageUrl },
              { label: '3. U-Net Layer Mask', src: report.segmentationMaskUrl },
              { label: '4. Anatomical Overlay', src: report.overlayImageUrl },
            ].map((panel) => (
              <div
                key={panel.label}
                className="theme-surface overflow-hidden rounded-xl border border-slate-800 bg-slate-950/80"
              >
                <div className="border-b border-slate-800 px-2.5 py-1.5 text-[11px] font-medium text-slate-300">
                  {panel.label}
                </div>
                <div className="aspect-[16/10] bg-black/60 p-1.5">
                  <img
                    src={panel.src}
                    alt={panel.label}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Retinal Layer Thickness Diagnostic Table */}
        <div>
          <h3 className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Activity className="h-3.5 w-3.5 text-cyan-400" />
            Quantitative Retinal Layer Thickness Report (µm)
          </h3>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="theme-surface border-b border-slate-800 bg-slate-950 text-[11px] uppercase text-slate-400">
                <tr>
                  <th className="px-3 py-2.5">Retinal Layer</th>
                  <th className="px-3 py-2.5">Mean (µm)</th>
                  <th className="px-3 py-2.5">Min–Max (µm)</th>
                  <th className="px-3 py-2.5">Normal Range</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="hidden px-3 py-2.5 md:table-cell">Clinical Relevance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {report.layerMeasurements.map((m) => {
                  const spec = RETINAL_LAYERS.find((l) => l.id === m.layerId);
                  return (
                    <tr key={m.layerId} className="hover:bg-slate-800/20">
                      <td className="px-3 py-2.5 font-medium text-white">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-sm"
                            style={{ backgroundColor: m.colorHex }}
                          />
                          {m.name}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold text-cyan-300">
                        {m.meanThicknessUm}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-slate-300">
                        {m.minThicknessUm}–{m.maxThicknessUm}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-slate-400">
                        {spec ? `${spec.normalRangeUm[0]}–${spec.normalRangeUm[1]} µm` : '—'}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            m.status === 'Normal'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : m.status === 'Thinned'
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="hidden px-3 py-2.5 text-slate-400 md:table-cell">
                        {spec?.clinicalNote ?? ''}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Full U-Net Metrics & Clinical Recommendation */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="theme-surface rounded-xl border border-slate-800 bg-slate-950/70 p-4 lg:col-span-5">
            <div className="mb-2.5 text-xs font-semibold text-white">
              U-Net Evaluation Metrics
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              {(
                [
                  ['Dice', report.metrics.dice],
                  ['IoU', report.metrics.iou],
                  ['Accuracy', report.metrics.accuracy],
                  ['Precision', report.metrics.precision],
                  ['Recall', report.metrics.recall],
                  ['F1-Score', report.metrics.f1Score],
                ] as const
              ).map(([label, val]) => (
                <div key={label} className="rounded-lg border border-slate-800 bg-slate-900/70 p-2">
                  <div className="text-[10px] text-slate-400">{label}</div>
                  <div className="font-mono text-xs font-bold text-cyan-300">
                    {(val * 100).toFixed(2)}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="theme-surface flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-4 lg:col-span-7">
            <div>
              <div className="text-xs font-semibold text-white">
                Clinical Recommendation & Notes
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{recommendation}</p>
            </div>
            {report.clinicianNotes && (
              <div className="mt-3 border-t border-slate-800 pt-2.5 text-xs text-slate-400">
                <strong className="text-slate-200">Clinician Remark:</strong>{' '}
                {report.clinicianNotes}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
