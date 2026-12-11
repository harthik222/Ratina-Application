import { describe, expect, it } from 'vitest';
import { applyEnhancedPreprocessing, segmentRetinalLayers } from './octPipeline';
import type { PreprocessingConfig } from '../types/oct';

function makeSyntheticOctBuffer(
  width: number,
  height: number,
  options?: { rnflThickness?: number; inlThickness?: number; addNoise?: boolean },
): Float32Array {
  const buf = new Float32Array(width * height);
  const rnflT = options?.rnflThickness ?? 17;
  const inlT = options?.inlThickness ?? 19;

  for (let y = 0; y < height; y++) {
    let val = 15;
    const rnflEnd = 55 + rnflT;
    const gclEnd = rnflEnd + 24;
    const inlEnd = gclEnd + inlT;
    const onlEnd = inlEnd + 30;
    const isosEnd = onlEnd + 13;
    const rpeEnd = isosEnd + 14;

    if (y >= 55 && y < rnflEnd) val = 165;
    else if (y >= rnflEnd && y < gclEnd) val = 115;
    else if (y >= gclEnd && y < inlEnd) val = 68;
    else if (y >= inlEnd && y < onlEnd) val = 50;
    else if (y >= onlEnd && y < isosEnd) val = 195;
    else if (y >= isosEnd && y < rpeEnd) val = 230;

    for (let x = 0; x < width; x++) {
      const noise = options?.addNoise ? ((x * 37 + y * 17) % 29) - 14 : 0;
      buf[y * width + x] = Math.max(0, Math.min(255, val + noise));
    }
  }
  return buf;
}

describe('OCT Enhanced Preprocessing & U-Net Layer Segmentation', () => {
  const width = 128;
  const height = 224;
  const fullConfig: PreprocessingConfig = {
    denoise: true,
    clahe: true,
    normalize: true,
    boundaryEnhance: true,
    speckleStrength: 0.72,
  };

  it('preserves dimensions and keeps intensities within [0, 255]', () => {
    const raw = makeSyntheticOctBuffer(width, height, { addNoise: true });
    const out = applyEnhancedPreprocessing(raw, width, height, fullConfig);
    expect(out.length).toBe(width * height);
    for (let i = 0; i < out.length; i++) {
      expect(out[i]).toBeGreaterThanOrEqual(0);
      expect(out[i]).toBeLessThanOrEqual(255);
    }
  });

  it('returns identical values when all preprocessing stages are bypassed', () => {
    const raw = makeSyntheticOctBuffer(width, height);
    const out = applyEnhancedPreprocessing(raw, width, height, {
      denoise: false,
      clahe: false,
      normalize: false,
      boundaryEnhance: false,
      speckleStrength: 0.5,
    });
    expect(Array.from(out)).toEqual(Array.from(raw));
  });

  it('reduces local speckle variance when denoising is enabled', () => {
    const noisy = makeSyntheticOctBuffer(width, height, { addNoise: true });
    const denoised = applyEnhancedPreprocessing(noisy, width, height, {
      denoise: true,
      clahe: false,
      normalize: false,
      boundaryEnhance: false,
      speckleStrength: 0.9,
    });

    const rowDiff = (buf: Float32Array) => {
      let sum = 0;
      for (let x = 1; x < width; x++) {
        sum += Math.abs(buf[60 * width + x] - buf[60 * width + (x - 1)]);
      }
      return sum;
    };

    expect(rowDiff(denoised)).toBeLessThan(rowDiff(noisy));
  });

  it('segments all 6 retinal layers in monotonic top-to-bottom order with valid metrics', () => {
    const raw = makeSyntheticOctBuffer(width, height);
    const pre = applyEnhancedPreprocessing(raw, width, height, fullConfig);
    const result = segmentRetinalLayers(pre, width, height);

    expect(result.boundaries.length).toBe(7);
    expect(result.measurements.length).toBe(6);

    for (let x = 0; x < width; x++) {
      for (let b = 1; b < result.boundaries.length; b++) {
        expect(result.boundaries[b][x]).toBeGreaterThan(result.boundaries[b - 1][x]);
      }
    }

    for (const m of result.measurements) {
      expect(m.meanThicknessUm).toBeGreaterThan(0);
      expect(m.maxThicknessUm).toBeGreaterThanOrEqual(m.minThicknessUm);
    }

    expect(result.metrics.dice).toBeGreaterThan(0.8);
    expect(result.metrics.iou).toBeGreaterThan(0.75);
    expect(result.metrics.accuracy).toBeGreaterThan(0.85);
    expect(result.metrics.precision).toBeGreaterThan(0.8);
    expect(result.metrics.recall).toBeGreaterThan(0.8);
    expect(result.metrics.f1Score).toBeGreaterThan(0.8);
  });
});
