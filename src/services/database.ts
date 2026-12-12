import { deleteApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  query,
  where,
  type Firestore,
} from 'firebase/firestore';
import { generateSyntheticOctDataUrl, RETINAL_LAYERS } from '../engine/octLayers';
import type {
  CloudDbConfig,
  DbStatus,
  OctScanRecord,
  PatientRecord,
  PlatformType,
} from '../types/oct';

const CONFIG_STORAGE_KEY = 'retinaoct_firebase_config_v1';
const LOCAL_PATIENTS_PREFIX = 'retinaoct_local_patients_v2';
const LOCAL_SCANS_PREFIX = 'retinaoct_local_scans_v2';
const FIREBASE_APP_NAME = 'retinaoct-shared';

const DEFAULT_CONFIG: CloudDbConfig = {
  firebaseApiKey: (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined)?.trim() ?? '',
  firebaseAuthDomain:
    (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined)?.trim() ?? '',
  firebaseProjectId:
    (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined)?.trim() ?? '',
  firebaseStorageBucket:
    (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined)?.trim() ?? '',
  firebaseMessagingSenderId:
    (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined)?.trim() ?? '',
  firebaseAppId: (import.meta.env.VITE_FIREBASE_APP_ID as string | undefined)?.trim() ?? '',
  firebaseMeasurementId:
    (import.meta.env.VITE_FIREBASE_MEASUREMENT_ID as string | undefined)?.trim() ?? '',
  pythonUnetUrl:
    (import.meta.env.VITE_PYTHON_UNET_URL as string | undefined)?.trim() ||
    'http://localhost:8000',
  engineMode: 'builtin-unet',
};

let cachedDb: Firestore | null = null;
let cachedSignature = '';

function getPatientsKey(ownerUid: string): string {
  return `${LOCAL_PATIENTS_PREFIX}_${ownerUid}`;
}

function getScansKey(ownerUid: string): string {
  return `${LOCAL_SCANS_PREFIX}_${ownerUid}`;
}

export function loadCloudConfig(): CloudDbConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<CloudDbConfig>;
    return {
      firebaseApiKey:
        parsed.firebaseApiKey !== undefined
          ? parsed.firebaseApiKey.trim()
          : DEFAULT_CONFIG.firebaseApiKey,
      firebaseAuthDomain:
        parsed.firebaseAuthDomain !== undefined
          ? parsed.firebaseAuthDomain.trim()
          : DEFAULT_CONFIG.firebaseAuthDomain,
      firebaseProjectId:
        parsed.firebaseProjectId !== undefined
          ? parsed.firebaseProjectId.trim()
          : DEFAULT_CONFIG.firebaseProjectId,
      firebaseStorageBucket:
        parsed.firebaseStorageBucket !== undefined
          ? parsed.firebaseStorageBucket.trim()
          : DEFAULT_CONFIG.firebaseStorageBucket,
      firebaseMessagingSenderId:
        parsed.firebaseMessagingSenderId !== undefined
          ? parsed.firebaseMessagingSenderId.trim()
          : DEFAULT_CONFIG.firebaseMessagingSenderId,
      firebaseAppId:
        parsed.firebaseAppId !== undefined
          ? parsed.firebaseAppId.trim()
          : DEFAULT_CONFIG.firebaseAppId,
      firebaseMeasurementId:
        parsed.firebaseMeasurementId !== undefined
          ? parsed.firebaseMeasurementId.trim()
          : DEFAULT_CONFIG.firebaseMeasurementId,
      pythonUnetUrl: parsed.pythonUnetUrl?.trim() || DEFAULT_CONFIG.pythonUnetUrl,
      engineMode: parsed.engineMode ?? DEFAULT_CONFIG.engineMode,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveCloudConfig(config: CloudDbConfig): void {
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  cachedDb = null;
  cachedSignature = '';
}

function hasFirebaseCredentials(cfg: CloudDbConfig): boolean {
  return Boolean(cfg.firebaseApiKey && cfg.firebaseProjectId && cfg.firebaseAppId);
}

export function getFirebaseAppAndDb(): { app: FirebaseApp; db: Firestore } | null {
  const cfg = loadCloudConfig();
  if (!hasFirebaseCredentials(cfg)) {
    return null;
  }

  const sig = `${cfg.firebaseApiKey}::${cfg.firebaseProjectId}::${cfg.firebaseAppId}`;
  const existing = getApps().find((a) => a.name === FIREBASE_APP_NAME);
  if (cachedDb && cachedSignature === sig && existing) {
    return { app: existing, db: cachedDb };
  }

  if (existing) {
    void deleteApp(existing).catch(() => {});
  }

  const app: FirebaseApp = initializeApp(
    {
      apiKey: cfg.firebaseApiKey,
      authDomain:
        cfg.firebaseAuthDomain || `${cfg.firebaseProjectId}.firebaseapp.com`,
      projectId: cfg.firebaseProjectId,
      storageBucket:
        cfg.firebaseStorageBucket || `${cfg.firebaseProjectId}.appspot.com`,
      messagingSenderId: cfg.firebaseMessagingSenderId,
      appId: cfg.firebaseAppId,
      ...(cfg.firebaseMeasurementId ? { measurementId: cfg.firebaseMeasurementId } : {}),
    },
    FIREBASE_APP_NAME,
  );

  if (typeof window !== 'undefined' && cfg.firebaseMeasurementId) {
    void isAnalyticsSupported()
      .then((ok) => {
        if (ok) getAnalytics(app);
      })
      .catch(() => {});
  }

  cachedDb = getFirestore(app);
  cachedSignature = sig;
  return { app: existing ?? app, db: cachedDb };
}

export function getFirestoreDb(): Firestore | null {
  return getFirebaseAppAndDb()?.db ?? null;
}

export async function testFirebaseConnection(
  cfg: CloudDbConfig,
): Promise<{ ok: boolean; message: string }> {
  if (!hasFirebaseCredentials(cfg)) {
    return {
      ok: false,
      message: 'Enter at least Firebase API Key, Project ID, and App ID.',
    };
  }

  const tempAppName = `retinaoct-test-${Date.now()}`;
  let tempApp: FirebaseApp | null = null;
  try {
    tempApp = initializeApp(
      {
        apiKey: cfg.firebaseApiKey.trim(),
        authDomain:
          cfg.firebaseAuthDomain.trim() || `${cfg.firebaseProjectId.trim()}.firebaseapp.com`,
        projectId: cfg.firebaseProjectId.trim(),
        storageBucket:
          cfg.firebaseStorageBucket.trim() || `${cfg.firebaseProjectId.trim()}.appspot.com`,
        messagingSenderId: cfg.firebaseMessagingSenderId.trim(),
        appId: cfg.firebaseAppId.trim(),
      },
      tempAppName,
    );
    const db = getFirestore(tempApp);
    await getDocs(query(collection(db, 'oct_scans'), limit(1)));
    return {
      ok: true,
      message: 'Connected to shared Firebase Cloud Firestore database successfully!',
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? `Firestore error: ${err.message}. Check your Firebase config & firestore.rules.`
          : 'Unable to reach Firebase Firestore.',
    };
  } finally {
    if (tempApp) {
      await deleteApp(tempApp).catch(() => {});
    }
  }
}

async function compactImageDataUrl(dataUrl: string): Promise<string> {
  if (!dataUrl || dataUrl.length < 180_000 || typeof document === 'undefined') {
    return dataUrl;
  }
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = dataUrl;
    });
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 224;
    const ctx = canvas.getContext('2d');
    if (!ctx) return dataUrl;
    ctx.drawImage(img, 0, 0, 384, 224);
    return canvas.toDataURL('image/jpeg', 0.85);
  } catch {
    return dataUrl;
  }
}

function seedDemoData(): { patients: PatientRecord[]; scans: OctScanRecord[] } {
  const now = Date.now();
  const demoOwner = 'demo-guest';

  const patients: PatientRecord[] = [
    {
      id: 'pat-101',
      ownerUid: demoOwner,
      patientCode: 'SIM-OCT-101',
      fullName: 'Ananya Krishnan',
      age: 54,
      sex: 'Female',
      clinicalCondition: 'Diabetic Retinopathy',
      eyeSide: 'OS',
      notes: 'Baseline macular scan; monitor intraretinal cystoid spaces.',
      createdPlatform: 'web',
      createdAt: new Date(now - 86400_000 * 2).toISOString(),
    },
    {
      id: 'pat-102',
      ownerUid: demoOwner,
      patientCode: 'SIM-OCT-102',
      fullName: 'Rajeshwar Nair',
      age: 67,
      sex: 'Male',
      clinicalCondition: 'AMD (Macular Degeneration)',
      eyeSide: 'OD',
      notes: 'Sub-RPE drusen evaluation via mobile clinic Android tablet.',
      createdPlatform: 'android',
      createdAt: new Date(now - 86400_000).toISOString(),
    },
    {
      id: 'pat-103',
      ownerUid: demoOwner,
      patientCode: 'SIM-OCT-103',
      fullName: 'Meera Sundaram',
      age: 42,
      sex: 'Female',
      clinicalCondition: 'Healthy Retina',
      eyeSide: 'OU',
      notes: 'Normal control scan for cross-platform U-Net calibration.',
      createdPlatform: 'web',
      createdAt: new Date(now - 3600_000 * 6).toISOString(),
    },
  ];

  const healthyImg =
    typeof document !== 'undefined' ? generateSyntheticOctDataUrl('Healthy Retina') : '';
  const drImg =
    typeof document !== 'undefined' ? generateSyntheticOctDataUrl('Diabetic Retinopathy') : '';

  const defaultLayers = RETINAL_LAYERS.map((l, idx) => ({
    layerId: l.id,
    name: l.name,
    colorHex: l.colorHex,
    meanThicknessUm: [36.2, 68.5, 39.4, 82.1, 29.8, 28.4][idx],
    minThicknessUm: [28.4, 54.0, 31.2, 68.5, 24.0, 23.1][idx],
    maxThicknessUm: [44.8, 81.2, 46.5, 96.3, 35.2, 33.8][idx],
    status: 'Normal' as const,
  }));

  const scans: OctScanRecord[] = [
    {
      id: 'scan-seed-web-1',
      ownerUid: demoOwner,
      patientId: 'pat-103',
      patientLabel: 'Meera Sundaram (SIM-OCT-103)',
      eyeSide: 'OD',
      diagnosisTag: 'Healthy Retinal Layer Architecture',
      platform: 'web',
      engineMode: 'builtin-unet',
      preprocessingConfig: {
        denoise: true,
        clahe: true,
        normalize: true,
        boundaryEnhance: true,
        speckleStrength: 0.72,
      },
      originalImageUrl: healthyImg,
      preprocessedImageUrl: healthyImg,
      segmentationMaskUrl: healthyImg,
      overlayImageUrl: healthyImg,
      layerMeasurements: defaultLayers,
      metrics: {
        dice: 0.9584,
        iou: 0.921,
        accuracy: 0.9862,
        precision: 0.9542,
        recall: 0.9498,
        f1Score: 0.952,
      },
      dataConsumptionMs: 28.0,
      reactionTimeMs: 31.21,
      imageWidth: 384,
      imageHeight: 224,
      clinicianNotes: 'Reference Web baseline benchmark matching Tech Star Summit study.',
      createdAt: new Date(now - 3600_000 * 5).toISOString(),
    },
    {
      id: 'scan-seed-android-1',
      ownerUid: demoOwner,
      patientId: 'pat-101',
      patientLabel: 'Ananya Krishnan (SIM-OCT-101)',
      eyeSide: 'OS',
      diagnosisTag: 'Suspected Diabetic Retinopathy / Intraretinal Edema',
      platform: 'android',
      engineMode: 'builtin-unet',
      preprocessingConfig: {
        denoise: true,
        clahe: true,
        normalize: true,
        boundaryEnhance: true,
        speckleStrength: 0.78,
      },
      originalImageUrl: drImg,
      preprocessedImageUrl: drImg,
      segmentationMaskUrl: drImg,
      overlayImageUrl: drImg,
      layerMeasurements: defaultLayers.map((m) =>
        m.layerId === 'INL' || m.layerId === 'OPL_ONL'
          ? {
              ...m,
              meanThicknessUm: Number((m.meanThicknessUm * 1.28).toFixed(1)),
              status: 'Thickened',
            }
          : m,
      ),
      metrics: {
        dice: 0.9492,
        iou: 0.9085,
        accuracy: 0.9818,
        precision: 0.9465,
        recall: 0.9412,
        f1Score: 0.9438,
      },
      dataConsumptionMs: 30.15,
      reactionTimeMs: 32.41,
      imageWidth: 384,
      imageHeight: 224,
      clinicianNotes: 'Captured on Android mobile unit; synced to shared Firebase database.',
      createdAt: new Date(now - 3600_000 * 2).toISOString(),
    },
  ];

  localStorage.setItem(getPatientsKey(demoOwner), JSON.stringify(patients));
  localStorage.setItem(getScansKey(demoOwner), JSON.stringify(scans));
  return { patients, scans };
}

function getLocalPatients(ownerUid: string): PatientRecord[] {
  if (!ownerUid) return [];
  try {
    const raw = localStorage.getItem(getPatientsKey(ownerUid));
    if (!raw) {
      return ownerUid === 'demo-guest' ? seedDemoData().patients : [];
    }
    return (JSON.parse(raw) as PatientRecord[]).filter((p) => p.ownerUid === ownerUid);
  } catch {
    return [];
  }
}

function getLocalScans(ownerUid: string): OctScanRecord[] {
  if (!ownerUid) return [];
  try {
    const raw = localStorage.getItem(getScansKey(ownerUid));
    if (!raw) {
      return ownerUid === 'demo-guest' ? seedDemoData().scans : [];
    }
    return (JSON.parse(raw) as OctScanRecord[]).filter((s) => s.ownerUid === ownerUid);
  } catch {
    return [];
  }
}

function sortByCreatedDesc<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

function mapPatientDoc(id: string, data: Record<string, unknown>): PatientRecord {
  return {
    id,
    ownerUid: String(data.ownerUid ?? ''),
    patientCode: String(data.patientCode ?? ''),
    fullName: String(data.fullName ?? ''),
    age: Number(data.age ?? 0),
    sex: (data.sex as PatientRecord['sex']) ?? 'Other',
    clinicalCondition: String(data.clinicalCondition ?? 'Normal'),
    eyeSide: (data.eyeSide as PatientRecord['eyeSide']) ?? 'OD',
    notes: String(data.notes ?? ''),
    createdPlatform: (data.createdPlatform as PlatformType) ?? 'web',
    createdAt: String(data.createdAt ?? new Date().toISOString()),
  };
}

function mapScanDoc(id: string, data: Record<string, unknown>): OctScanRecord {
  return {
    id,
    ownerUid: String(data.ownerUid ?? ''),
    patientId: data.patientId ? String(data.patientId) : null,
    patientLabel: String(data.patientLabel ?? ''),
    eyeSide: (data.eyeSide as 'OD' | 'OS') ?? 'OD',
    diagnosisTag: String(data.diagnosisTag ?? ''),
    platform: (data.platform as PlatformType) ?? 'web',
    engineMode: (data.engineMode as OctScanRecord['engineMode']) ?? 'builtin-unet',
    preprocessingConfig: data.preprocessingConfig as OctScanRecord['preprocessingConfig'],
    originalImageUrl: String(data.originalImageUrl ?? ''),
    preprocessedImageUrl: String(data.preprocessedImageUrl ?? ''),
    segmentationMaskUrl: String(data.segmentationMaskUrl ?? ''),
    overlayImageUrl: String(data.overlayImageUrl ?? ''),
    layerMeasurements: data.layerMeasurements as OctScanRecord['layerMeasurements'],
    metrics: data.metrics as OctScanRecord['metrics'],
    dataConsumptionMs: Number(data.dataConsumptionMs ?? 0),
    reactionTimeMs: Number(data.reactionTimeMs ?? 0),
    imageWidth: Number(data.imageWidth ?? 384),
    imageHeight: Number(data.imageHeight ?? 224),
    clinicianNotes: String(data.clinicianNotes ?? ''),
    createdAt: String(data.createdAt ?? new Date().toISOString()),
  };
}

export async function fetchSharedData(ownerUid?: string | null): Promise<{
  patients: PatientRecord[];
  scans: OctScanRecord[];
  status: DbStatus;
}> {
  if (!ownerUid) {
    return {
      patients: [],
      scans: [],
      status: {
        mode: 'local-offline-cache',
        connected: false,
        lastSyncedAt: null,
        errorMessage: null,
      },
    };
  }

  // Demo user stays isolated in its own local demo workspace
  if (ownerUid === 'demo-guest') {
    return {
      patients: sortByCreatedDesc(getLocalPatients(ownerUid)),
      scans: sortByCreatedDesc(getLocalScans(ownerUid)),
      status: {
        mode: getFirestoreDb() ? 'firebase-cloud' : 'local-offline-cache',
        connected: Boolean(getFirestoreDb()),
        lastSyncedAt: new Date().toISOString(),
        errorMessage: null,
      },
    };
  }

  const db = getFirestoreDb();
  if (!db) {
    return {
      patients: sortByCreatedDesc(getLocalPatients(ownerUid)),
      scans: sortByCreatedDesc(getLocalScans(ownerUid)),
      status: {
        mode: 'local-offline-cache',
        connected: false,
        lastSyncedAt: new Date().toISOString(),
        errorMessage: null,
      },
    };
  }

  try {
    // Query strictly by ownerUid (and sort client-side so no composite Firestore index is required)
    const [pSnap, sSnap] = await Promise.all([
      getDocs(query(collection(db, 'patients'), where('ownerUid', '==', ownerUid))),
      getDocs(query(collection(db, 'oct_scans'), where('ownerUid', '==', ownerUid), limit(60))),
    ]);

    const patients = sortByCreatedDesc(
      pSnap.docs.map((d) => mapPatientDoc(d.id, d.data() as Record<string, unknown>)),
    );
    const scans = sortByCreatedDesc(
      sSnap.docs.map((d) => mapScanDoc(d.id, d.data() as Record<string, unknown>)),
    );

    return {
      patients,
      scans,
      status: {
        mode: 'firebase-cloud',
        connected: true,
        lastSyncedAt: new Date().toISOString(),
        errorMessage: null,
      },
    };
  } catch (err) {
    return {
      patients: sortByCreatedDesc(getLocalPatients(ownerUid)),
      scans: sortByCreatedDesc(getLocalScans(ownerUid)),
      status: {
        mode: 'local-offline-cache',
        connected: false,
        lastSyncedAt: null,
        errorMessage: err instanceof Error ? err.message : 'Firebase Firestore query failed',
      },
    };
  }
}

export async function createPatient(
  input: Omit<PatientRecord, 'id' | 'createdAt'>,
): Promise<{ record: PatientRecord; syncedToCloud: boolean }> {
  const createdAt = new Date().toISOString();
  const db = input.ownerUid !== 'demo-guest' ? getFirestoreDb() : null;

  if (db) {
    try {
      const ref = await addDoc(collection(db, 'patients'), {
        ...input,
        createdAt,
      });
      return {
        record: { ...input, id: ref.id, createdAt },
        syncedToCloud: true,
      };
    } catch {
      // Fall back to user-scoped local cache
    }
  }

  const record: PatientRecord = {
    ...input,
    id: `pat-${Date.now()}`,
    createdAt,
  };
  const current = getLocalPatients(input.ownerUid);
  localStorage.setItem(getPatientsKey(input.ownerUid), JSON.stringify([record, ...current]));
  return { record, syncedToCloud: false };
}

export async function saveOctScan(
  input: Omit<OctScanRecord, 'id' | 'createdAt'>,
): Promise<{ record: OctScanRecord; syncedToCloud: boolean }> {
  const createdAt = new Date().toISOString();
  const compactOriginal = await compactImageDataUrl(input.originalImageUrl);
  const payload: Omit<OctScanRecord, 'id'> = {
    ...input,
    originalImageUrl: compactOriginal,
    createdAt,
  };

  const db = input.ownerUid !== 'demo-guest' ? getFirestoreDb() : null;
  if (db) {
    try {
      const ref = await addDoc(collection(db, 'oct_scans'), payload);
      return {
        record: { ...payload, id: ref.id },
        syncedToCloud: true,
      };
    } catch {
      // Fall back to user-scoped local cache
    }
  }

  const record: OctScanRecord = {
    ...payload,
    id: `scan-${Date.now()}`,
  };
  const current = getLocalScans(input.ownerUid);
  localStorage.setItem(
    getScansKey(input.ownerUid),
    JSON.stringify([record, ...current].slice(0, 40)),
  );
  return { record, syncedToCloud: false };
}

export async function deleteOctScan(id: string, ownerUid?: string | null): Promise<void> {
  if (!ownerUid) return;
  const db = ownerUid !== 'demo-guest' ? getFirestoreDb() : null;
  if (db) {
    try {
      const docRef = doc(db, 'oct_scans', id);
      const snap = await getDoc(docRef);
      if (snap.exists() && snap.data()?.ownerUid === ownerUid) {
        await deleteDoc(docRef);
      }
      return;
    } catch {
      // Fall through to local cleanup
    }
  }
  const filtered = getLocalScans(ownerUid).filter((s) => s.id !== id);
  localStorage.setItem(getScansKey(ownerUid), JSON.stringify(filtered));
}

export function subscribeToCloudChanges(
  ownerUid: string | null | undefined,
  onChange: () => void,
): () => void {
  if (!ownerUid || ownerUid === 'demo-guest') return () => {};
  const db = getFirestoreDb();
  if (!db) return () => {};

  const unsubScans = onSnapshot(
    query(collection(db, 'oct_scans'), where('ownerUid', '==', ownerUid), limit(60)),
    () => onChange(),
  );
  const unsubPatients = onSnapshot(
    query(collection(db, 'patients'), where('ownerUid', '==', ownerUid)),
    () => onChange(),
  );

  return () => {
    unsubScans();
    unsubPatients();
  };
}
