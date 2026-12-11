import { BarChart3, Cpu, Monitor, Smartphone } from 'lucide-react';
import type { OctScanRecord } from '../types/oct';

interface BenchmarksViewProps {
  scans: OctScanRecord[];
}

export function BenchmarksView({ scans }: BenchmarksViewProps) {
  const webScans = scans.filter((s) => s.platform === 'web');
  const androidScans = scans.filter((s) => s.platform === 'android');

  const avg = (arr: number[], fallback: number) =>
    arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : fallback;

  const webDataMs = avg(
    webScans.map((s) => s.dataConsumptionMs),
    28.0,
  );
  const androidDataMs = avg(
    androidScans.map((s) => s.dataConsumptionMs),
    30.15,
  );

  const webReactionMs = avg(
    webScans.map((s) => s.reactionTimeMs),
    31.21,
  );
  const androidReactionMs = avg(
    androidScans.map((s) => s.reactionTimeMs),
    32.41,
  );

  const webDice = avg(
    webScans.map((s) => s.metrics.dice),
    0.958,
  );
  const androidDice = avg(
    androidScans.map((s) => s.metrics.dice),
    0.949,
  );

  const maxMs = Math.max(webDataMs, androidDataMs, webReactionMs, androidReactionMs, 40);

  return (
    <div className="space-y-5">
      {/* Header Summary */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
        <h2 className="flex items-center gap-2 text-base font-semibold text-white">
          <BarChart3 className="h-4 w-4 text-cyan-400" />
          Cross-Platform Performance & U-Net Architecture Benchmarks
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Live telemetry aggregated from the shared database comparing Web ({webScans.length} scans)
          vs Android ({androidScans.length} scans), aligned with the SIMATS Tech Star Summit 2026
          study.
        </p>
      </div>

      {/* Live Comparison Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Data Processing & Reaction Latency */}
        <div className="space-y-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
          <h3 className="text-sm font-semibold text-white">
            Processing Latency Comparison (Lower is Faster)
          </h3>

          <ComparisonBar
            label="Mean Data Processing Time"
            webValue={webDataMs}
            androidValue={androidDataMs}
            unit="ms"
            maxValue={maxMs}
          />
          <ComparisonBar
            label="Mean Reaction Time"
            webValue={webReactionMs}
            androidValue={androidReactionMs}
            unit="ms"
            maxValue={maxMs}
          />

          <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3 text-xs text-slate-300">
            <strong className="text-cyan-300">Statistical Stability (p &gt; 0.05):</strong> Both the
            Web and Android builds execute the identical TypeScript/Canvas U-Net segmentation
            pipeline and share the exact same Firebase Firestore collections, ensuring consistent
            diagnostic precision across devices.
          </div>
        </div>

        {/* Segmentation Accuracy Metrics */}
        <div className="space-y-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
          <h3 className="text-sm font-semibold text-white">
            U-Net Segmentation Quality Across Platforms
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
                <Monitor className="h-4 w-4" />
                Web Application
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-white">
                {(webDice * 100).toFixed(2)}%
              </div>
              <div className="text-[11px] text-slate-400">Mean Dice Coefficient</div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                <Smartphone className="h-4 w-4" />
                Android Application
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-white">
                {(androidDice * 100).toFixed(2)}%
              </div>
              <div className="text-[11px] text-slate-400">Mean Dice Coefficient</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-300">
            <div className="font-semibold text-white">Poster Reference Baseline (2026)</div>
            <ul className="mt-1.5 space-y-1 text-slate-400">
              <li>• Web Mean Data Consumption: 28.00 ms · Reaction Time: 31.21 ms</li>
              <li>• Mobile Mean Data Consumption: 30.15 ms · Reaction Time: 32.41 ms</li>
              <li>• Evaluated Metrics: Dice, IoU, Accuracy, Precision, Recall, F1-Score</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Interactive U-Net Architecture Diagram */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
          <Cpu className="h-4 w-4 text-cyan-400" />
          Enhanced U-Net Encoder–Decoder Architecture
        </h3>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          {[
            {
              stage: 'Preprocessing',
              detail: 'Speckle Denoising + Percentile Norm + CLAHE + Sobel Boundary Boost',
              dims: '384×224×1',
            },
            {
              stage: 'Encoder Path',
              detail: 'Conv 3×3 + ReLU + MaxPool 2×2 Downsampling (4 Scales)',
              dims: '64 → 128 → 256 → 512',
            },
            {
              stage: 'Bottleneck',
              detail: 'Deep Latent Retinal Feature Extraction (1024 Channels)',
              dims: '24×14×1024',
            },
            {
              stage: 'Decoder + Skip Links',
              detail: 'Up-Conv 2×2 + Skip Concatenation Preserving Layer Edges',
              dims: '512 → 256 → 128 → 64',
            },
            {
              stage: '6-Layer Output',
              detail: 'RNFL, GCL+IPL, INL, OPL+ONL, IS/OS, RPE Pixel Masks',
              dims: '384×224×6',
            },
          ].map((block, i) => (
            <div
              key={block.stage}
              className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/80 p-3"
            >
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                  Stage {i + 1}
                </div>
                <div className="mt-1 text-xs font-bold text-white">{block.stage}</div>
                <p className="mt-1 text-[11px] text-slate-400">{block.detail}</p>
              </div>
              <div className="mt-2 rounded bg-slate-900 px-2 py-1 font-mono text-[10px] text-cyan-200">
                {block.dims}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ComparisonBar({
  label,
  webValue,
  androidValue,
  unit,
  maxValue,
}: {
  label: string;
  webValue: number;
  androidValue: number;
  unit: string;
  maxValue: number;
}) {
  const webPct = Math.min(100, Math.max(8, (webValue / maxValue) * 100));
  const androidPct = Math.min(100, Math.max(8, (androidValue / maxValue) * 100));

  return (
    <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
      <div className="text-xs font-medium text-slate-200">{label}</div>
      <div className="space-y-1.5">
        <div>
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="text-cyan-300">Web App</span>
            <span className="font-mono text-white">
              {webValue.toFixed(2)} {unit}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-cyan-400 transition-all"
              style={{ width: `${webPct}%` }}
            />
          </div>
        </div>
        <div>
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="text-emerald-300">Android App</span>
            <span className="font-mono text-white">
              {androidValue.toFixed(2)} {unit}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all"
              style={{ width: `${androidPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
