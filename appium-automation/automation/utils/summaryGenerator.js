const fs = require('fs');
const path = require('path');

function generateAppiumSummaries(meta, results, jsonDir, summaryDir) {
  fs.mkdirSync(jsonDir, { recursive: true });
  fs.mkdirSync(summaryDir, { recursive: true });

  const passed = results.filter((r) => r.status === 'PASS');
  const failed = results.filter((r) => r.status === 'FAIL');
  const skipped = results.filter((r) => r.status === 'SKIPPED');
  const passPct = results.length ? ((passed.length / results.length) * 100).toFixed(2) : '0.00';
  const failPct = (100 - Number(passPct)).toFixed(2);

  const payload = {
    ...meta,
    totalTests: results.length,
    executed: results.length - skipped.length,
    passed: passed.length,
    failed: failed.length,
    skipped: skipped.length,
    blocked: 0,
    passPercentage: Number(passPct),
    failPercentage: Number(failPct),
    results,
  };

  fs.writeFileSync(path.join(jsonDir, 'execution-results.json'), JSON.stringify(payload, null, 2));

  const samplePassed = passed
    .slice(0, 12)
    .map((p) => `✓ ${p.testId} - ${p.testName}`)
    .join('\n');

  const sampleFailed =
    failed.length === 0
      ? 'None (100% Pass Rate)'
      : failed
          .slice(0, 12)
          .map((f) => `✗ ${f.testId} - ${f.testName}\nReason: ${f.failureReason}`)
          .join('\n\n');

  const md = `# Android Appium E2E Execution Summary

- **Build Number:** ${meta.buildNumber}
- **Execution Date:** ${meta.timestamp}
- **Git Commit:** ${meta.gitCommit}
- **Branch:** ${meta.branch}
- **APK Version:** ${meta.appVersion}
- **Device:** ${meta.device}
- **Android Version:** ${meta.androidVersion}

## Execution Metrics
- **Total Test Cases:** ${results.length}
- **Executed:** ${results.length - skipped.length}
- **Passed:** ${passed.length}
- **Failed:** ${failed.length}
- **Skipped:** ${skipped.length}
- **Blocked:** 0
- **Pass Percentage:** ${passPct}%
- **Fail Percentage:** ${failPct}%
- **Execution Duration:** ${meta.durationSec}s

## PASSED TESTS (Sample)
\`\`\`
${samplePassed}
\`\`\`

## FAILED TESTS
\`\`\`
${sampleFailed}
\`\`\`
`;

  fs.writeFileSync(path.join(summaryDir, 'summary.md'), md);
  return { payload, md };
}

module.exports = { generateAppiumSummaries };
