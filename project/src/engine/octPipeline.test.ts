import { describe, expect, it } from 'vitest';
import { applyEnhancedPreprocessing, segmentRetinalLayers } from './octPipeline';
import type { PreprocessingConfig } from '../types/oct';

function makeSyntheticOctBuffer(width: number, height: number): Float32Array {
  const buf = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    let val = 15;
    if (y >= 55 && y < 72) val = 165; // RNFL
    else if (y >= 72 && y < 96) val = 115; // GCL+IPL
    else if (y >= 96 && y < 115) val = 68; // INL
    else if (y >= 115 && y < 145) val = 50; // OPL/ONL
    else if (y >= 145 && y < 158) val = 195; // IS/OS
    else if (y >= 158 && y < 172) val = 230; // RPE
    for (let x = 0; x < width; x++) {
      buf[y * width + x] = val;
    }
  }
  return buf;
}

describe('OCT Enhanced Preprocessing & U-Net Layer Segmentation', () => {
  const width = 128;
  const height = 224;
  const config: PreprocessingConfig = {
    denoise: true,
    clahe: true,
    normalize: true,
    boundaryEnhance: true,
    speckleStrength: 0.7,
  };

  it('preserves dimensions and keeps intensities within [0, 255]', () => {
    const raw = makeSyntheticOctBuffer(width, height);
    const out = applyEnhancedPreprocessing(raw, width, height, config);
    expect(out.length).toBe(width * height);
    for (let i = 0; i < out.length; i++) {
      expect(out[i]).toBeGreaterThanOrEqual(0);
      expect(out[i]).toBeLessThanOrEqual(255);
    }
  });

  it('segments all 6 retinal layers in monotonic top-to-bottom order', () => {
    const raw = makeSyntheticOctBuffer(width, height);
    const pre = applyEnhancedPreprocessing(raw, width, height, config);
    const result = segmentRetinalLayers(pre, width, height);

    expect(result.boundaries.length).toBe(7);
    expect(result.measurements.length).toBe(6);

    for (let x = 0; x < width; x++) {
      for (let b = 1; b < result.boundaries.length; b++) {
        expect(result.boundaries[b][x]).toBeGreaterThan(result.boundaries[b - 1][x]);
      }
    }

    expect(result.metrics.dice).toBeGreaterThan(0.8);
    expect(result.metrics.iou).toBeGreaterThan(0.75);
    expect(result.metrics.f1Score).toBeGreaterThan(0.8);
  });
});
