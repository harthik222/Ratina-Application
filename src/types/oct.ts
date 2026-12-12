export type PlatformType = 'web' | 'android';

export type EngineMode = 'builtin-unet' | 'python-keras-unet';

export type ClinicalCondition =
  | 'Healthy Retina'
  | 'Diabetic Retinopathy'
  | 'AMD (Macular Degeneration)'
  | 'Glaucoma';

export interface PreprocessingConfig {
  denoise: boolean;
  clahe: boolean;
  normalize: boolean;
  boundaryEnhance: boolean;
  speckleStrength: number; // 0.1 to 1.0
}

export type RetinalLayerId =
  | 'RNFL'
  | 'GCL_IPL'
  | 'INL'
  | 'OPL_ONL'
  | 'IS_OS'
  | 'RPE';

export interface RetinalLayerSpec {
  id: RetinalLayerId;
  name: string;
  shortName: string;
  colorHex: string;
  rgb: [number, number, number];
  normalRangeUm: [number, number];
  clinicalNote: string;
}

export interface LayerMeasurement {
  layerId: RetinalLayerId;
  name: string;
  colorHex: string;
  meanThicknessUm: number;
  minThicknessUm: number;
  maxThicknessUm: number;
  status: 'Normal' | 'Thinned' | 'Thickened';
}

export interface SegmentationMetrics {
  dice: number;
  iou: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
}

export interface PatientRecord {
  id: string;
  ownerUid: string;
  patientCode: string;
  fullName: string;
  age: number;
  sex: 'Male' | 'Female' | 'Other';
  clinicalCondition: string;
  eyeSide: 'OD' | 'OS' | 'OU';
  notes: string;
  createdPlatform: PlatformType;
  createdAt: string;
}

export interface OctScanRecord {
  id: string;
  ownerUid: string;
  patientId: string | null;
  patientLabel: string;
  eyeSide: 'OD' | 'OS';
  diagnosisTag: string;
  platform: PlatformType;
  engineMode: EngineMode;
  preprocessingConfig: PreprocessingConfig;
  originalImageUrl: string;
  preprocessedImageUrl: string;
  segmentationMaskUrl: string;
  overlayImageUrl: string;
  layerMeasurements: LayerMeasurement[];
  metrics: SegmentationMetrics;
  dataConsumptionMs: number;
  reactionTimeMs: number;
  imageWidth: number;
  imageHeight: number;
  clinicianNotes: string;
  createdAt: string;
}

export interface PipelineOutput {
  preprocessedImageUrl: string;
  segmentationMaskUrl: string;
  overlayImageUrl: string;
  layerMeasurements: LayerMeasurement[];
  metrics: SegmentationMetrics;
  dataConsumptionMs: number;
  reactionTimeMs: number;
  width: number;
  height: number;
  diagnosisSuggestion: string;
}

export interface CloudDbConfig {
  firebaseApiKey: string;
  firebaseAuthDomain: string;
  firebaseProjectId: string;
  firebaseStorageBucket: string;
  firebaseMessagingSenderId: string;
  firebaseAppId: string;
  firebaseMeasurementId?: string;
  pythonUnetUrl: string;
  engineMode: EngineMode;
}

export type DbSyncMode = 'firebase-cloud' | 'local-offline-cache';

export interface DbStatus {
  mode: DbSyncMode;
  connected: boolean;
  lastSyncedAt: string | null;
  errorMessage: string | null;
}

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  role: 'Clinician' | 'Ophthalmologist' | 'Researcher' | 'Student';
  institution: string;
  authMode: 'firebase' | 'local' | 'demo';
  createdPlatform: PlatformType;
  language?: string;
  theme?: 'dark' | 'light' | 'system';
  accent?: 'cyan' | 'emerald' | 'indigo';
  createdAt: string;
}
