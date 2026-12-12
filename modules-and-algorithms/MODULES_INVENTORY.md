# Modules Inventory

## 1. Core Application Modules (`package.json`)
| Module / Package | Version | Purpose | Where Used |
| :--- | :--- | :--- | :--- |
| `react` / `react-dom` | `^19.1.1` | Component UI rendering across Web & Android WebView | `src/App.tsx`, `src/components/*` |
| `firebase` | `^13.5.0` | Firebase Auth, Cloud Firestore real-time DB & Analytics | `src/services/database.ts`, `src/services/auth.ts` |
| `@capacitor/core` | `^7.4.3` | Cross-platform Web/Android runtime detection bridge | `src/services/platform.ts`, `src/App.tsx` |
| `@capacitor/android` | `^7.4.3` | Native Android Gradle & WebView project wrapper | `android/`, `capacitor.config.ts` |
| `@capacitor/app` | `^7.0.2` | Android application lifecycle integration | `android/` |
| `@capacitor/camera` | `^7.0.2` | Camera capture & gallery image picker (`Camera.getPhoto`) | `src/services/platform.ts` |
| `@capacitor/status-bar` | `^7.0.2` | Native Android status bar Dark/Light theme styling | `src/App.tsx` |
| `lucide-react` | `^0.544.0` | Medical & UI vector iconography | `src/components/*` |
| `tailwindcss` / `@tailwindcss/vite` | `^4.1.13` | Responsive CSS utility styling & Dark/Light variants | `src/index.css` |
| `vite` | `^7.1.5` | Dev server & production bundler | `vite.config.ts` |
| `typescript` | `^5.8.3` | Static type checking | `tsconfig*.json`, `src/types/oct.ts` |
| `vitest` | `^3.2.4` | Unit test runner | `src/**/*.test.ts` |

## 2. Application Functional Modules (`src/`)
| Module File | Role |
| :--- | :--- |
| `src/App.tsx` | Unified shell routing (`landing`, `login`, `register`, `workspace`) & 7-tab navigation |
| `src/components/LandingPage.tsx` | Hero overview, feature cards, language switcher & theme toggle |
| `src/components/AuthPages.tsx` | Registration & Login UI with Firebase Auth + Demo Guest mode |
| `src/components/DashboardView.tsx` | KPI cards, clinical findings distribution & recent scan feed |
| `src/components/SegmentationStudio.tsx` | OCT acquisition, preprocessing controls, 4-stage viewer & U-Net run |
| `src/components/ReportsView.tsx` | Post-analysis clinical report, 6-layer µm table, JSON export & Print/PDF |
| `src/components/PatientsView.tsx` | Shared patient registry (`patients` Firestore collection) |
| `src/components/HistoryView.tsx` | Cross-platform scan archive (`All` / `Web` / `Android` filter + modal) |
| `src/components/BenchmarksView.tsx` | Live Web vs Android latency & Dice charts + U-Net architecture view |
| `src/components/SettingsView.tsx` | Language preferences, Dark/Light/System theme, Account & Firebase config |
| `src/contexts/PreferencesContext.tsx` | Persisted language, theme & accent state provider |
| `src/i18n/translations.ts` | Multilingual dictionaries (`en`, `ta`, `hi`, `te`, `es`) |
| `src/engine/octLayers.ts` | 6 retinal layer specs & synthetic OCT phantom B-scan generator |
| `src/engine/octPipeline.ts` | Enhanced preprocessing + U-Net-inspired segmentation pipeline |
| `src/services/database.ts` | Cloud Firestore CRUD, `onSnapshot` sync & local cache fallback |
| `src/services/auth.ts` | Firebase Auth, Firestore `users/{uid}` sync & local fallback |
| `src/services/platform.ts` | Platform detection (`web` vs `android`) & Capacitor Camera wrapper |

## 3. Optional Python Deep Learning Backend (`backend-python/`)
| Module / Package | Version | Purpose |
| :--- | :--- | :--- |
| `fastapi` | `>=0.115.0` | REST API server exposing `POST /api/segment` |
| `uvicorn` | `>=0.32.0` | ASGI server runner |
| `tensorflow` | `>=2.16.0` | Loads trained `.h5` Keras U-Net weights for inference |
| `opencv-python-headless` | `>=4.10.0` | Bilateral denoising, MinMax norm, CLAHE, Sobel-Y & colormap overlay |
| `numpy` | `>=1.26.0` | Tensor & image matrix operations |
| `pydantic` | `>=2.9.0` | Request payload schema validation |

## 4. QA Automation, Load Testing & Security Modules
| Folder | Modules Used | Purpose |
| :--- | :--- | :--- |
| `selenium-automation/` | `selenium-webdriver ^4.30.0`, `exceljs ^4.4.0` | 470 live Web E2E test cases against GitHub Pages + Excel/HTML reports |
| `appium-automation/` | `webdriverio ^9.12.0`, `exceljs ^4.4.0`, `appium` (`UiAutomator2`) | 510 Android E2E test cases on Emulator + 7-sheet Excel/HTML reports |
| `security-and-load-testing/` | `exceljs ^4.4.0`, Node `fetch`, `k6`, `Artillery`, `JMeter` | 100-VU baseline load test, SAST/DAST audit (430 test cases) & Excel workbooks |
| `.github/workflows/` | Semgrep, Trivy, Gitleaks, Dependency Review, Android Emulator Runner, GitHub Pages | Automated CI/CD, security scanning & report publishing |
