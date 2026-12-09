/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseProjectConfig from '../firebase-applet-config.json';

const firebaseConfig = {
  ...firebaseProjectConfig,
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
};

let app;
let db: any = null;
let auth: any = null;
let isFirebaseConfigured = false;

// Check if credentials are real
if (
  firebaseConfig.apiKey &&
  firebaseConfig.apiKey !== 'your-firebase-web-api-key'
) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    // In our skill: export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');
    auth = getAuth(app);
    isFirebaseConfigured = true;
    console.log("Firebase successfully configured with project ID:", firebaseConfig.projectId);
  } catch (error) {
    console.error("Firebase initialization failed:", error);
    isFirebaseConfigured = false;
  }
} else {
  console.log("Firebase is running in local placeholder mode. Cloud sync features will be simulated.");
}

export { app, db, auth, isFirebaseConfigured };

// Test connection if configured
if (isFirebaseConfigured && db) {
  const testConnection = async () => {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      console.log("Firebase Connection verified successfully.");
    } catch (error) {
      if (error instanceof Error && error.message.includes('offline')) {
        console.error("Firebase connection check: Client is currently offline.");
      } else {
        console.warn("Firebase connection tested. Safe offline-first mode active.");
      }
    }
  };
  testConnection();
}

// Custom error handling types matching skill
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
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const currentAuth = auth;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentAuth?.currentUser?.uid || null,
      email: currentAuth?.currentUser?.email || null,
      emailVerified: currentAuth?.currentUser?.emailVerified || null,
      isAnonymous: currentAuth?.currentUser?.isAnonymous || null,
      tenantId: currentAuth?.currentUser?.tenantId || null,
      providerInfo: currentAuth?.currentUser?.providerData?.map((provider: any) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error Detailed Object: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
