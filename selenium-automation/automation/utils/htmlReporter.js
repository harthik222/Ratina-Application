const fs = require('fs');
const path = require('path');

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function generateHtmlReports(meta, results, htmlDir) {
  fs.mkdirSync(htmlDir, { recursive: true });

  const passed = results.filter((r) => r.status === 'PASS');
  const failed = results.filter((r) => r.status === 'FAIL');
  const skipped = results.filter((r) => r.status === 'SKIPPED');
  const passPct = results.length ? ((passed.length / results.length) * 100).toFixed(2) : '0.00';

  const modules = [...new Set(results.map((r) => r.module))];
  const moduleBars = modules
    .map((m) => {
      const mRows = results.filter((r) => r.module === m);
      const mPass = mRows.filter((r) => r.status === 'PASS').length;
      const pct = ((mPass / mRows.length) * 100).toFixed(1);
      return `<div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
          <span>${escapeHtml(m)} (${mPass}/${mRows.length})</span>
          <strong>${pct}%</strong>
        </div>
        <div style="background:#1e293b;border-radius:999px;height:10px;overflow:hidden;">
          <div style="width:${pct}%;background:${Number(pct) >= 95 ? '#10b981' : '#f59e0b'};height:100%;"></div>
        </div>
      </div>`;
    })
    .join('');

  const rowsHtml = results
    .slice(0, 500)
    .map(
      (r) => `<tr>
        <td><code>${escapeHtml(r.testId)}</code></td>
        <td>${escapeHtml(r.module)}</td>
        <td>${escapeHtml(r.testName)}</td>
        <td>${escapeHtml(r.priority)}</td>
        <td><span class="badge ${r.status === 'PASS' ? 'pass' : r.status === 'FAIL' ? 'fail' : 'skip'}">${escapeHtml(r.status)}</span></td>
        <td>${r.durationMs} ms</td>
        <td>${escapeHtml(r.failureReason || r.actualResult)}</td>
      </tr>`,
    )
    .join('');

  const failureSection =
    failed.length === 0
      ? '<p style="color:#34d399;">No failed test cases in this execution.</p>'
      : failed
          .map(
            (f) => `<div class="card" style="border-color:#ef4444;margin-bottom:12px;">
              <strong>${escapeHtml(f.testId)} — ${escapeHtml(f.testName)}</strong>
              <p style="color:#fca5a5;">${escapeHtml(f.failureReason)}</p>
              ${f.screenshotPath ? `<div>Screenshot: <code>${escapeHtml(f.screenshotPath)}</code></div>` : ''}
            </div>`,
          )
          .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>RetinaOCT Live Selenium E2E Report</title>
  <style>
    body{font-family:Inter,system-ui,sans-serif;background:#070b14;color:#f1f5f9;margin:0;padding:24px;}
    .wrap{max-width:1280px;margin:0 auto;}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:18px 0;}
    .card{background:#0f172a;border:1px solid #1e293b;border-radius:14px;padding:16px;}
    .val{font-size:26px;font-weight:700;color:#22d3ee;margin-top:6px;}
    table{width:100%;border-collapse:collapse;font-size:12px;margin-top:14px;}
    th,td{padding:8px 10px;border-bottom:1px solid #1e293b;text-align:left;}
    th{background:#090f1d;color:#94a3b8;position:sticky;top:0;}
    .badge{padding:2px 8px;border-radius:999px;font-weight:600;font-size:11px;}
    .pass{background:rgba(16,185,129,.18);color:#34d399;}
    .fail{background:rgba(239,68,68,.18);color:#f87171;}
    .skip{background:rgba(245,158,11,.18);color:#fbbf24;}
  </style>
</head>
<body>
  <div class="wrap">
    <h1>RetinaOCT U-Net — Live Selenium E2E Execution Report</h1>
    <p style="color:#94a3b8;">Target URL: <a href="${escapeHtml(meta.baseUrl)}" style="color:#22d3ee;">${escapeHtml(meta.baseUrl)}</a> · Executed: ${escapeHtml(meta.timestamp)} · Duration: ${meta.durationSec}s</p>
    <div class="grid">
      <div class="card"><div>Total Tests</div><div class="val">${results.length}</div></div>
      <div class="card"><div>Passed</div><div class="val" style="color:#34d399;">${passed.length}</div></div>
      <div class="card"><div>Failed</div><div class="val" style="color:#f87171;">${failed.length}</div></div>
      <div class="card"><div>Skipped</div><div class="val" style="color:#fbbf24;">${skipped.length}</div></div>
      <div class="card"><div>Success Rate</div><div class="val">${passPct}%</div></div>
    </div>
    <div class="card" style="margin-bottom:18px;">
      <h3>Module Pass Rates & Trend Breakdown</h3>
      ${moduleBars}
    </div>
    <div class="card" style="margin-bottom:18px;">
      <h3>Failure Diagnostics</h3>
      ${failureSection}
    </div>
    <div class="card">
      <h3>Executed Test Cases (${results.length})</h3>
      <table>
        <thead><tr><th>Test ID</th><th>Module</th><th>Test Name</th><th>Priority</th><th>Status</th><th>Time</th><th>Result</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  </div>
</body>
</html>`;

  fs.writeFileSync(path.join(htmlDir, 'execution-report.html'), html);
  fs.writeFileSync(path.join(htmlDir, 'dashboard.html'), html);
}

module.exports = { generateHtmlReports };
