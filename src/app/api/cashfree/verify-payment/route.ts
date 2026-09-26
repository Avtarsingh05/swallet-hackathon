import { NextResponse } from 'next/server';
import { getAdminDb, getAdminAuth } from '@/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { order_id } = await request.json();
    if (!order_id) return NextResponse.json({ message: 'Order ID is required.' }, { status: 400 });

    const RAW_APP_ID = process.env.CASHFREE_APP_ID;
    const RAW_SECRET_KEY = process.env.CASHFREE_SECRET_KEY;
    const RAW_ENV = process.env.CASHFREE_ENV || 'SANDBOX';

    const CASHFREE_APP_ID = RAW_APP_ID?.trim().replace(/['"\s]/g, '');
    const CASHFREE_SECRET_KEY = RAW_SECRET_KEY?.trim().replace(/['"\s]/g, '');
    const CASHFREE_ENV = RAW_ENV.trim().toUpperCase();
    
    if (!CASHFREE_APP_ID || !CASHFREE_SECRET_KEY) {
      return NextResponse.json({ message: 'Server configuration error.' }, { status: 500 });
    }

    const idToken = authHeader.split('Bearer ')[1];
    let userUid: string;
    try {
      const decodedToken = await getAdminAuth().verifyIdToken(idToken);
      userUid = decodedToken.uid;
    } catch (e) {
      return NextResponse.json({ message: 'Invalid session token' }, { status: 401 });
    }

    const IS_PRODUCTION = CASHFREE_ENV === 'PRODUCTION';
    const API_URL = IS_PRODUCTION 
      ? `https://api.cashfree.com/pg/orders/${order_id}` 
      : `https://sandbox.cashfree.com/pg/orders/${order_id}`;

    const response = await fetch(API_URL, {
      method: 'GET',
      headers: {
        'x-client-id': CASHFREE_APP_ID,
        'x-client-secret': CASHFREE_SECRET_KEY,
        'x-api-version': '2023-08-01',
      },
      cache: 'no-store'
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Cashfree Verification Error:', data);
      return NextResponse.json({ message: data.message || 'Verification with gateway failed.' }, { status: response.status });
    }

    const adminDb = getAdminDb();
    const orderUid = data.customer_details?.customer_id;

    if (orderUid !== userUid) {
      return NextResponse.json({ message: 'Security Alert: UID mismatch.' }, { status: 403 });
    }

    const topupRef = adminDb.collection('users').doc(userUid).collection('walletTopups').doc(order_id);
    
    if (data.order_status === 'PAID') {
      const topupDoc = await topupRef.get();
      if (!topupDoc.exists) return NextResponse.json({ message: 'Order record not found in system.' }, { status: 404 });

      const topupData = topupDoc.data();
      if (topupData?.status === 'success') {
        return NextResponse.json({ status: 'success', message: 'Payment already processed.' });
      }

      // Use the stored base amount (pre-fee) to credit the wallet
      const baseAmountToCredit = topupData?.amount || parseFloat(data.order_amount);
      const totalAmountPaid = parseFloat(data.order_amount);

      await adminDb.runTransaction(async (transaction) => {
        const userRef = adminDb.collection('users').doc(userUid);
        // We only credit the BASE amount, user paid more due to gateway fees
        transaction.update(userRef, { walletBalance: FieldValue.increment(baseAmountToCredit) });
        transaction.update(topupRef, { status: 'success', processedAt: FieldValue.serverTimestamp() });
        transaction.set(adminDb.collection('payments').doc(), {
          orderId: order_id,
          uid: userUid,
          baseAmount: baseAmountToCredit,
          totalAmountPaid: totalAmountPaid,
          status: 'PAID',
          createdAt: FieldValue.serverTimestamp(),
          gateway: 'CASHFREE',
          environment: CASHFREE_ENV
        });
      });

      return NextResponse.json({ status: 'success' });
    } else {
      if (['FAILED', 'CANCELLED'].includes(data.order_status)) {
        await topupRef.update({ status: 'failed', lastGatewayStatus: data.order_status });
      }
      return NextResponse.json({ status: data.order_status, message: `Payment status: ${data.order_status}` });
    }

  } catch (error: any) {
    console.error('Error in verify-payment route:', error);
    return NextResponse.json({ message: 'Internal server error during verification.' }, { status: 500 });
  }
}
