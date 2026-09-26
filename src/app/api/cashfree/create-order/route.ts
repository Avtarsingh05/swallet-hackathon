import { NextResponse } from 'next/server';
import { getAdminDb, getAdminAuth } from '@/firebase/admin';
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

    // 2. Verify Cashfree is the active gateway
    const { activeGateway } = await getActiveGatewayServer();
    if (activeGateway === null) {
      return NextResponse.json({
        message: 'Payments are currently disabled. Please contact the administrator.',
        code: 'PAYMENTS_DISABLED'
      }, { status: 503 });
    }
    if (activeGateway !== 'cashfree') {
      return NextResponse.json({
        message: `Cashfree is not the active gateway. Please use ${activeGateway}.`,
        code: 'WRONG_GATEWAY',
        activeGateway
      }, { status: 400 });
    }

    // 3. Load and Aggressively Clean Gateway Credentials
    const RAW_APP_ID = process.env.CASHFREE_APP_ID || '';
    const RAW_SECRET_KEY = process.env.CASHFREE_SECRET_KEY || '';
    const RAW_ENV = process.env.CASHFREE_ENV || 'SANDBOX';

    const CASHFREE_APP_ID = RAW_APP_ID.trim().replace(/['"\s]/g, '');
    const CASHFREE_SECRET_KEY = RAW_SECRET_KEY.trim().replace(/['"\s]/g, '');
    const CASHFREE_ENV = RAW_ENV.trim().toUpperCase();
    
    console.log(`[Cashfree] Request initialized. Env: ${CASHFREE_ENV}, AppID: ${CASHFREE_APP_ID.substring(0, 4)}...`);

    if (!CASHFREE_APP_ID || !CASHFREE_SECRET_KEY) {
      return NextResponse.json({ 
        message: 'Server Configuration Error: Cashfree keys are missing in .env.' 
      }, { status: 500 });
    }

    const IS_PRODUCTION = CASHFREE_ENV === 'PRODUCTION';
    const API_URL = IS_PRODUCTION 
      ? 'https://api.cashfree.com/pg/orders' 
      : 'https://sandbox.cashfree.com/pg/orders';

    // 3. Format Payload - Cashfree V3 expects exact types
    const order_id = `TOPUP_${Date.now()}_${uid.substring(0, 5)}`;
    const cleanPhone = (phone || '9999999999').replace(/\D/g, '').slice(-10);
    
    // TRANSACTION FEE LOGIC: Add 1.9% to the user's requested amount
    const FEE_PERCENT = 0.019;
    const baseAmount = parseFloat(amount.toString());
    const totalAmount = baseAmount * (1 + FEE_PERCENT);
    
    // CRITICAL: Ensure amount is exactly 2 decimal places as a NUMBER
    const numericAmountToPay = Math.round(totalAmount * 100) / 100;
    const numericBaseAmount = Math.round(baseAmount * 100) / 100;

    const cashfreePayload = {
      order_id,
      order_amount: numericAmountToPay,
      order_currency: 'INR',
      customer_details: {
        customer_id: uid,
        customer_email: email || `${uid.substring(0, 8)}@skillera.user`,
        customer_phone: cleanPhone,
        customer_name: (name || 'User').substring(0, 50),
      },
      order_meta: {
        return_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002'}/wallet?order_id={order_id}`,
      },
    };

    // 4. Call Cashfree API
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'x-client-id': CASHFREE_APP_ID,
        'x-client-secret': CASHFREE_SECRET_KEY,
        'x-api-version': '2023-08-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cashfreePayload),
      cache: 'no-store'
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('[Cashfree] Gateway Error Response:', JSON.stringify(data, null, 2));
      
      let friendlyMessage = data.message || 'Authentication failed with payment gateway.';
      
      if (data.code === 'authentication_failed' || data.code === 'invalid_client_credentials') {
        friendlyMessage = `Authentication Failed: Verify keys match ${CASHFREE_ENV} and check for quotes in .env.`;
      } else if (data.code === 'ip_not_whitelisted') {
        friendlyMessage = 'Security Error: Server IP not whitelisted in Cashfree Dashboard.';
      }

      return NextResponse.json({ 
        message: friendlyMessage,
        code: data.code
      }, { status: response.status });
    }

    // 5. Store Pending Request
    const adminDb = getAdminDb();
    await adminDb.collection('users').doc(uid).collection('walletTopups').doc(order_id).set({
      uid,
      userName: name || 'User',
      userPhone: cleanPhone,
      amount: numericBaseAmount, // The amount to actually credit to wallet
      totalPaid: numericAmountToPay, // The amount user paid including fees
      status: 'pending',
      requestedAt: new Date(),
      cf_order_id: order_id,
      environment: CASHFREE_ENV
    });

    return NextResponse.json({
      order_id: data.order_id,
      payment_session_id: data.payment_session_id,
    });

  } catch (error: any) {
    console.error('[Cashfree] Internal Server Error:', error);
    return NextResponse.json({ message: 'Internal server error processing payment.' }, { status: 500 });
  }
}
