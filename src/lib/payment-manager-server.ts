/**
 * ============================================================
 * SERVER-SIDE PAYMENT GATEWAY RESOLVER
 * ============================================================
 * Used by all API routes (Cashfree, Razorpay) to check which
 * gateway is currently active before processing any payment.
 * Reads directly from Firestore Admin SDK — no client SDK.
 * ============================================================
 */

import { getAdminDb } from '@/firebase/admin';
import type { PaymentGatewaySettings, GatewayType } from '@/lib/types';
import { resolveActiveGateway, DEFAULT_GATEWAY_SETTINGS } from '@/lib/payment-manager';

export { resolveActiveGateway };

/**
 * Reads payment gateway settings from Firestore and returns the active gateway.
 * Returns 'cashfree' as a safe fallback if the settings doc doesn't exist.
 */
export async function getActiveGatewayServer(): Promise<{
    activeGateway: GatewayType | null;
    settings: PaymentGatewaySettings;
}> {
    try {
        const adminDb = getAdminDb();
        const settingsDoc = await adminDb.collection('settings').doc('payment_gateways').get();

        let settings: PaymentGatewaySettings;
        if (settingsDoc.exists) {
            settings = settingsDoc.data() as PaymentGatewaySettings;
        } else {
            // No settings doc yet — default to Cashfree only
            settings = DEFAULT_GATEWAY_SETTINGS;
        }

        return {
            activeGateway: resolveActiveGateway(settings),
            settings,
        };
    } catch (error) {
        console.error('[PaymentManager Server] Error reading gateway settings:', error);
        // Fail-safe: default to Cashfree to avoid blocking all payments on a Firestore glitch
        return {
            activeGateway: 'cashfree',
            settings: DEFAULT_GATEWAY_SETTINGS,
        };
    }
}
