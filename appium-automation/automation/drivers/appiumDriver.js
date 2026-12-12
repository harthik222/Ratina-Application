const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { remote } = require('webdriverio');

async function createAppiumDriver(cfg) {
  const driver = await remote({
    hostname: cfg.hostname,
    port: cfg.port,
    path: cfg.path,
    logLevel: 'warn',
    capabilities: cfg.capabilities,
  });
  return driver;
}

async function switchToCapacitorWebView(driver, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const contexts = await driver.getContexts();
    const webCtx = contexts.find((c) => c.startsWith('WEBVIEW_'));
    if (webCtx) {
      await driver.switchContext(webCtx);
      return webCtx;
    }
    await new Promise((r) => setTimeout(r, 750));
  }
  throw new Error('Timed out waiting for Capacitor WEBVIEW context');
}

async function captureDeviceScreenshot(driver, screenshotsDir, name) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
  const safe = name.replace(/[^a-zA-Z0-9_-]/g, '_');
  const filePath = path.join(screenshotsDir, `${safe}.png`);
  try {
    await driver.saveScreenshot(filePath);
    return filePath;
  } catch {
    return null;
  }
}

function captureAdbLogcat(logsDir, fileName = 'android-logcat.log') {
  fs.mkdirSync(logsDir, { recursive: true });
  const outPath = path.join(logsDir, fileName);
  try {
    const logs = execSync('adb logcat -d -t 400', { encoding: 'utf8', timeout: 8000 });
    fs.writeFileSync(outPath, logs);
    return outPath;
  } catch (err) {
    fs.writeFileSync(outPath, `Unable to capture adb logcat: ${err.message}\n`);
    return outPath;
  }
}

module.exports = {
  createAppiumDriver,
  switchToCapacitorWebView,
  captureDeviceScreenshot,
  captureAdbLogcat,
};
