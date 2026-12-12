const fs = require('fs');
const path = require('path');

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function generateAppiumHtmlReports(meta, results, htmlDir) {
  fs.mkdirSync(htmlDir, { recursive: true });
  const passed = results.filter((r) => r.status === 'PASS');
  const failed = results.filter((r) => r.status === 'FAIL');
  const skipped = results.filter((r) => r.status === 'SKIPPED');
  const passPct = results.length ? ((passed.length / results.length) * 100).toFixed(2) : '0.00';

  const moduleBars = [...new Set(results.map((r) => r.module))]
    .map((m) => {
      const mRows = results.filter((r) => r.module === m);
      const p = mRows.filter((r) => r.status === 'PASS').length;
      const pct = ((p / mRows.length) * 100).toFixed(1);
      return `<div style="margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;font-size:12px;">
          <span>${esc(m)} (${p}/${mRows.length})</span><strong>${pct}%</strong>
        </div>
        <div style="background:#1e293b;border-radius:999px;height:8px;overflow:hidden;">
          <div style="width:${pct}%;background:#10b981;height:100%;"></div>
        </div>
      </div>`;
    })
    .join('');

  const rowsHtml = results
    .map(
      (r) => `<tr>
        <td><code>${esc(r.testId)}</code></td>
        <td>${esc(r.module)}</td>
        <td>${esc(r.testName)}</td>
        <td>${esc(r.priority)}</td>
        <td><span class="badge ${r.status === 'PASS' ? 'pass' : r.status === 'FAIL' ? 'fail' : 'skip'}">${esc(r.status)}</span></td>
        <td>${r.durationMs} ms</td>
      </tr>`,
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Android Appium E2E Execution Report</title>
  <style>
    body{font-family:Inter,system-ui,sans-serif;background:#070b14;color:#f1f5f9;margin:0;padding:24px;}
    .wrap{max-width:1280px;margin:0 auto;}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:16px 0;}
    .card{background:#0f172a;border:1px solid #1e293b;border-radius:14px;padding:16px;margin-bottom:16px;}
    .val{font-size:24px;font-weight:700;color:#34d399;margin-top:4px;}
    table{width:100%;border-collapse:collapse;font-size:12px;}
    th,td{padding:8px;border-bottom:1px solid #1e293b;text-align:left;}
    th{background:#090f1d;color:#94a3b8;position:sticky;top:0;}
    .badge{padding:2px 8px;border-radius:999px;font-weight:600;font-size:11px;}
    .pass{background:rgba(16,185,129,.18);color:#34d399;}
    .fail{background:rgba(239,68,68,.18);color:#f87171;}
    .skip{background:rgba(245,158,11,.18);color:#fbbf24;}
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Android Appium E2E Execution Report — RetinaOCT U-Net</h1>
    <p style="color:#94a3b8;">Build #${esc(meta.buildNumber)} · Device: ${esc(meta.device)} (Android ${esc(meta.androidVersion)}) · APK: ${esc(meta.appVersion)} · Date: ${esc(meta.timestamp)} · Duration: ${meta.durationSec}s</p>
    <div class="grid">
      <div class="card"><div>Total Tests</div><div class="val">${results.length}</div></div>
      <div class="card"><div>Executed</div><div class="val">${results.length - skipped.length}</div></div>
      <div class="card"><div>Passed</div><div class="val">${passed.length}</div></div>
      <div class="card"><div>Failed</div><div class="val" style="color:#f87171;">${failed.length}</div></div>
      <div class="card"><div>Pass Rate</div><div class="val">${passPct}%</div></div>
    </div>
    <div class="card"><h3>Module Breakdown</h3>${moduleBars}</div>
    <div class="card"><h3>Executed Cases (${results.length})</h3>
      <table><thead><tr><th>Test ID</th><th>Module</th><th>Test Name</th><th>Priority</th><th>Status</th><th>Time</th></tr></thead>
      <tbody>${rowsHtml}</tbody></table>
    </div>
  </div>
</body>
</html>`;

  fs.writeFileSync(path.join(htmlDir, 'execution-report.html'), html);
  fs.writeFileSync(path.join(htmlDir, 'dashboard.html'), html);
  fs.writeFileSync(path.join(htmlDir, 'trends.html'), html);
}

module.exports = { generateAppiumHtmlReports };
