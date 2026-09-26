import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getAdminDb } from '@/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';
import type { Contest } from '@/lib/types';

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
        return NextResponse.redirect(new URL(`/my-registrations?payment=failed&error=Gateway not configured`, request.url));
    }
    
    const {
        txnid, amount, productinfo, firstname, email,
        status, hash: receivedHash
    } = data;
    
    const hashString = `${PAYU_SALT}|${status}|||||||||||${email}|${firstname}|${productinfo}|${amount}|${txnid}|${PAYU_KEY}`;

    const calculatedHash = crypto.createHash('sha512').update(hashString).digest('hex');

    const app_url = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';
    
    if (calculatedHash !== receivedHash || status !== 'success') {
        const adminDb = getAdminDb();
        // Log failed payment attempt
        await adminDb.collection('payments').add({
            txnid,
            status: 'failure',
            amount: parseFloat(amount as string),
            uid: 'N/A',
            contestId: 'N/A',
            createdAt: FieldValue.serverTimestamp(),
            payload: data
        });
        return NextResponse.redirect(new URL(`/my-registrations?payment=failed&error=Payment verification failed`, app_url));
    }

    try {
        const adminDb = getAdminDb();
        const pendingRegRef = adminDb.collection('pendingRegistrations').doc(txnid as string);
        const pendingRegDoc = await pendingRegRef.get();

        if (!pendingRegDoc.exists) {
            throw new Error(`Pending registration not found for txnid: ${txnid}`);
        }

        const pendingData = pendingRegDoc.data()!;
        const { uid, contestId, teamData, totalAmount } = pendingData;

        // Run transaction to ensure atomicity
        await adminDb.runTransaction(async (transaction) => {
            const contestRef = adminDb.collection('contests').doc(contestId);
            const contestDoc = await transaction.get(contestRef);

            if (!contestDoc.exists) throw new Error("Contest does not exist!");

            const currentContest = contestDoc.data() as Contest;
            const teamSize = teamData.members.length;
            const newSlotsFilled = (currentContest.slotsFilled || 0) + teamSize;

            if (newSlotsFilled > currentContest.totalSlots) {
                throw new Error(`Not enough slots. Only ${currentContest.totalSlots - (currentContest.slotsFilled || 0)} left.`);
            }

            // Create team document
            const teamRef = adminDb.collection('contests').doc(contestId).collection('teams').doc();
            transaction.set(teamRef, {
                name: teamData.teamName,
                contestId: contestId,
                leaderUid: uid,
                members: teamData.members,
                paymentAmount: totalAmount,
                paymentId: txnid,
                createdAt: FieldValue.serverTimestamp(),
                status: 'Registered',
            });

            // Create user registration document
            const registrationRef = adminDb.collection('users').doc(uid).collection('registrations').doc();
            transaction.set(registrationRef, {
                uid: uid,
                contestId: contestId,
                teamId: teamRef.id,
                paymentId: txnid,
                timestamp: FieldValue.serverTimestamp(),
                status: 'Registered',
            });
            
            // Create participant document for non-hackathon contests
            if (currentContest.type !== 'Hackathon') {
                const userRef = await adminDb.collection('users').doc(uid).get();
                if (userRef.exists) {
                    const userData = userRef.data();
                    const participantRef = adminDb.collection('contests').doc(contestId).collection('participants').doc(uid);
                    transaction.set(participantRef, {
                        uid: uid,
                        name: userData?.name || 'Unknown',
                        email: userData?.email || 'Unknown',
                        paymentId: txnid,
                        status: 'Registered',
                        timestamp: FieldValue.serverTimestamp(),
                        registrationId: registrationRef.id,
                    });
                }
            }


            // Update contest slots
            transaction.update(contestRef, { slotsFilled: newSlotsFilled });

            // Delete pending registration
            transaction.delete(pendingRegRef);
        });

         // Log successful payment
        await adminDb.collection('payments').add({
            txnid,
            status: 'success',
            amount: parseFloat(amount as string),
            uid: uid,
            contestId: contestId,
            createdAt: FieldValue.serverTimestamp(),
            payload: data
        });

        return NextResponse.redirect(new URL(`/my-registrations?payment=success&contest=${productinfo}`, app_url));

    } catch (error) {
        console.error('Error during payment success transaction:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred during registration.';
        return NextResponse.redirect(new URL(`/my-registrations?payment=failed&error=${encodeURIComponent(errorMessage)}`, app_url));
    }
}

export async function GET(request: Request) {
    return NextResponse.redirect(new URL(`/my-registrations`, request.url));
}
