import { beforeEach, describe, expect, it } from 'vitest';
import {
  createPatient,
  deleteOctScan,
  fetchSharedData,
  loadCloudConfig,
  saveCloudConfig,
  saveOctScan,
} from './database';

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: mockStorage,
    configurable: true,
    writable: true,
  });
}

describe('Shared Database Local Cache Fallback & Config', () => {
  beforeEach(() => {
    installMemoryLocalStorage();
  });

  it('persists and reloads Firebase & U-Net configuration', () => {
    saveCloudConfig({
      firebaseApiKey: 'test-key',
      firebaseAuthDomain: 'test.firebaseapp.com',
      firebaseProjectId: 'test-project',
      firebaseStorageBucket: 'test.appspot.com',
      firebaseMessagingSenderId: '12345',
      firebaseAppId: '1:12345:web:abc',
      firebaseMeasurementId: 'G-TEST',
      pythonUnetUrl: 'http://localhost:8000',
      engineMode: 'builtin-unet',
    });

    const loaded = loadCloudConfig();
    expect(loaded.firebaseProjectId).toBe('test-project');
    expect(loaded.firebaseAppId).toBe('1:12345:web:abc');
    expect(loaded.engineMode).toBe('builtin-unet');
  });

  it('creates patients and saves/deletes OCT scans in local cache when cloud keys are unset', async () => {
    saveCloudConfig({
      firebaseApiKey: '',
      firebaseAuthDomain: '',
      firebaseProjectId: '',
      firebaseStorageBucket: '',
      firebaseMessagingSenderId: '',
      firebaseAppId: '',
      firebaseMeasurementId: '',
      pythonUnetUrl: 'http://localhost:8000',
      engineMode: 'builtin-unet',
    });

    const initial = await fetchSharedData();
    expect(initial.status.mode).toBe('local-offline-cache');

    const { record: patient, syncedToCloud } = await createPatient({
      patientCode: 'SIM-TEST-900',
      fullName: 'Test Patient',
      age: 48,
      sex: 'Male',
      clinicalCondition: 'Glaucoma',
      eyeSide: 'OD',
      notes: 'Unit test patient',
      createdPlatform: 'web',
    });
    expect(syncedToCloud).toBe(false);
    expect(patient.patientCode).toBe('SIM-TEST-900');

    const { record: scan } = await saveOctScan({
      patientId: patient.id,
      patientLabel: `${patient.fullName} (${patient.patientCode})`,
      eyeSide: 'OD',
      diagnosisTag: 'Suspected Glaucomatous RNFL Thinning',
      platform: 'android',
      engineMode: 'builtin-unet',
      preprocessingConfig: {
        denoise: true,
        clahe: true,
        normalize: true,
        boundaryEnhance: true,
        speckleStrength: 0.72,
      },
      originalImageUrl: 'data:image/png;base64,iVBORw0KGgo=',
      preprocessedImageUrl: 'data:image/png;base64,iVBORw0KGgo=',
      segmentationMaskUrl: 'data:image/png;base64,iVBORw0KGgo=',
      overlayImageUrl: 'data:image/png;base64,iVBORw0KGgo=',
      layerMeasurements: [],
      metrics: {
        dice: 0.95,
        iou: 0.91,
        accuracy: 0.98,
        precision: 0.94,
        recall: 0.94,
        f1Score: 0.94,
      },
      dataConsumptionMs: 28.5,
      reactionTimeMs: 31.4,
      imageWidth: 384,
      imageHeight: 224,
      clinicianNotes: 'Unit test scan',
    });

    const afterSave = await fetchSharedData();
    expect(afterSave.patients.some((p) => p.id === patient.id)).toBe(true);
    expect(afterSave.scans.some((s) => s.id === scan.id)).toBe(true);

    await deleteOctScan(scan.id);
    const afterDelete = await fetchSharedData();
    expect(afterDelete.scans.some((s) => s.id === scan.id)).toBe(false);
  });
});
