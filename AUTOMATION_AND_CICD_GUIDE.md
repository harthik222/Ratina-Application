# Automation, Security Audit & CI/CD Repository Configuration Guide

## 1. Repository Configuration (GitHub Pages & Actions)
- **Repository:** `https://github.com/harthik222/Ratina-Application`
- **Branch:** `main`
- **Live App URL (`BASE_URL`):** `https://harthik222.github.io/Ratina-Application/`
- **Live Appium Report URL:** `https://harthik222.github.io/Ratina-Application/reports/latest/execution-report.html`
- **GitHub Settings → Pages:** Set **Source** to **GitHub Actions** (the workflows also use `actions/configure-pages@v5` with `enablement: true`).
- **Workflow Permissions:** Settings → Actions → General → **Read and write permissions** (required for archiving historical reports onto `reports-archive` and deploying Pages).
- **Secrets / Variables:** No extra secrets required; uses built-in `GITHUB_TOKEN`. Optional repo variable `BASE_URL` overrides the default Pages URL.

## 2. Workflows Overview
| Workflow | File | Purpose |
| :--- | :--- | :--- |
| Web & Android CI | `.github/workflows/ci.yml` | Typecheck, Vitest unit tests, Web build, Android Debug APK |
| Live Pages + Selenium | `.github/workflows/deploy-and-test.yml` | Build with `--base`, deploy Pages, verify HTTP 200/CSS/JS, run 470 Selenium tests |
| Android Appium + Pages | `.github/workflows/android-e2e.yml` | Build APK, start Android Emulator, run Appium + 510 tests, publish HTML/Excel reports |
| Pages Report Publisher | `.github/workflows/deploy-reports.yml` | Merges Web `dist/` + `reports/latest/` + `reports/history/build-NNN/` |
| Security & Baseline Load | `.github/workflows/security-review.yml` | Semgrep, Trivy, Gitleaks, Dependency Review, 430 security cases, 100-VU load test |

## 3. Troubleshooting
- **GitHub Pages 404 on first run:** Ensure Repository Settings → Pages → Source is set to **GitHub Actions**, then re-run `Live GitHub Pages Deploy + Selenium E2E`.
- **Emulator slow on CI:** `android-e2e.yml` uses `reactivecircus/android-emulator-runner@v2` with `-gpu swiftshader_indirect -no-window` and 25s WebView attach wait.
- **Pass/Fail Threshold:** Both Selenium and Appium suites fail if pass rate `< 95%`, and Security Review fails only when `Critical > 0`.
