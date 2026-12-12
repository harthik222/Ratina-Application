const { Builder, logging } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

async function createChromeDriver({ headless = true, timeoutMs = 20000 } = {}) {
  const options = new chrome.Options();
  if (headless) {
    options.addArguments('--headless=new');
  }
  options.addArguments(
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--window-size=1440,900',
    '--ignore-certificate-errors',
  );

  const prefs = new logging.Preferences();
  prefs.setLevel(logging.Type.BROWSER, logging.Level.ALL);
  options.setLoggingPrefs(prefs);

  const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
  await driver.manage().setTimeouts({
    implicit: 2000,
    pageLoad: timeoutMs,
    script: timeoutMs,
  });

  return driver;
}

async function getBrowserConsoleLogs(driver) {
  try {
    const entries = await driver.manage().logs().get(logging.Type.BROWSER);
    return entries.map((e) => `[${e.level.name}] ${e.message}`);
  } catch {
    return [];
  }
}

module.exports = { createChromeDriver, getBrowserConsoleLogs };
