import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getFirebaseAppAndDb } from './database';
import type { UserPreferences } from '../contexts/PreferencesContext';
import type { PlatformType, UserProfile } from '../types/oct';

const LOCAL_USERS_KEY = 'retinaoct_local_users_v1';
const ACTIVE_SESSION_KEY = 'retinaoct_active_session_v1';

interface LocalUserEntry {
  profile: UserProfile;
  password: string;
}

function getLocalUsers(): LocalUserEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? (JSON.parse(raw) as LocalUserEntry[]) : [];
  } catch {
    return [];
  }
}

export function loadActiveSession(): UserProfile | null {
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

function saveActiveSession(profile: UserProfile | null): void {
  if (!profile) {
    localStorage.removeItem(ACTIVE_SESSION_KEY);
  } else {
    localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(profile));
  }
}

export function createDemoProfile(platform: PlatformType): UserProfile {
  const demo: UserProfile = {
    uid: 'demo-guest',
    email: 'demo@simats.edu',
    fullName: 'Dr. Demo Clinician',
    role: 'Clinician',
    institution: 'SIMATS Engineering',
    authMode: 'demo',
    createdPlatform: platform,
    createdAt: new Date().toISOString(),
  };
  saveActiveSession(demo);
  return demo;
}

export async function registerUserAccount(params: {
  fullName: string;
  email: string;
  password: string;
  role: UserProfile['role'];
  institution: string;
  platform: PlatformType;
  preferences: UserPreferences;
}): Promise<{ profile: UserProfile; warning?: string }> {
  const fb = getFirebaseAppAndDb();
  const cleanEmail = params.email.trim().toLowerCase();

  if (fb) {
    try {
      const auth = getAuth(fb.app);
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, params.password);
      await updateProfile(cred.user, { displayName: params.fullName.trim() });

      const profile: UserProfile = {
        uid: cred.user.uid,
        email: cleanEmail,
        fullName: params.fullName.trim(),
        role: params.role,
        institution: params.institution.trim() || 'SIMATS Engineering',
        authMode: 'firebase',
        createdPlatform: params.platform,
        language: params.preferences.language,
        theme: params.preferences.theme,
        accent: params.preferences.accent,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(fb.db, 'users', cred.user.uid), profile, { merge: true }).catch(() => {});
      saveActiveSession(profile);
      return { profile };
    } catch (err) {
      const code = (err as { code?: string }).code ?? '';
      // If email is already in use or weak password, surface real validation error
      if (
        code === 'auth/email-already-in-use' ||
        code === 'auth/weak-password' ||
        code === 'auth/invalid-email'
      ) {
        throw new Error(
          code === 'auth/email-already-in-use'
            ? 'This email is already registered. Please sign in instead.'
            : code === 'auth/weak-password'
              ? 'Password must be at least 6 characters.'
              : 'Please enter a valid email address.',
        );
      }
      // Fall through to local account fallback if Firebase Email/Password auth isn't enabled yet
    }
  }

  const users = getLocalUsers();
  if (users.some((u) => u.profile.email === cleanEmail)) {
    throw new Error('This email is already registered locally. Please sign in.');
  }

  const profile: UserProfile = {
    uid: `local-${Date.now()}`,
    email: cleanEmail,
    fullName: params.fullName.trim(),
    role: params.role,
    institution: params.institution.trim() || 'SIMATS Engineering',
    authMode: 'local',
    createdPlatform: params.platform,
    language: params.preferences.language,
    theme: params.preferences.theme,
    accent: params.preferences.accent,
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(
    LOCAL_USERS_KEY,
    JSON.stringify([{ profile, password: params.password }, ...users]),
  );
  saveActiveSession(profile);
  return {
    profile,
    warning:
      'Signed in using local account storage (enable Email/Password sign-in in Firebase Authentication for cloud login).',
  };
}

export async function loginUserAccount(params: {
  email: string;
  password: string;
  platform: PlatformType;
}): Promise<{ profile: UserProfile; warning?: string }> {
  const fb = getFirebaseAppAndDb();
  const cleanEmail = params.email.trim().toLowerCase();

  if (fb) {
    try {
      const auth = getAuth(fb.app);
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, params.password);
      const snap = await getDoc(doc(fb.db, 'users', cred.user.uid)).catch(() => null);
      const remoteData = snap?.exists() ? (snap.data() as Partial<UserProfile>) : {};

      const profile: UserProfile = {
        uid: cred.user.uid,
        email: cred.user.email ?? cleanEmail,
        fullName: remoteData.fullName ?? cred.user.displayName ?? cleanEmail.split('@')[0],
        role: remoteData.role ?? 'Clinician',
        institution: remoteData.institution ?? 'SIMATS Engineering',
        authMode: 'firebase',
        createdPlatform: remoteData.createdPlatform ?? params.platform,
        language: remoteData.language,
        theme: remoteData.theme,
        accent: remoteData.accent,
        createdAt: remoteData.createdAt ?? new Date().toISOString(),
      };
      saveActiveSession(profile);
      return { profile };
    } catch (err) {
      const code = (err as { code?: string }).code ?? '';
      if (
        code === 'auth/wrong-password' ||
        code === 'auth/invalid-credential' ||
        code === 'auth/user-not-found'
      ) {
        // Also check local fallback in case user registered locally earlier
        const localMatch = getLocalUsers().find(
          (u) => u.profile.email === cleanEmail && u.password === params.password,
        );
        if (localMatch) {
          saveActiveSession(localMatch.profile);
          return { profile: localMatch.profile };
        }
        throw new Error('Invalid email or password.');
      }
    }
  }

  const localMatch = getLocalUsers().find(
    (u) => u.profile.email === cleanEmail && u.password === params.password,
  );
  if (!localMatch) {
    throw new Error('Invalid email or password (or account not registered yet).');
  }
  saveActiveSession(localMatch.profile);
  return { profile: localMatch.profile };
}

export async function syncUserPreferencesToCloud(
  profile: UserProfile | null,
  preferences: UserPreferences,
): Promise<void> {
  if (!profile) return;
  const updated: UserProfile = {
    ...profile,
    language: preferences.language,
    theme: preferences.theme,
    accent: preferences.accent,
  };
  saveActiveSession(updated);

  if (profile.authMode !== 'firebase') return;
  const fb = getFirebaseAppAndDb();
  if (!fb) return;

  await setDoc(
    doc(fb.db, 'users', profile.uid),
    {
      language: preferences.language,
      theme: preferences.theme,
      accent: preferences.accent,
    },
    { merge: true },
  ).catch(() => {});
}

export async function signOutUser(): Promise<void> {
  saveActiveSession(null);
  const fb = getFirebaseAppAndDb();
  if (fb) {
    try {
      await signOut(getAuth(fb.app));
    } catch {
      // Ignore if not signed into Firebase Auth
    }
  }
}

export function subscribeFirebaseAuth(
  onUser: (profile: UserProfile | null) => void,
): () => void {
  const fb = getFirebaseAppAndDb();
  if (!fb) return () => {};
  try {
    const auth = getAuth(fb.app);
    return onAuthStateChanged(auth, async (user) => {
      if (!user) return;
      const snap = await getDoc(doc(fb.db, 'users', user.uid)).catch(() => null);
      const remoteData = snap?.exists() ? (snap.data() as Partial<UserProfile>) : {};
      const profile: UserProfile = {
        uid: user.uid,
        email: user.email ?? '',
        fullName: remoteData.fullName ?? user.displayName ?? 'Clinician',
        role: remoteData.role ?? 'Clinician',
        institution: remoteData.institution ?? 'SIMATS Engineering',
        authMode: 'firebase',
        createdPlatform: remoteData.createdPlatform ?? 'web',
        language: remoteData.language,
        theme: remoteData.theme,
        accent: remoteData.accent,
        createdAt: remoteData.createdAt ?? new Date().toISOString(),
      };
      saveActiveSession(profile);
      onUser(profile);
    });
  } catch {
    return () => {};
  }
}
