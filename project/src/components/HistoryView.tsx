import { useState } from 'react';
import { FileText, History, Monitor, Smartphone, Trash2, X } from 'lucide-react';
import type { OctScanRecord } from '../types/oct';

interface HistoryViewProps {
  scans: OctScanRecord[];
  onDeleteScan: (id: string) => Promise<void>;
  onOpenReport: (scan: OctScanRecord) => void;
}

export function HistoryView({ scans, onDeleteScan, onOpenReport }: HistoryViewProps) {
  const [platformFilter, setPlatformFilter] = useState<'all' | 'web' | 'android'>('all');
  const [selectedScan, setSelectedScan] = useState<OctScanRecord | null>(null);

  const filtered = scans.filter((s) =>
    platformFilter === 'all' ? true : s.platform === platformFilter,
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <History className="h-4 w-4 text-cyan-400" />
            Shared OCT Segmentation Archive
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Unified clinical scan history recorded by both Web and Android clients.
          </p>
        </div>

        <div className="flex gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
          {(['all', 'web', 'android'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setPlatformFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium uppercase transition ${
                platformFilter === f
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
          No OCT scans recorded for this filter yet. Run a segmentation in OCT Studio and click
          &ldquo;Save to Shared DB&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((scan) => (
            <div
              key={scan.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/70 transition hover:border-slate-700"
            >
              <button
                type="button"
                onClick={() => setSelectedScan(scan)}
                className="group relative aspect-[16/9] w-full overflow-hidden bg-black/60 text-left"
              >
                <img
                  src={scan.overlayImageUrl || scan.originalImageUrl}
                  alt={scan.patientLabel}
                  className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-950/90 px-2.5 py-0.5 text-[10px] font-semibold text-slate-200">
                  {scan.platform === 'android' ? (
                    <Smartphone className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Monitor className="h-3 w-3 text-cyan-400" />
                  )}
                  {scan.platform.toUpperCase()}
                </span>
              </button>

              <div className="space-y-3 p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">{scan.patientLabel}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                      {scan.eyeSide}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-cyan-300">{scan.diagnosisTag}</div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    {new Date(scan.createdAt).toLocaleString()}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2 text-center">
                  <div>
                    <div className="text-[10px] text-slate-400">Dice</div>
                    <div className="font-mono text-xs font-bold text-cyan-300">
                      {(scan.metrics.dice * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">IoU</div>
                    <div className="font-mono text-xs font-bold text-emerald-300">
                      {(scan.metrics.iou * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Reaction</div>
                    <div className="font-mono text-xs font-bold text-indigo-300">
                      {scan.reactionTimeMs.toFixed(1)} ms
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedScan(scan)}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-950 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/60"
                  >
                    Inspect
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenReport(scan)}
                    className="inline-flex items-center gap-1 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Report
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteScan(scan.id)}
                    aria-label="Delete scan"
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Inspection Modal */}
      {selectedScan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white">{selectedScan.patientLabel}</h3>
                <p className="text-xs text-cyan-300">
                  {selectedScan.diagnosisTag} · {selectedScan.eyeSide} · Captured on{' '}
                  {selectedScan.platform.toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedScan(null)}
                className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-black/60 p-2">
                <div className="mb-1 text-[11px] text-slate-400">Raw OCT Scan</div>
                <img
                  src={selectedScan.originalImageUrl}
                  alt="Raw OCT"
                  className="aspect-[16/10] w-full object-contain"
                />
              </div>
              <div className="rounded-xl border border-slate-800 bg-black/60 p-2">
                <div className="mb-1 text-[11px] text-slate-400">U-Net Anatomical Overlay</div>
                <img
                  src={selectedScan.overlayImageUrl}
                  alt="Overlay OCT"
                  className="aspect-[16/10] w-full object-contain"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {selectedScan.layerMeasurements.map((m) => (
                <div
                  key={m.layerId}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-2 text-slate-200">
                    <span
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{ backgroundColor: m.colorHex }}
                    />
                    {m.layerId}
                  </span>
                  <span className="font-mono font-bold text-white">{m.meanThicknessUm} µm</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
