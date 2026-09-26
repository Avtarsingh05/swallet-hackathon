'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { firebaseConfig } from './config';

/**
 * HARDENED GLOBAL SINGLETON PROTOCOL
 * Definitive resolution for "INTERNAL ASSERTION FAILED: Unexpected state (ID: ca9)".
 * This implementation locks the Firebase instances to a non-deletable global property,
 * ensuring they survive Next.js Fast Refresh and hydration cycles.
 */
export function initializeFirebase() {
  if (typeof window === 'undefined') {
    const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    return { 
      firebaseApp: app, 
      auth: getAuth(app), 
      firestore: getFirestore(app),
      storage: getStorage(app)
    };
  }

  const g = globalThis as any;

  // Immediate Cache Recovery
  if (g.__ARENA_CORE_ACTIVE__) {
    return g.__ARENA_CORE_ACTIVE__;
  }

  // Initialize Core Services
  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const authInstance = getAuth(app);
  const storageInstance = getStorage(app);

  // Lock Reference to Global Scope
  Object.defineProperty(g, '__ARENA_CORE_ACTIVE__', {
    value: { 
      firebaseApp: app, 
      auth: authInstance, 
      firestore: db,
      storage: storageInstance
    },
    writable: false,
    configurable: false
  });

  return g.__ARENA_CORE_ACTIVE__;
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
