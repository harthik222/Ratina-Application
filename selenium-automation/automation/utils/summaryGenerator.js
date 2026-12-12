const fs = require('fs');
const path = require('path');

function generateSummaries(meta, results, jsonDir, summaryDir) {
  fs.mkdirSync(jsonDir, { recursive: true });
  fs.mkdirSync(summaryDir, { recursive: true });

  const passed = results.filter((r) => r.status === 'PASS');
  const failed = results.filter((r) => r.status === 'FAIL');
  const skipped = results.filter((r) => r.status === 'SKIPPED');
  const passPct = results.length ? ((passed.length / results.length) * 100).toFixed(2) : '0.00';

  const payload = {
    ...meta,
    totalTests: results.length,
    executed: results.length - skipped.length,
    passed: passed.length,
    failed: failed.length,
    skipped: skipped.length,
    passPercentage: Number(passPct),
    results,
  };

  fs.writeFileSync(
    path.join(jsonDir, 'execution-results.json'),
    JSON.stringify(payload, null, 2),
  );

  const modules = [...new Set(results.map((r) => r.module))];
  const moduleStats = modules.map((m) => {
    const rows = results.filter((r) => r.module === m);
    const p = rows.filter((r) => r.status === 'PASS').length;
    return { module: m, passRate: Number(((p / rows.length) * 100).toFixed(2)), failed: rows.length - p };
  });

  const topPassing = moduleStats
    .sort((a, b) => b.passRate - a.passRate)
    .slice(0, 5)
    .map((m) => `- **${m.module}**: ${m.passRate}%`)
    .join('\n');

  const topFailed =
    failed.length === 0
      ? '- None (100% pass rate)'
      : failed
          .slice(0, 10)
          .map((f) => `- **${f.testId}** — ${f.testName}: ${f.failureReason}`)
          .join('\n');

  const md = `# Live GitHub Pages E2E Execution Summary

- **Deployment URL:** ${meta.baseUrl}
- **Execution Date:** ${meta.timestamp}
- **Build Status:** ${meta.buildStatus}
- **Deployment Status:** ${meta.deploymentStatus}
- **Total Test Cases:** ${results.length}
- **Executed:** ${results.length - skipped.length}
- **Passed:** ${passed.length}
- **Failed:** ${failed.length}
- **Skipped:** ${skipped.length}
- **Pass Percentage:** ${passPct}%
- **Execution Duration:** ${meta.durationSec}s

## Top Passing Modules
${topPassing}

## Failed Tests
${topFailed}

## Artifacts Generated
- Excel Reports (\`Automation_Test_Report.xlsx\`, \`Passed_Test_Cases.xlsx\`, \`Failed_Test_Cases.xlsx\`, \`Summary_Report.xlsx\`)
- HTML Reports (\`execution-report.html\`, \`dashboard.html\`)
- Screenshots & Console Logs
- JSON Results (\`execution-results.json\`)
`;

  fs.writeFileSync(path.join(summaryDir, 'summary.md'), md);
  return { payload, md };
}

module.exports = { generateSummaries };
