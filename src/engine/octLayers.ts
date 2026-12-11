import type { ClinicalCondition, RetinalLayerSpec } from '../types/oct';

export const RETINAL_LAYERS: RetinalLayerSpec[] = [
  {
    id: 'RNFL',
    name: 'Retinal Nerve Fiber Layer (ILM–RNFL)',
    shortName: 'RNFL',
    colorHex: '#ef4444',
    rgb: [239, 68, 68],
    normalRangeUm: [26, 46],
    clinicalNote: 'Key biomarker for Glaucoma axonal loss.',
  },
  {
    id: 'GCL_IPL',
    name: 'Ganglion Cell + Inner Plexiform',
    shortName: 'GCL+IPL',
    colorHex: '#f59e0b',
    rgb: [245, 158, 11],
    normalRangeUm: [52, 84],
    clinicalNote: 'Early thinning indicates glaucomatous or neuro-retinal stress.',
  },
  {
    id: 'INL',
    name: 'Inner Nuclear Layer',
    shortName: 'INL',
    colorHex: '#22c55e',
    rgb: [34, 197, 94],
    normalRangeUm: [30, 48],
    clinicalNote: 'Swelling/cysts often appear in Diabetic Macular Edema.',
  },
  {
    id: 'OPL_ONL',
    name: 'Outer Plexiform & Nuclear Layer',
    shortName: 'OPL+ONL',
    colorHex: '#06b6d4',
    rgb: [6, 182, 212],
    normalRangeUm: [64, 102],
    clinicalNote: 'Photoreceptor nuclei; distorted by intraretinal fluid.',
  },
  {
    id: 'IS_OS',
    name: 'Photoreceptor IS/OS Junction',
    shortName: 'IS/OS',
    colorHex: '#6366f1',
    rgb: [99, 102, 241],
    normalRangeUm: [22, 38],
    clinicalNote: 'Ellipsoid zone integrity reflects visual acuity potential.',
  },
  {
    id: 'RPE',
    name: 'Retinal Pigment Epithelium',
    shortName: 'RPE',
    colorHex: '#ec4899',
    rgb: [236, 72, 153],
    normalRangeUm: [20, 36],
    clinicalNote: 'Drusen elevation & disruption signal AMD progression.',
  },
];

export interface SampleOctPreset {
  id: string;
  label: string;
  condition: ClinicalCondition;
  eyeSide: 'OD' | 'OS';
  description: string;
}

export const SAMPLE_OCT_PRESETS: SampleOctPreset[] = [
  {
    id: 'healthy-od',
    label: 'Healthy Macula (OD)',
    condition: 'Healthy Retina',
    eyeSide: 'OD',
    description: 'Clean foveal pit contour with intact 6-layer retinal architecture.',
  },
  {
    id: 'dr-os',
    label: 'Diabetic Retinopathy (OS)',
    condition: 'Diabetic Retinopathy',
    eyeSide: 'OS',
    description: 'Intraretinal fluid thickening in INL/ONL with speckle noise.',
  },
  {
    id: 'amd-od',
    label: 'AMD — Drusen Elevation (OD)',
    condition: 'AMD (Macular Degeneration)',
    eyeSide: 'OD',
    description: 'Sub-RPE drusen undulations and photoreceptor IS/OS irregularity.',
  },
  {
    id: 'glaucoma-os',
    label: 'Glaucoma — RNFL Thinning (OS)',
    condition: 'Glaucoma',
    eyeSide: 'OS',
    description: 'Marked thinning of superior/nasal RNFL and GCL+IPL complex.',
  },
];

/**
 * Generates an authentic synthetic OCT B-scan image (384x224) with realistic
 * speckle noise, foveal depression, and pathology-specific layer geometry.
 * Works identically in browser and Android WebView.
 */
export function generateSyntheticOctDataUrl(condition: ClinicalCondition): string {
  const width = 384;
  const height = 224;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(width, height);
  const data = img.data;

  // Deterministic pseudo-random helper for consistent reproducible scans
  let seed = condition.length * 9173 + 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let x = 0; x < width; x++) {
    const nx = (x - width / 2) / (width * 0.28);
    const foveaDip = Math.exp(-nx * nx * 2.6) * 26;

    // Base boundaries (y coordinates top -> bottom)
    const drusenBump =
      condition === 'AMD (Macular Degeneration)'
        ? Math.sin(x * 0.075) * 6 + Math.exp(-Math.pow((x - 190) / 28, 2)) * -12
        : 0;
    const edemaSwell =
      condition === 'Diabetic Retinopathy'
        ? Math.exp(-Math.pow((x - 175) / 55, 2)) * 16
        : 0;
    const rnflFactor = condition === 'Glaucoma' ? 0.42 : 1.0;

    const ilm = 52 + foveaDip * 0.85 - edemaSwell * 0.5 + Math.sin(x * 0.02) * 2;
    const rnflEnd = ilm + (18 * (1 - 0.55 * Math.exp(-nx * nx * 2.2)) * rnflFactor);
    const gclEnd = rnflEnd + 24 * (1 - 0.35 * Math.exp(-nx * nx * 2.4)) * (condition === 'Glaucoma' ? 0.65 : 1);
    const inlEnd = gclEnd + 16 + edemaSwell * 0.45;
    const onlEnd = inlEnd + 30 + edemaSwell * 0.7;
    const isosEnd = onlEnd + 12 + drusenBump * 0.4;
    const rpeEnd = isosEnd + 13 + drusenBump * 0.7;

    for (let y = 0; y < height; y++) {
      let intensity = 16; // Vitreous background

      if (y < ilm) {
        intensity = 12 + rand() * 14;
      } else if (y < rnflEnd) {
        // Hyper-reflective RNFL
        const edgeBoost = Math.abs(y - ilm) < 2.2 ? 45 : 0;
        intensity = 158 + edgeBoost + (rand() - 0.5) * 38;
      } else if (y < gclEnd) {
        // Medium-reflective GCL+IPL
        intensity = 112 + (rand() - 0.5) * 32;
      } else if (y < inlEnd) {
        // Hypo-reflective INL
        intensity = 64 + (rand() - 0.5) * 28;
      } else if (y < onlEnd) {
        // Dark ONL (with bright OPL top band)
        const oplBand = y - inlEnd < 5 ? 65 : 0;
        intensity = 46 + oplBand + (rand() - 0.5) * 26;
      } else if (y < isosEnd) {
        // Bright Ellipsoid Zone / IS-OS
        intensity = 192 + (rand() - 0.5) * 34;
      } else if (y < rpeEnd) {
        // Strongest hyper-reflective RPE band
        intensity = 226 + (rand() - 0.5) * 28;
      } else {
        // Choroidal decay below RPE
        const depth = y - rpeEnd;
        const decay = Math.exp(-depth / 26);
        intensity = 18 + 95 * decay + (rand() - 0.5) * (34 * decay + 12);
      }

      // Diabetic retinopathy intraretinal dark cystoid pockets
      if (condition === 'Diabetic Retinopathy') {
        const c1 = Math.hypot((x - 165) / 14, (y - (inlEnd + 8)) / 8);
        const c2 = Math.hypot((x - 205) / 11, (y - (inlEnd + 6)) / 7);
        if (c1 < 1 || c2 < 1) {
          intensity = 22 + rand() * 14;
        }
      }

      // Multiplicative OCT speckle noise
      const speckle = 0.78 + rand() * 0.44;
      const v = Math.max(0, Math.min(255, Math.round(intensity * speckle)));
      const idx = (y * width + x) * 4;
      data[idx] = v;
      data[idx + 1] = v;
      data[idx + 2] = v;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}
