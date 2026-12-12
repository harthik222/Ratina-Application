const path = require('path');

function getConfig() {
  const rawBaseUrl = (process.env.BASE_URL || '').trim();
  if (!rawBaseUrl) {
    throw new Error(
      'BASE_URL environment variable is required (e.g. BASE_URL=https://harthik222.github.io/Ratina-Application/). Hardcoded URLs are forbidden.',
    );
  }

  const allowLocal = process.env.ALLOW_LOCAL_BASE_URL === 'true';
  if (!allowLocal && /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:|\/|$)/i.test(rawBaseUrl)) {
    throw new Error(
      `Refusing to run Selenium against local URL (${rawBaseUrl}). Selenium must target the live GitHub Pages deployment.`,
    );
  }

  const baseUrl = rawBaseUrl.endsWith('/') ? rawBaseUrl : `${rawBaseUrl}/`;
  const resultsDir = path.resolve(__dirname, '..', '..', 'Test Results');

  return {
    baseUrl,
    headless: process.env.HEADLESS !== 'false',
    timeoutMs: Number(process.env.SELENIUM_TIMEOUT_MS || 20000),
    retries: Number(process.env.SELENIUM_RETRIES || 1),
    workers: Number(process.env.SELENIUM_WORKERS || 2),
    resultsDir,
    excelDir: path.join(resultsDir, 'Excel'),
    htmlDir: path.join(resultsDir, 'HTML'),
    screenshotsDir: path.join(resultsDir, 'Screenshots'),
    logsDir: path.join(resultsDir, 'Logs'),
    jsonDir: path.join(resultsDir, 'JSON'),
    summaryDir: path.join(resultsDir, 'Summary'),
  };
}

module.exports = { getConfig };
