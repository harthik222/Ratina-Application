const fs = require('fs');
const path = require('path');

async function captureScreenshot(driver, screenshotsDir, name) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
  const safe = name.replace(/[^a-zA-Z0-9_-]/g, '_');
  const filePath = path.join(screenshotsDir, `${safe}.png`);
  try {
    const base64 = await driver.takeScreenshot();
    fs.writeFileSync(filePath, base64, 'base64');
    return filePath;
  } catch {
    return null;
  }
}

module.exports = { captureScreenshot };
