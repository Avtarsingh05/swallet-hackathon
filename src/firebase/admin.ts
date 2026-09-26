import { initializeApp, getApps, getApp, cert, type App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import fs from 'fs';
import path from 'path';

// Cached admin app instance
let adminAppInstance: App;

function getInitializedAdminApp(): App {
    if (adminAppInstance) {
        return adminAppInstance;
    }
    
    if (getApps().length > 0) {
        adminAppInstance = getApp();
        return adminAppInstance;
    }

    if (process.env.NODE_ENV === 'production' && process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        try {
            const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
            adminAppInstance = initializeApp({ credential: cert(serviceAccount) });
            return adminAppInstance;
        } catch (e: any) {
             console.error("Production initialization from FIREBASE_SERVICE_ACCOUNT_KEY failed:", e.message);
             throw new Error('Server configuration error: Could not initialize Firebase Admin.');
        }
    }

    try {
        const serviceAccountPath = path.join(process.cwd(), 'serviceAccountKey.json');
        const serviceAccountString = fs.readFileSync(serviceAccountPath, 'utf8');
        const serviceAccount = JSON.parse(serviceAccountString);

        if (serviceAccount.project_id === 'studio-7886908992-fc6fc' && serviceAccount.private_key.includes('BEGIN PRIVATE KEY')) {
             adminAppInstance = initializeApp({ credential: cert(serviceAccount) });
             return adminAppInstance;
        }

        throw new Error("Invalid serviceAccountKey.json");

    } catch (error: any) {
        throw new Error(`Server configuration error: Failed to initialize Firebase Admin. ${error.message}`);
    }
}

export function getAdminDb() {
    const app = getInitializedAdminApp();
    return getFirestore(app);
}

export function getAdminAuth() {
    const app = getInitializedAdminApp();
    return getAuth(app);
}
