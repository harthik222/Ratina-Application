import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');
const outDir = path.join(repoRoot, 'Vulnerability Test Results');

const targetUrl =
  process.env.TARGET_URL ||
  process.env.BASE_URL ||
  'https://harthik222.github.io/Ratina-Application/';
const vus = Number(process.env.VUS || 100);
const durationSec = Number(process.env.DURATION_SEC || 10);

async function runLoad() {
  const latencies = [];
  let totalRequests = 0;
  let errorCount = 0;
  const endAt = Date.now() + durationSec * 1000;

  async function worker() {
    while (Date.now() < endAt) {
      const t0 = performance.now();
      try {
        const res = await fetch(targetUrl);
        await res.arrayBuffer();
        const ms = performance.now() - t0;
        latencies.push(ms);
        totalRequests++;
        if (!res.ok) errorCount++;
      } catch {
        const ms = performance.now() - t0;
        latencies.push(ms);
        totalRequests++;
        errorCount++;
      }
    }
  }

  const startTime = Date.now();
  await Promise.all(Array.from({ length: vus }, () => worker()));
  const elapsedSec = Math.max(0.1, (Date.now() - startTime) / 1000);

  latencies.sort((a, b) => a - b);
  const sum = latencies.reduce((a, b) => a + b, 0);
  const avgMs = latencies.length ? sum / latencies.length : 0;
  const minMs = latencies[0] ?? 0;
  const maxMs = latencies[latencies.length - 1] ?? 0;
  const p95Ms = latencies[Math.floor(latencies.length * 0.95)] ?? maxMs;
  const p99Ms = latencies[Math.floor(latencies.length * 0.99)] ?? maxMs;
  const rps = totalRequests / elapsedSec;
  const errorRate = totalRequests ? (errorCount / totalRequests) * 100 : 0;

  const summary = {
    targetUrl,
    vus,
    durationSec: Number(elapsedSec.toFixed(2)),
    totalRequests,
    rps: Number(rps.toFixed(2)),
    avgMs: Number(avgMs.toFixed(2)),
    minMs: Number(minMs.toFixed(2)),
    maxMs: Number(maxMs.toFixed(2)),
    p95Ms: Number(p95Ms.toFixed(2)),
    p99Ms: Number(p99Ms.toFixed(2)),
    errorCount,
    errorRatePct: Number(errorRate.toFixed(2)),
    measuredAt: new Date().toISOString(),
  };

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'load-metrics.json'), JSON.stringify(summary, null, 2));
  console.log('BASELINE_LOAD_SUMMARY:', JSON.stringify(summary));
}

runLoad().catch((err) => {
  console.error(err);
  process.exit(1);
});
