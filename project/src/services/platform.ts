import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import type { PlatformType } from '../types/oct';

/**
 * Detects whether this exact UI bundle is executing inside the native Android
 * Capacitor shell or a Web browser.
 */
export function getCurrentPlatform(): PlatformType {
  const platform = Capacitor.getPlatform();
  return platform === 'android' ? 'android' : 'web';
}

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

/**
 * Captures or picks an OCT image using Capacitor Camera on Android
 * (or native file/camera dialog on Web).
 */
export async function pickOrCaptureOctImage(source: 'camera' | 'gallery'): Promise<string | null> {
  try {
    const photo = await Camera.getPhoto({
      quality: 92,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: source === 'camera' ? CameraSource.Camera : CameraSource.Photos,
    });
    return photo.dataUrl ?? null;
  } catch {
    return null;
  }
}
