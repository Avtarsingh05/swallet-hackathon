import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getAdminDb } from '@/firebase/admin';

export async function POST(request: Request) {
  try {
    const adminDb = getAdminDb();
    const { 
        uid, email, phone, firstname, 
        contestId, contestName, totalAmount, teamData 
    } = await request.json();

    // --- Basic Validation ---
    if (!uid || !contestId || !totalAmount || !teamData) {
        return NextResponse.json({ message: 'Missing required fields.' }, { status: 400 });
    }

    // --- SECURITY WARNING ---
    // These are PayU's public test credentials.
    // For production, you MUST move these to environment variables.
    const PAYU_KEY = "gtKFFx";
    const PAYU_SALT = "eCwWELxi";
    // const PAYU_KEY = process.env.PAYU_KEY;
    // const PAYU_SALT = process.env.PAYU_SALT;

    // Use the LIVE URL as it is more stable for testing UI, per PayU's official workaround.
    const PAYU_URL = 'https://secure.payu.in/_payment';

    if (!PAYU_KEY || !PAYU_SALT) {
        console.error('PayU credentials are not set.');
        return NextResponse.json({ message: 'Payment gateway is not configured.' }, { status: 500 });
    }
    
    const txnid = `SKILL-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const productinfo = contestName.substring(0, 100);
    const amount = totalAmount.toString();

    // --- Store pending registration details in Firestore ---
    const pendingRegRef = adminDb.collection('pendingRegistrations').doc(txnid);
    await pendingRegRef.set({
      uid,
      contestId,
      contestName,
      teamData,
      totalAmount,
      createdAt: new Date(),
    });

    // --- Generate PayU Hash ---
    const hashString = `${PAYU_KEY}|${txnid}|${amount}|${productinfo}|${firstname || 'Player'}|${email || 'test@example.com'}|||||||||||${PAYU_SALT}`;
    const hash = crypto.createHash('sha512').update(hashString).digest('hex');

    const app_url = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';

    const payUData = {
        action: PAYU_URL,
        key: PAYU_KEY,
        txnid: txnid,
        amount: amount,
        productinfo: productinfo,
        firstname: firstname || 'Player',
        email: email || 'test@example.com',
        phone: phone || '9999999999',
        surl: `${app_url}/api/payu/success`,
        furl: `${app_url}/api/payu/failure`,
        hash: hash,
    };
    
    return NextResponse.json(payUData);

  } catch (error) {
    console.error('Error creating PayU transaction:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return NextResponse.json({ message: `Server error: ${errorMessage}` }, { status: 500 });
  }
}
