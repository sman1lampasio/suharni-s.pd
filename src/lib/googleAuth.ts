import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const GOOGLE_SHEETS_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
] as const;

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Stored strictly in memory (never in localStorage or sessionStorage)
let cachedAccessToken: string | null = null;

onAuthStateChanged(auth, (user) => {
  if (!user) {
    cachedAccessToken = null;
  }
});

function createGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  for (const scope of GOOGLE_SHEETS_SCOPES) {
    provider.addScope(scope);
  }
  provider.setCustomParameters({
    prompt: 'select_account',
  });
  return provider;
}

export function getAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearAccessToken(): void {
  cachedAccessToken = null;
}

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<{ user: User; accessToken: string }> {
  const provider = createGoogleProvider();
  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  const token = credential?.accessToken ?? null;
  if (!token) {
    throw new Error(
      'Izin akses Google Sheets tidak ditemukan pada kredensial. Silakan coba masuk kembali dan pastikan akses disetujui.',
    );
  }
  cachedAccessToken = token;
  return { user: result.user, accessToken: token };
}

export async function signOutGoogle(): Promise<void> {
  cachedAccessToken = null;
  await signOut(auth);
}

export function getAuthErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = String((err as { code?: string }).code);
    if (code === 'auth/popup-closed-by-user') {
      return 'Jendela masuk Google ditutup sebelum proses selesai.';
    }
    if (code === 'auth/popup-blocked') {
      return 'Pop-up diblokir oleh peramban. Izinkan pop-up untuk melanjutkan masuk dengan Google.';
    }
    if (code === 'auth/cancelled-popup-request') {
      return 'Permintaan masuk sebelumnya dibatalkan karena ada proses baru.';
    }
  }
  if (err instanceof Error) {
    return err.message;
  }
  return 'Gagal menghubungkan akun Google. Silakan coba lagi.';
}
