import { NextResponse } from 'next/server';
import { getAdminDb, getAdminAuth } from '@/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';
import type { PaymentGatewaySettings } from '@/lib/types';

// Master UIDs that can modify payment settings
const MASTER_ADMIN_UIDS = [
    'hpQ4NG08rmXhHA0ToSiZvy6z91v1',
    '28cvXGsv0Qgc1saufbFXIYsnv8y1'
];

async function verifyOwner(authHeader: string | null): Promise<string | null> {
    if (!authHeader?.startsWith('Bearer ')) return null;
    try {
        const idToken = authHeader.split('Bearer ')[1];
        const decodedToken = await getAdminAuth().verifyIdToken(idToken);
        const uid = decodedToken.uid;

        // Check master list first (fast path)
        if (MASTER_ADMIN_UIDS.includes(uid)) return uid;

        // Check Firestore admins collection for owner role
        const adminDb = getAdminDb();
        const adminDoc = await adminDb.collection('admins').doc(uid).get();
        if (adminDoc.exists && adminDoc.data()?.role === 'owner') return uid;

        return null; // Not an owner
    } catch {
        return null;
    }
}

/** GET: Read current payment gateway settings */
export async function GET(request: Request) {
    try {
        const authHeader = request.headers.get('Authorization');
        if (!authHeader?.startsWith('Bearer ')) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        // Any authenticated user (used by payment flows server-side)
        const idToken = authHeader.split('Bearer ')[1];
        try {
            await getAdminAuth().verifyIdToken(idToken);
        } catch {
            return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
        }

        const adminDb = getAdminDb();
        const settingsDoc = await adminDb.collection('settings').doc('payment_gateways').get();

        if (!settingsDoc.exists) {
            // Return defaults if not yet configured
            return NextResponse.json({
                cashfree_enabled: true,
                razorpay_enabled: false,
                default_gateway: 'cashfree',
            });
        }

        return NextResponse.json(settingsDoc.data());
    } catch (error) {
        console.error('[PaymentSettings GET] Error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}

/** POST: Update payment gateway settings (owner only) */
export async function POST(request: Request) {
    try {
        const authHeader = request.headers.get('Authorization');
        const ownerUid = await verifyOwner(authHeader);

        if (!ownerUid) {
            return NextResponse.json({
                message: 'Forbidden: Only the Super Admin (Owner) can modify payment gateway settings.'
            }, { status: 403 });
        }

        const body = await request.json();
        const { cashfree_enabled, razorpay_enabled, default_gateway } = body;

        // Validate
        if (typeof cashfree_enabled !== 'boolean' || typeof razorpay_enabled !== 'boolean') {
            return NextResponse.json({ message: 'Invalid settings payload.' }, { status: 400 });
        }
        if (!['cashfree', 'razorpay'].includes(default_gateway)) {
            return NextResponse.json({ message: 'Invalid default_gateway value.' }, { status: 400 });
        }

        const settings: PaymentGatewaySettings = {
            cashfree_enabled,
            razorpay_enabled,
            default_gateway,
        };

        const adminDb = getAdminDb();
        await adminDb.collection('settings').doc('payment_gateways').set({
            ...settings,
            updatedAt: FieldValue.serverTimestamp(),
            updatedBy: ownerUid,
        }, { merge: true });

        console.log(`[PaymentSettings] Updated by owner ${ownerUid}:`, settings);

        return NextResponse.json({ success: true, settings });
    } catch (error) {
        console.error('[PaymentSettings POST] Error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}
