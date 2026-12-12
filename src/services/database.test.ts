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

describe('Shared Database Per-User Isolation & Config', () => {
  beforeEach(() => {
    installMemoryLocalStorage();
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

  it('gives every new user a completely fresh workspace and isolates data between users', async () => {
    // 1. New User A starts completely fresh with 0 patients and 0 scans
    const userAFresh = await fetchSharedData('user-a');
    expect(userAFresh.status.mode).toBe('local-offline-cache');
    expect(userAFresh.patients.length).toBe(0);
    expect(userAFresh.scans.length).toBe(0);

    // 2. User A creates a patient and an OCT scan
    const { record: patientA, syncedToCloud } = await createPatient({
      ownerUid: 'user-a',
      patientCode: 'SIM-TEST-900',
      fullName: 'User A Patient',
      age: 48,
      sex: 'Male',
      clinicalCondition: 'Glaucoma',
      eyeSide: 'OD',
      notes: 'User A private patient',
      createdPlatform: 'web',
    });
    expect(syncedToCloud).toBe(false);

    const { record: scanA } = await saveOctScan({
      ownerUid: 'user-a',
      patientId: patientA.id,
      patientLabel: `${patientA.fullName} (${patientA.patientCode})`,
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
      clinicianNotes: 'User A scan',
    });

    // 3. New User B logs in: must start fresh with 0 patients & 0 scans (never see User A's data!)
    const userBFresh = await fetchSharedData('user-b');
    expect(userBFresh.patients.length).toBe(0);
    expect(userBFresh.scans.length).toBe(0);

    // 4. User B cannot delete User A's scan
    await deleteOctScan(scanA.id, 'user-b');

    // 5. Logging back in as User A restores ONLY User A's patient and scan
    const userAReloaded = await fetchSharedData('user-a');
    expect(userAReloaded.patients.length).toBe(1);
    expect(userAReloaded.scans.length).toBe(1);
    expect(userAReloaded.scans[0].id).toBe(scanA.id);

    // 6. Demo guest keeps its own isolated seeded workspace
    const demoData = await fetchSharedData('demo-guest');
    expect(demoData.patients.length).toBeGreaterThan(0);
    expect(demoData.scans.length).toBeGreaterThan(0);
  });
});
