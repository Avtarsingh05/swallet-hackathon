'use server';

import { getAdminDb } from '@/firebase/admin';

/**
 * Tactical Identity Check
 * Bypasses client-side security rules to verify if a phone number
 * is already associated with an existing warrior in the database.
 */
export async function checkPhoneAvailability(phoneNumber: string) {
    try {
        const db = getAdminDb();
        const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
        
        const snapshot = await db.collection('users')
            .where('phone', '==', formattedPhone)
            .limit(1)
            .get();
            
        return !snapshot.empty;
    } catch (error) {
        console.error('[Identity Check Failure]:', error);
        // On error, we return false to allow the registration to proceed.
        // The final registration step will still fail if there is a true conflict
        // during account creation (e.g. email collision).
        return false; 
    }
}
