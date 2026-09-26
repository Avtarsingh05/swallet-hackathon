import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getAdminDb } from '@/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';

export async function POST(request: Request) {
    const formData = await request.formData();
    const data = Object.fromEntries(formData.entries());

    // --- SECURITY WARNING ---
    // These are PayU's public test credentials.
    // For production, you MUST move these to environment variables.
    const PAYU_KEY = "gtKFFx";
    const PAYU_SALT = "eCwWELxi";
    // const PAYU_KEY = process.env.PAYU_KEY;
    // const PAYU_SALT = process.env.PAYU_SALT;

    if (!PAYU_KEY || !PAYU_SALT) {
        console.error('PayU credentials not set.');
        // Redirect to a generic failure page if config is missing
        return NextResponse.redirect(new URL('/my-registrations?payment=failed&error=Gateway not configured', request.url));
    }
    
    const {
        txnid, amount, firstname, email, status,
        error_Message: errorMessage,
        hash: receivedHash
    } = data;
    
    const hashString = `${PAYU_SALT}|${status}|${data.udf10 || ''}|${data.udf9 || ''}|${data.udf8 || ''}|${data.udf7 || ''}|${data.udf6 || ''}|${data.udf5 || ''}|${data.udf4 || ''}|${data.udf3 || ''}|${data.udf2 || ''}|${data.udf1 || ''}|${email}|${firstname}|${data.productinfo}|${amount}|${txnid}|${PAYU_KEY}`;

    const calculatedHash = crypto.createHash('sha512').update(hashString).digest('hex');

    const app_url = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';
    
    if (calculatedHash !== receivedHash) {
        console.error("PayU failure hash mismatch.");
        return NextResponse.redirect(new URL(`/my-registrations?payment=failed&error=Invalid response from payment gateway.`, app_url));
    }

    try {
        const adminDb = getAdminDb();
        const pendingRegRef = adminDb.collection('pendingRegistrations').doc(txnid as string);
        const pendingRegDoc = await pendingRegRef.get();
        let uid = 'N/A', contestId = 'N/A';

        if (pendingRegDoc.exists) {
            const pendingData = pendingRegDoc.data()!;
            uid = pendingData.uid;
            contestId = pendingData.contestId;
            await pendingRegRef.delete(); // Clean up pending doc
        }

        // Log failed payment
        await adminDb.collection('payments').add({
            txnid,
            status: 'failure',
            amount: parseFloat(amount as string),
            uid,
            contestId,
            createdAt: FieldValue.serverTimestamp(),
            payload: data
        });

    } catch (error) {
        console.error("Error logging failed PayU payment:", error);
    }
    
    return NextResponse.redirect(new URL(`/my-registrations?payment=failed&error=${encodeURIComponent(errorMessage as string)}`, app_url));
}

export async function GET(request: Request) {
    return NextResponse.redirect(new URL(`/my-registrations`, request.url));
}
