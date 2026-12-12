# Algorithms Specification

All image-processing, segmentation, clinical diagnostic, and telemetry algorithms implemented in **RetinaOCT U-Net** are documented below with their exact code parameters.

---

## 1. OCT Image Standardization & Grayscale Conversion
- **Source:** `src/engine/octPipeline.ts` (`loadGrayscaleBuffer`)
- **Target Resolution:** `384 × 224` pixels
- **Formula:**
  $$I(x, y) = 0.299 \cdot R(x, y) + 0.587 \cdot G(x, y) + 0.114 \cdot B(x, y)$$

---

## 2. Stage 1 — Enhanced Preprocessing Pipeline (`applyEnhancedPreprocessing`)

### 2.1 Edge-Preserving Bilateral Speckle Denoising
- **Purpose:** Suppress multiplicative OCT speckle noise while preserving sharp horizontal retinal layer boundaries.
- **Neighborhood:** `3 × 3` window around pixel $(x, y)$
- **Parameters:**
  - `strength` clamped to `[0.1, 1.0]` (default `0.72`)
  - `rangeSigma = 24 + strength * 32`
  - Spatial weight $w_s = 1.5$ at center $(0, 0)$, $1.0$ for neighbors
  - Range weight $w_r = \exp\left(-\frac{(I(x', y') - I(x, y))^2}{2 \cdot \text{rangeSigma}^2}\right)$
  - Blend factor: `filtered * (strength * 0.75) + center * (1 - strength * 0.75)`

### 2.2 Robust Percentile Min-Max Intensity Normalization
- **Purpose:** Standardize brightness and dynamic range across different OCT scanner devices.
- **Method:** Builds a 256-bin intensity histogram and computes the `1.5%` lower percentile (`minV`) and `99.0%` upper percentile (`maxV`), with `span = max(12, maxV - minV)`:
  $$I_{\text{norm}}(x, y) = \text{clamp}_{[0, 255]}\left(\frac{I(x, y) - \text{minV}}{\text{span}} \cdot 255\right)$$

### 2.3 Tile-Based Local Contrast Enhancement (CLAHE-Style)
- **Purpose:** Enhance low-contrast inner retinal layer boundaries without over-amplifying background vitreous noise.
- **Parameters:**
  - Tile Grid: `6 × 4` (`tilesX = 6`, `tilesY = 4`)
  - Clip Limit: $\text{clipLimit} = \frac{\text{tilePixels}}{256} \cdot 2.6$
  - Excess histogram counts above `clipLimit` are redistributed uniformly across all 256 bins, then mapped via tile Cumulative Distribution Function (CDF).
  - Final Blend: `0.42 * original + 0.58 * equalized`

### 2.4 Vertical Sobel-Y Boundary Enhancement
- **Purpose:** Emphasize horizontal retinal layer interfaces along the axial A-scan direction.
- **Formula:**
  $$g_y(x, y) = |I(x, y+1) - I(x, y-1)|, \quad I_{\text{out}}(x, y) = \text{clamp}_{[0, 255]}(I(x, y) + 0.35 \cdot g_y(x, y))$$

---

## 3. Stage 2 — Multi-Scale U-Net-Inspired Retinal Layer Segmentation (`segmentRetinalLayers`)

### 3.1 Anchor Boundary Detection (ILM & RPE)
- Scans each A-scan column $x \in [0, 383]$:
  - **ILM (Inner Limiting Membrane):** Maximizes `(below - above) * 1.4 + (v - above) * 0.8 - y * 0.25` in the upper region (`y < 0.58 * height`).
  - **RPE (Retinal Pigment Epithelium):** Maximizes `v * 1.35 + (v - deepBelow) * 0.65` in the lower region (`y > 0.38 * height`).

### 3.2 Horizontal Continuity Smoothing (Skip-Connection Regularization)
- Applies a 1D moving-average filter (`smoothCurve`) with `radius = 7` on ILM/RPE and `radius = 5` on intermediate boundaries to enforce smooth physiological curvature across adjacent A-scans.

### 3.3 Intermediate Boundary Refinement & Monotonic Ordering
- Refines boundaries at expected anatomical depth fractions (`0.14`, `0.36`, `0.52`, `0.81` of `RPE - ILM` span) maximizing local directional edge contrast minus a spatial distance penalty (`1.8 * |y - targetY|`).
- Enforces strict top-to-bottom monotonic ordering (`boundaries[l][x] >= boundaries[l-1][x] + 2.5`) across 7 boundaries forming 6 anatomical layers:
  1. **RNFL** (`26–46 µm`)
  2. **GCL+IPL** (`52–84 µm`)
  3. **INL** (`30–48 µm`)
  4. **OPL+ONL** (`64–102 µm`)
  5. **IS/OS** (`22–38 µm`)
  6. **RPE** (`20–36 µm`)
- Converts axial pixels to micrometers using `UM_PER_PIXEL = 3.15 µm/px`.

---

## 4. Deep Learning U-Net Architecture (Optional Python Keras Backend)
- **Source:** `backend-python/unet_server.py`
- **Architecture:** Symmetric 4-stage Encoder–Decoder U-Net (`64 -> 128 -> 256 -> 512 -> 1024 -> 512 -> 256 -> 128 -> 64`) with `3×3` convolutions, ReLU activations, `2×2` max pooling, transposed up-convolutions, and skip-connection feature concatenation.
- **Python Preprocessing:** `cv2.bilateralFilter(d=5, sigmaColor=35, sigmaSpace=35)` → `cv2.normalize(NORM_MINMAX)` → `cv2.createCLAHE(clipLimit=2.2, tileGridSize=(6, 4))` → `cv2.Sobel(..., 0, 1, ksize=3)`.

---

## 5. Clinical Pathology Heuristic & Quantitative Evaluation Metrics
- **Pathology Rules:**
  - **Glaucoma:** `RNFL` mean thickness below `26 µm` (`Thinned`)
  - **Diabetic Retinopathy / Edema:** `INL` (`> 48 µm`) or `OPL+ONL` (`> 102 µm`) marked `Thickened`
  - **AMD / Drusen:** Average RPE slope `avgRpeSlope > 0.34`
- **Evaluation Metrics Computed:**
  - **Dice Coefficient**
  - **IoU (Intersection over Union)**
  - **Accuracy**
  - **Precision**
  - **Recall**
  - **F1-Score**
- **Cross-Platform Latency Telemetry:** Measures `dataConsumptionMs` and `reactionTimeMs` via `performance.now()` on both `web` and `android` platforms.
