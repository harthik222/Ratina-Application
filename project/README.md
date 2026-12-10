# RetinaOCT U-Net — Unified Web & Android Application

**Automated Retinal Layer Segmentation in OCT Images Using Enhanced Preprocessing and U-Net Architecture**  
*SIMATS Engineering · Tech Star Summit 2026*  
Student: Peyala Harthik (Reg. No: 192373057) · Guide: Dr. D.S. Praveen

---

## Architecture: Same UI + Same Firebase Database Across Web & Android

1. **Identical UI (`src/` + Capacitor Android)**:
   - The React + TypeScript + Tailwind CSS UI runs directly in browsers as a Web App / PWA **and** inside the native Android project (`android/`) via `@capacitor/android`.
   - Desktop browsers get a full sidebar layout; mobile browsers and the Android app get a safe-area-aware bottom navigation bar with the exact same screens, themes, and components.

2. **Shared Firebase Cloud Firestore Database (`firestore.rules` & `src/services/database.ts`)**:
   - Both Web and Android connect to the same **Firebase Cloud Firestore** database (`patients` and `oct_scans` collections) with `onSnapshot` real-time sync.
   - Before Firebase keys are added, the app automatically runs in **Local Cache Mode** so you can test every feature immediately.

3. **Enhanced Preprocessing + U-Net Retinal Layer Segmentation (`src/engine/`)**:
   - **Preprocessing**: Edge-preserving speckle/noise reduction, percentile intensity normalization, CLAHE contrast enhancement, and vertical Sobel boundary sharpening.
   - **Segmentation**: 6 anatomical retinal layers (`RNFL`, `GCL+IPL`, `INL`, `OPL+ONL`, `IS/OS`, `RPE`) with micrometer thickness measurements and Dice, IoU, Accuracy, Precision, Recall, and F1-Score metrics.
   - **Optional Python Hook (`backend-python/unet_server.py`)**: Plug in your trained TensorFlow/Keras `.h5` weights anytime via the **Cloud DB & Engine** tab.

---

## Quick Start

### 1. Run the Web Application
```bash
npm install
npm run dev
```

### 2. Connect the Shared Firebase Database
1. Create a project in the [Firebase Console](https://console.firebase.google.com/) and enable **Cloud Firestore**.
2. Apply [`firestore.rules`](./firestore.rules) in Firestore Rules (or start Firestore in test mode).
3. Copy `.env.example` to `.env` and fill in your Firebase Web App keys (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`, etc.) — or enter them directly in the **Cloud DB & Engine** tab inside the app.

### 3. Build & Run the Android Application
```bash
npm run build
npx cap sync android
npx cap open android
```
Then click **Run** or **Build APK** in Android Studio. Both the Web app and Android APK will immediately share the exact same UI and Firebase Cloud Firestore database.
