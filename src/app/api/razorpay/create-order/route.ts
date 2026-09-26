import { NextResponse } from 'next/server';
import { getAdminDb, getAdminAuth } from '@/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';
import { getActiveGatewayServer } from '@/lib/payment-manager-server';

export async function POST(request: Request) {
    try {
        const authHeader = request.headers.get('Authorization');
        if (!authHeader?.startsWith('Bearer ')) {
            return NextResponse.json({ message: 'Missing auth token' }, { status: 401 });
        }

        const body = await request.json();
        const { uid, amount, email, phone, name } = body;

        // 1. Verify Firebase Identity
        const idToken = authHeader.split('Bearer ')[1];
        try {
            const decodedToken = await getAdminAuth().verifyIdToken(idToken);
            if (decodedToken.uid !== uid) {
                return NextResponse.json({ message: 'Forbidden: UID mismatch' }, { status: 403 });
            }
        } catch (e) {
            console.error('Firebase Token Verification Failed:', e);
            return NextResponse.json({ message: 'Invalid auth token' }, { status: 401 });
        }

        if (!amount || amount < 10) return NextResponse.json({ message: 'Min amount ₹10' }, { status: 400 });

        // 2. Verify Razorpay is the active gateway
        const { activeGateway } = await getActiveGatewayServer();
        if (activeGateway === null) {
            return NextResponse.json({
                message: 'Payments are currently disabled. Please contact the administrator.',
                code: 'PAYMENTS_DISABLED'
            }, { status: 503 });
        }
        if (activeGateway !== 'razorpay') {
            return NextResponse.json({
                message: `Razorpay is not the active gateway. Current: ${activeGateway}`,
                code: 'WRONG_GATEWAY'
            }, { status: 400 });
        }

        // 3. Load Razorpay Credentials
        const RAW_KEY_ID = process.env.RAZORPAY_KEY_ID || '';
        const RAW_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';

        const RAZORPAY_KEY_ID = RAW_KEY_ID.trim().replace(/['"]/g, '');
        const RAZORPAY_KEY_SECRET = RAW_KEY_SECRET.trim().replace(/['"]/g, '');

        console.log(`[Razorpay] Request initialized. KeyID: ${RAZORPAY_KEY_ID.substring(0, 8)}...`);

        if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
            return NextResponse.json({
                message: 'Server Configuration Error: Razorpay keys are missing in .env.'
            }, { status: 500 });
        }

        // 4. Calculate Amount (Razorpay uses paise — multiply by 100)
        const FEE_PERCENT = 0.02; // Razorpay charges ~2%
        const baseAmount = parseFloat(amount.toString());
        const totalAmount = baseAmount * (1 + FEE_PERCENT);
        const amountInPaise = Math.round(totalAmount * 100); // Razorpay expects integer paise
        const numericBaseAmount = Math.round(baseAmount * 100) / 100;

        const order_id = `RZPTOPUP_${Date.now()}_${uid.substring(0, 5)}`;
        const cleanPhone = (phone || '9999999999').replace(/\D/g, '').slice(-10);

        // 5. Create Razorpay Order via REST API
        const razorpayPayload = {
            amount: amountInPaise,
            currency: 'INR',
            receipt: order_id,
            notes: {
                uid,
                platform: 'SkillEra',
                purpose: 'wallet_topup',
            },
        };

        const authString = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');

        const response = await fetch('https://api.razorpay.com/v1/orders', {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${authString}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(razorpayPayload),
            cache: 'no-store',
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('[Razorpay] Gateway Error Response:', JSON.stringify(data, null, 2));
            return NextResponse.json({
                message: data.error?.description || 'Failed to create Razorpay order.',
                code: data.error?.code
            }, { status: response.status });
        }

        // 6. Store Pending Request in Firestore
        const adminDb = getAdminDb();
        await adminDb.collection('users').doc(uid).collection('walletTopups').doc(order_id).set({
            uid,
            userName: name || 'User',
            userPhone: cleanPhone,
            amount: numericBaseAmount,       // Base amount to credit to wallet
            totalPaid: Math.round(totalAmount * 100) / 100, // Amount user pays with fees
            status: 'pending',
            requestedAt: FieldValue.serverTimestamp(),
            cf_order_id: order_id,           // Reuse cf_order_id field for consistency
            rzp_order_id: data.id,           // Razorpay's own order ID
            gateway: 'razorpay',
        });

        return NextResponse.json({
            order_id: data.id,           // Razorpay order ID (rzp_XXXXX)
            receipt: order_id,           // Our internal ID
            amount: data.amount,         // In paise
            currency: data.currency,
            key_id: RAZORPAY_KEY_ID,     // Safe to send — only public key
        });

    } catch (error: any) {
        console.error('[Razorpay] Internal Server Error:', error);
        return NextResponse.json({ message: 'Internal server error processing payment.' }, { status: 500 });
    }
}
