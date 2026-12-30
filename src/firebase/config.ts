import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  browserSessionPersistence,
  getAuth,
  setPersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Ensure auth session persists smoothly across refreshes on Cloudflare Workers/Pages and preview hosts
setPersistence(auth, browserLocalPersistence).catch(() => {
  setPersistence(auth, browserSessionPersistence).catch(() => {
    // Fallback to Firebase default in-memory persistence if browser blocks storage
  });
});

export function isEmbeddedIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function formatAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';

  switch (code) {
    case 'auth/unauthorized-domain':
      return `Domain "${host}" is not authorized for Google Sign-In. Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains, then refresh and try again.`;
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before finishing. Click Continue with Google to try again.';
    case 'auth/cancelled-popup-request':
      return 'Previous sign-in request was cancelled. Click Continue with Google once more.';
    case 'auth/popup-blocked':
      return isEmbeddedIframe()
        ? 'Your browser blocked the Google Sign-In popup inside this preview. Allow popups for this site or open the app in a new tab.'
        : 'Your browser blocked the Google Sign-In popup. Redirecting to Google Sign-In...';
    case 'auth/operation-not-supported-in-this-environment':
      return 'Popup sign-in is not supported in this browser mode. Please open the site in Chrome/Safari or allow cookies and popups.';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is disabled in Firebase Console. Enable Google under Authentication → Sign-in method.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Google Sign-In. Check your internet connection, VPN, or ad-blocker and try again.';
    case 'auth/invalid-api-key':
    case 'auth/configuration-not-found':
      return 'Firebase configuration error. Please verify your Firebase project settings and API key restrictions.';
    case 'auth/internal-error':
      return `Google Sign-In encountered an internal error on "${host}". Check that third-party cookies/popups are allowed and "${host}" is added to Firebase Authorized domains.`;
    default:
      return code
        ? `Google Sign-In failed (${code}). Please check your connection, allow popups, and make sure "${host}" is added to Firebase Authorized domains.`
        : 'Google sign-in failed. Please check your connection and try again.';
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
