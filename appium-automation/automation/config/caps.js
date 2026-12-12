const path = require('path');

function getAppiumConfig() {
  const apkPath =
    process.env.APK_PATH ||
    path.resolve(
      __dirname,
      '..',
      '..',
      '..',
      'android',
      'app',
      'build',
      'outputs',
      'apk',
      'debug',
      'app-debug.apk',
    );

  const resultsDir = path.resolve(__dirname, '..', '..', 'Test Results');

  return {
    hostname: process.env.APPIUM_HOST || '127.0.0.1',
    port: Number(process.env.APPIUM_PORT || 4723),
    path: '/',
    retries: Number(process.env.APPIUM_RETRIES || 1),
    workers: Number(process.env.APPIUM_WORKERS || 1),
    appPackage: 'com.example.retina_system',
    appActivity: '.MainActivity',
    capabilities: {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.ANDROID_DEVICE_NAME || 'Android Emulator',
      'appium:platformVersion': process.env.ANDROID_PLATFORM_VERSION || '14',
      'appium:app': apkPath,
      'appium:appPackage': 'com.example.retina_system',
      'appium:appActivity': '.MainActivity',
      'appium:autoGrantPermissions': true,
      'appium:newCommandTimeout': 180,
      'appium:chromedriverAutodownload': true,
    },
    resultsDir,
    excelDir: path.join(resultsDir, 'Excel'),
    htmlDir: path.join(resultsDir, 'HTML'),
    screenshotsDir: path.join(resultsDir, 'Screenshots'),
    logsDir: path.join(resultsDir, 'Logs'),
    jsonDir: path.join(resultsDir, 'JSON'),
    summaryDir: path.join(resultsDir, 'Summary'),
  };
}

module.exports = { getAppiumConfig };
