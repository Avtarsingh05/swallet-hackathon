import { NextResponse } from 'next/server';
import { getAdminDb, getAdminAuth } from '@/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';
import crypto from 'crypto';

export async function POST(request: Request) {
    try {
        const authHeader = request.headers.get('Authorization');
        if (!authHeader?.startsWith('Bearer ')) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            internal_order_id,  // Our RZPTOPUP_xxx receipt ID
        } = await request.json();

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !internal_order_id) {
            return NextResponse.json({ message: 'Missing required payment verification fields.' }, { status: 400 });
        }

        // 1. Verify user identity
        const idToken = authHeader.split('Bearer ')[1];
        let userUid: string;
        try {
            const decodedToken = await getAdminAuth().verifyIdToken(idToken);
            userUid = decodedToken.uid;
        } catch (e) {
            return NextResponse.json({ message: 'Invalid session token' }, { status: 401 });
        }

        // 2. Verify Razorpay Signature (HMAC-SHA256)
        // This is the critical security check — ensures payment wasn't tampered with
        const RAW_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';
        const RAZORPAY_KEY_SECRET = RAW_KEY_SECRET.trim().replace(/['"]/g, '');

        if (!RAZORPAY_KEY_SECRET) {
            return NextResponse.json({ message: 'Server configuration error.' }, { status: 500 });
        }

        const generatedSignature = crypto
            .createHmac('sha256', RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex');

        if (generatedSignature !== razorpay_signature) {
            console.error('[Razorpay] Signature verification FAILED. Possible fraud attempt.');
            return NextResponse.json({ message: 'Payment signature verification failed.' }, { status: 403 });
        }

        // 3. Look up internal order record
        const adminDb = getAdminDb();
        const topupRef = adminDb.collection('users').doc(userUid).collection('walletTopups').doc(internal_order_id);
        const topupDoc = await topupRef.get();

        if (!topupDoc.exists) {
            return NextResponse.json({ message: 'Order record not found in system.' }, { status: 404 });
        }

        const topupData = topupDoc.data()!;

        // 4. Idempotency check — don't process twice
        if (topupData.status === 'success') {
            return NextResponse.json({ status: 'success', message: 'Payment already processed.' });
        }

        // 5. Credit wallet in an atomic transaction
        const baseAmountToCredit = topupData.amount;
        const totalAmountPaid = topupData.totalPaid || baseAmountToCredit;

        await adminDb.runTransaction(async (transaction) => {
            const userRef = adminDb.collection('users').doc(userUid);
            transaction.update(userRef, { walletBalance: FieldValue.increment(baseAmountToCredit) });
            transaction.update(topupRef, {
                status: 'success',
                rzp_payment_id: razorpay_payment_id,
                processedAt: FieldValue.serverTimestamp(),
            });
            transaction.set(adminDb.collection('payments').doc(), {
                orderId: internal_order_id,
                rzpOrderId: razorpay_order_id,
                rzpPaymentId: razorpay_payment_id,
                uid: userUid,
                baseAmount: baseAmountToCredit,
                totalAmountPaid: totalAmountPaid,
                status: 'PAID',
                createdAt: FieldValue.serverTimestamp(),
                gateway: 'RAZORPAY',
            });
        });

        return NextResponse.json({ status: 'success' });

    } catch (error: any) {
        console.error('[Razorpay] Error in verify-payment route:', error);
        return NextResponse.json({ message: 'Internal server error during verification.' }, { status: 500 });
    }
}
