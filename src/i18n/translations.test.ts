import { describe, expect, it } from 'vitest';
import { RETINAL_LAYERS, SAMPLE_OCT_PRESETS } from '../engine/octLayers';
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from './translations';

describe('i18n Translations & Clinical Layer Specifications', () => {
  it('defines non-empty translations for all supported languages', () => {
    const baseKeys = Object.keys(TRANSLATIONS.en) as (keyof typeof TRANSLATIONS.en)[];
    expect(SUPPORTED_LANGUAGES.length).toBe(5);

    for (const lang of SUPPORTED_LANGUAGES) {
      const bundle = TRANSLATIONS[lang.code];
      expect(bundle).toBeDefined();
      for (const key of baseKeys) {
        expect(typeof bundle[key]).toBe('string');
        expect(bundle[key].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('defines 6 anatomical retinal layers and 4 clinical OCT presets', () => {
    expect(RETINAL_LAYERS.length).toBe(6);
    for (const layer of RETINAL_LAYERS) {
      expect(layer.normalRangeUm[1]).toBeGreaterThan(layer.normalRangeUm[0]);
      expect(layer.colorHex).toMatch(/^#[0-9a-f]{6}$/i);
    }

    expect(SAMPLE_OCT_PRESETS.length).toBe(4);
    for (const preset of SAMPLE_OCT_PRESETS) {
      expect(preset.label.length).toBeGreaterThan(0);
      expect(['OD', 'OS']).toContain(preset.eyeSide);
    }
  });
});
