# RetinaOCT U-Net — Selenium WebDriver E2E Automation Framework

Separate Node.js Selenium WebDriver automation suite targeting the **live deployed GitHub Pages application** via `BASE_URL`.

## Folder Structure
```text
selenium-automation/
├── package.json
├── automation/
│   ├── config/env.js              # Enforces BASE_URL (never hardcoded localhost)
│   ├── drivers/chromeDriver.js    # Headless Chrome + console log extraction
│   ├── data/testCases.js          # 470 structured executable test cases (14 modules)
│   ├── pages/                     # Page Object Model (Landing, Auth, Workspace)
│   ├── utils/                     # ExcelJS, HTML, JSON, Markdown, Screenshot, Retry, Logger
│   └── tests/runSeleniumSuite.js  # Parallel Selenium suite runner
└── Test Results/                  # Generated Excel, HTML, JSON, Screenshots, Logs, Summary
```

## Local Execution Guide
```powershell
cd selenium-automation
npm install
$env:BASE_URL="https://harthik222.github.io/Ratina-Application/"
npm run test:e2e
```

## CI/CD Execution Guide
Triggered automatically by `.github/workflows/deploy-and-test.yml` after deploying `dist/` to GitHub Pages and verifying HTTP 200 + CSS/JS assets.

## Troubleshooting
- **Error: `Refusing to run Selenium against local URL`**: Ensure `BASE_URL` points to the live GitHub Pages deployment (`https://<user>.github.io/<repo>/`).
- **ChromeDriver mismatch**: GitHub Actions `ubuntu-latest` keeps Chrome & ChromeDriver aligned; locally ensure Chrome matches `selenium-webdriver` Selenium Manager.
