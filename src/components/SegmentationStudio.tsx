import { useEffect, useState } from 'react';
import {
  Activity,
  Camera,
  CheckCircle2,
  Cpu,
  Database,
  Eye,
  FileText,
  ImagePlus,
  Layers,
  Play,
  Sliders,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  generateSyntheticOctDataUrl,
  RETINAL_LAYERS,
  SAMPLE_OCT_PRESETS,
} from '../engine/octLayers';
import { runOctSegmentationPipeline } from '../engine/octPipeline';
import { loadCloudConfig } from '../services/database';
import { pickOrCaptureOctImage } from '../services/platform';
import type { ReportScanInput } from './ReportsView';
import type {
  OctScanRecord,
  PatientRecord,
  PipelineOutput,
  PlatformType,
  PreprocessingConfig,
} from '../types/oct';

interface SegmentationStudioProps {
  platform: PlatformType;
  patients: PatientRecord[];
  preselectedPatientId?: string | null;
  onSaveScan: (
    scan: Omit<OctScanRecord, 'id' | 'ownerUid' | 'createdAt'>,
  ) => Promise<{ syncedToCloud: boolean }>;
  onOpenReport: (draft: ReportScanInput) => void;
}

type ViewerMode = 'grid' | 'original' | 'preprocessed' | 'mask' | 'overlay';

export function SegmentationStudio({
  platform,
  patients,
  preselectedPatientId,
  onSaveScan,
  onOpenReport,
}: SegmentationStudioProps) {
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    preselectedPatientId ?? patients[0]?.id ?? '',
  );
  const [eyeSide, setEyeSide] = useState<'OD' | 'OS'>('OD');
  const [sourceLabel, setSourceLabel] = useState<string>(SAMPLE_OCT_PRESETS[0].label);
  const [originalImageUrl, setOriginalImageUrl] = useState<string>('');
  const [config, setConfig] = useState<PreprocessingConfig>({
    denoise: true,
    clahe: true,
    normalize: true,
    boundaryEnhance: true,
    speckleStrength: 0.72,
  });

  const [viewerMode, setViewerMode] = useState<ViewerMode>('grid');
  const [isRunning, setIsRunning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [output, setOutput] = useState<PipelineOutput | null>(null);
  const [notes, setNotes] = useState('');
  const [saveBanner, setSaveBanner] = useState<string | null>(null);
  const [autoOpenReport, setAutoOpenReport] = useState(true);

  useEffect(() => {
    if (preselectedPatientId) {
      setSelectedPatientId(preselectedPatientId);
    }
  }, [preselectedPatientId]);

  useEffect(() => {
    // Load initial Healthy Macula OCT preset so studio is immediately interactive
    const preset = SAMPLE_OCT_PRESETS[0];
    const url = generateSyntheticOctDataUrl(preset.condition);
    setOriginalImageUrl(url);
    setSourceLabel(preset.label);
    setEyeSide(preset.eyeSide);
  }, []);

  const handleLoadPreset = async (presetId: string) => {
    const preset = SAMPLE_OCT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const url = generateSyntheticOctDataUrl(preset.condition);
    setOriginalImageUrl(url);
    setSourceLabel(preset.label);
    setEyeSide(preset.eyeSide);
    setSaveBanner(null);
    await executePipeline(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setOriginalImageUrl(reader.result);
        setSourceLabel(file.name);
        setOutput(null);
        setSaveBanner(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleNativeCapture = async (source: 'camera' | 'gallery') => {
    const dataUrl = await pickOrCaptureOctImage(source);
    if (dataUrl) {
      setOriginalImageUrl(dataUrl);
      setSourceLabel(source === 'camera' ? 'Camera OCT Capture' : 'Gallery OCT Image');
      setOutput(null);
      setSaveBanner(null);
    }
  };

  const buildReportInput = (
    result: PipelineOutput,
    imageSrc: string,
  ): Omit<OctScanRecord, 'id' | 'ownerUid' | 'createdAt'> => {
    const patient = patients.find((p) => p.id === selectedPatientId);
    const patientLabel = patient
      ? `${patient.fullName} (${patient.patientCode})`
      : sourceLabel;
    const cfg = loadCloudConfig();

    return {
      patientId: patient?.id ?? null,
      patientLabel,
      eyeSide,
      diagnosisTag: result.diagnosisSuggestion,
      platform,
      engineMode: cfg.engineMode,
      preprocessingConfig: config,
      originalImageUrl: imageSrc,
      preprocessedImageUrl: result.preprocessedImageUrl,
      segmentationMaskUrl: result.segmentationMaskUrl,
      overlayImageUrl: result.overlayImageUrl,
      layerMeasurements: result.layerMeasurements,
      metrics: result.metrics,
      dataConsumptionMs: result.dataConsumptionMs,
      reactionTimeMs: result.reactionTimeMs,
      imageWidth: result.width,
      imageHeight: result.height,
      clinicianNotes: notes.trim() || `Processed on ${platform.toUpperCase()} (${sourceLabel})`,
    };
  };

  const executePipeline = async (overrideUrl?: string, openReportAfter = false) => {
    const targetUrl = overrideUrl ?? originalImageUrl;
    if (!targetUrl) return;
    setIsRunning(true);
    setSaveBanner(null);
    try {
      const cfg = loadCloudConfig();
      const result = await runOctSegmentationPipeline({
        imageUrl: targetUrl,
        config,
        engineMode: cfg.engineMode,
        pythonUnetUrl: cfg.pythonUnetUrl,
      });
      setOutput(result);
      if (openReportAfter) {
        onOpenReport(buildReportInput(result, targetUrl));
      }
    } finally {
      setIsRunning(false);
    }
  };

  const handleSaveToSharedDb = async () => {
    if (!output || !originalImageUrl) return;
    setIsSaving(true);
    try {
      const { syncedToCloud } = await onSaveScan(buildReportInput(output, originalImageUrl));

      setSaveBanner(
        syncedToCloud
          ? 'Saved to shared Firebase Cloud Firestore — instantly visible on Web & Android!'
          : 'Saved to local device cache (configure Firebase in Cloud DB tab to sync across Web & Android).',
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Controls Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left: Input & Presets */}
        <div className="space-y-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 backdrop-blur xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Eye className="h-4 w-4 text-cyan-400" />
              OCT Scan Acquisition
            </h2>
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
              {platform === 'android' ? 'Android Shell' : 'Web Browser'}
            </span>
          </div>

          {/* Patient & Eye Selector */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-slate-400">Patient Record</label>
              <select
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-500"
              >
                <option value="">Quick Scan (No Patient Linked)</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.patientCode})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Eye</label>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-700 bg-slate-950 p-1">
                {(['OD', 'OS'] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => setEyeSide(side)}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                      eyeSide === side
                        ? 'bg-cyan-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {side}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Upload / Camera / Gallery buttons */}
          <div className="grid grid-cols-3 gap-2">
            <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-700 bg-slate-950/60 px-2 py-3 text-center text-xs font-medium text-slate-300 transition hover:border-cyan-500/70 hover:text-cyan-300">
              <Upload className="h-4 w-4 text-cyan-400" />
              <span>Upload OCT</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={() => handleNativeCapture('camera')}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-700/80 bg-slate-950/60 px-2 py-3 text-xs font-medium text-slate-300 transition hover:border-cyan-500/70 hover:text-cyan-300"
            >
              <Camera className="h-4 w-4 text-cyan-400" />
              <span>Camera</span>
            </button>
            <button
              type="button"
              onClick={() => handleNativeCapture('gallery')}
              className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-700/80 bg-slate-950/60 px-2 py-3 text-xs font-medium text-slate-300 transition hover:border-cyan-500/70 hover:text-cyan-300"
            >
              <ImagePlus className="h-4 w-4 text-cyan-400" />
              <span>Gallery</span>
            </button>
          </div>

          {/* Clinical OCT Presets */}
          <div>
            <p className="mb-2 text-xs font-medium text-slate-400">
              Clinical OCT B-Scan Samples (1-Click Test)
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SAMPLE_OCT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleLoadPreset(preset.id)}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    sourceLabel === preset.label
                      ? 'border-cyan-500/70 bg-cyan-500/10'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-100">{preset.label}</div>
                  <div className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                    {preset.description}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Enhanced Preprocessing & Run */}
        <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 backdrop-blur xl:col-span-7">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Sliders className="h-4 w-4 text-cyan-400" />
                Enhanced Preprocessing & U-Net Pipeline
              </h2>
              <span className="text-xs text-slate-400">Source: {sourceLabel}</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {(
                [
                  ['denoise', 'Noise & Speckle Reduction'],
                  ['normalize', 'Intensity Normalization'],
                  ['clahe', 'CLAHE Contrast Boost'],
                  ['boundaryEnhance', 'Boundary Enhancement'],
                ] as const
              ).map(([key, label]) => {
                const active = config[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, [key]: !prev[key] }))}
                    className={`rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-cyan-500/60 bg-cyan-500/10 text-cyan-100'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold leading-tight">{label}</span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          active ? 'bg-cyan-400 shadow-[0_0_8px_#22d3ee]' : 'bg-slate-700'
                        }`}
                      />
                    </div>
                    <div className="mt-1.5 text-[10px] text-slate-400">
                      {active ? 'Enabled' : 'Bypassed'}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-slate-300">Speckle Filtering Strength</span>
                <span className="font-mono text-cyan-300">
                  {Math.round(config.speckleStrength * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={config.speckleStrength}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, speckleStrength: Number(e.target.value) }))
                }
                className="w-full accent-cyan-400"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={autoOpenReport}
                onChange={(e) => setAutoOpenReport(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-cyan-400"
              />
              <span>Open Clinical Report view automatically after analysis</span>
            </label>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <button
                type="button"
                disabled={!originalImageUrl || isRunning}
                onClick={() => executePipeline(undefined, autoOpenReport)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:opacity-50"
              >
                <Play className="h-4 w-4 fill-current" />
                {isRunning ? 'Running U-Net Segmentation...' : 'Run Enhanced U-Net Segmentation'}
              </button>

              {output && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenReport(buildReportInput(output, originalImageUrl))}
                    className="flex items-center justify-center gap-2 rounded-xl border border-cyan-500/50 bg-cyan-500/15 px-4 py-3 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
                  >
                    <FileText className="h-4 w-4" />
                    View Report
                  </button>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={handleSaveToSharedDb}
                    className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-50"
                  >
                    <Database className="h-4 w-4" />
                    {isSaving ? 'Syncing...' : 'Save to Shared DB'}
                  </button>
                </>
              )}
            </div>
          </div>

          {saveBanner && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{saveBanner}</span>
            </div>
          )}
        </div>
      </div>

      {/* OCT Visual Comparison Viewer */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 backdrop-blur">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-white">
              Multi-Stage Retinal Layer Visualization
            </h3>
          </div>

          <div className="flex flex-wrap gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
            {(
              [
                ['grid', '4-Stage Grid'],
                ['original', 'Raw OCT'],
                ['preprocessed', 'Preprocessed'],
                ['mask', 'U-Net Mask'],
                ['overlay', 'Overlay'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewerMode(mode)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  viewerMode === mode
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {viewerMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StageCard title="1. Raw OCT B-Scan" imgUrl={originalImageUrl} badge="Input" />
            <StageCard
              title="2. Enhanced Preprocessing"
              imgUrl={output?.preprocessedImageUrl}
              badge="Denoise + CLAHE"
            />
            <StageCard
              title="3. U-Net Layer Mask"
              imgUrl={output?.segmentationMaskUrl}
              badge="6 Retinal Layers"
            />
            <StageCard
              title="4. Anatomical Overlay"
              imgUrl={output?.overlayImageUrl}
              badge="Boundary Contours"
            />
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 p-3">
            <img
              src={
                viewerMode === 'original'
                  ? originalImageUrl
                  : viewerMode === 'preprocessed'
                    ? (output?.preprocessedImageUrl ?? originalImageUrl)
                    : viewerMode === 'mask'
                      ? (output?.segmentationMaskUrl ?? originalImageUrl)
                      : (output?.overlayImageUrl ?? originalImageUrl)
              }
              alt="OCT Segmentation View"
              className="oct-canvas-img mx-auto max-h-[380px] w-full rounded-lg object-contain"
            />
          </div>
        )}

        {/* Layer Legend */}
        <div className="mt-4 flex flex-wrap gap-2">
          {RETINAL_LAYERS.map((layer) => (
            <div
              key={layer.id}
              className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1 text-[11px] text-slate-300"
            >
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: layer.colorHex }}
              />
              <span className="font-semibold text-white">{layer.shortName}</span>
              <span className="hidden text-slate-400 sm:inline">({layer.normalRangeUm[0]}–{layer.normalRangeUm[1]} µm)</span>
            </div>
          ))}
        </div>
      </div>

      {/* Metrics, Layer Thicknesses, and Clinician Notes */}
      {output && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Layer Thickness Table */}
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Activity className="h-4 w-4 text-cyan-400" />
                Retinal Layer Thickness Profile (µm)
              </h3>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-200">
                <Sparkles className="h-3.5 w-3.5" />
                {output.diagnosisSuggestion}
              </span>
            </div>

            <div className="space-y-2.5">
              {output.layerMeasurements.map((m) => (
                <div
                  key={m.layerId}
                  className="flex items-center justify-between rounded-xl border border-slate-800/90 bg-slate-950/70 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 shrink-0 rounded"
                      style={{ backgroundColor: m.colorHex }}
                    />
                    <div>
                      <div className="text-xs font-semibold text-slate-100">{m.name}</div>
                      <div className="text-[11px] text-slate-400">
                        Range: {m.minThicknessUm}–{m.maxThicknessUm} µm
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-white">
                      {m.meanThicknessUm} µm
                    </span>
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
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* U-Net Evaluation Metrics & Runtime Telemetry */}
          <div className="space-y-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 lg:col-span-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Cpu className="h-4 w-4 text-cyan-400" />
              U-Net Segmentation Metrics & Latency
            </h3>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {(
                [
                  ['Dice Coeff.', output.metrics.dice],
                  ['IoU', output.metrics.iou],
                  ['Accuracy', output.metrics.accuracy],
                  ['Precision', output.metrics.precision],
                  ['Recall', output.metrics.recall],
                  ['F1-Score', output.metrics.f1Score],
                ] as const
              ).map(([label, val]) => (
                <div
                  key={label}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-center"
                >
                  <div className="text-[11px] text-slate-400">{label}</div>
                  <div className="mt-1 font-mono text-base font-bold text-cyan-300">
                    {(val * 100).toFixed(2)}%
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[11px] text-slate-400">Data Processing Time</div>
                <div className="mt-1 font-mono text-lg font-bold text-emerald-300">
                  {output.dataConsumptionMs.toFixed(2)} ms
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[11px] text-slate-400">Total Reaction Time</div>
                <div className="mt-1 font-mono text-lg font-bold text-indigo-300">
                  {output.reactionTimeMs.toFixed(2)} ms
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Clinician Notes</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add observations before saving to shared database..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StageCard({
  title,
  imgUrl,
  badge,
}: {
  title: string;
  imgUrl?: string;
  badge: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/80">
      <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-2">
        <span className="text-xs font-medium text-slate-200">{title}</span>
        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-cyan-300">
          {badge}
        </span>
      </div>
      <div className="flex aspect-[16/10] items-center justify-center bg-black/50 p-2">
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={title}
            className="oct-canvas-img h-full w-full rounded object-contain"
          />
        ) : (
          <span className="text-xs text-slate-500">Click &ldquo;Run Enhanced U-Net&rdquo;</span>
        )}
      </div>
    </div>
  );
}
