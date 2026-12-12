# RetinaOCT U-Net — Appium Android E2E Automation Framework

Separate Node.js + WebDriverIO Appium mobile automation framework for `com.example.retina_system` (`android/app/build/outputs/apk/debug/app-debug.apk`).

## Folder Structure
```text
appium-automation/
├── package.json
├── automation/
│   ├── config/caps.js             # UiAutomator2 capabilities
│   ├── data/testCases.js          # 510 executable Android test cases (20 modules)
│   ├── drivers/appiumDriver.js    # Appium session, Capacitor WebView switcher & ADB logcat
│   ├── listeners/testListener.js
│   ├── pages/AndroidAppPages.js   # Android Page Object Model
│   ├── resources/
│   ├── runners/runAppiumSuite.js  # Parallel/retry Appium runner
│   └── utils/                     # 7-sheet ExcelJS, HTML, JSON, Summary generators
└── Test Results/                  # Excel, HTML, JSON, Screenshots, Logs, Summary
```

## Local Execution Guide
```powershell
# Terminal 1: Start Appium Server
npx appium --allow-insecure chromedriver_autodownload

# Terminal 2: Run E2E Suite against connected device or emulator
cd appium-automation
npm install
npm run test:appium
```

## CI/CD Execution Guide
Automated by `.github/workflows/android-e2e.yml` on `push`, `pull_request`, `workflow_dispatch`, and nightly `schedule`.
