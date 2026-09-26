'use client';

/**
 * ============================================================
 * SKILLERA PAYMENT MANAGER — CLIENT-SIDE REACT HOOK
 * ============================================================
 * Real-time Firestore subscription that exposes the active
 * gateway to any client component.
 *
 * Import from this file in client components:
 *   import { usePaymentManager } from '@/lib/use-payment-manager';
 * ============================================================
 */

import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import type { PaymentGatewaySettings, GatewayType } from '@/lib/types';
import { DEFAULT_GATEWAY_SETTINGS, resolveActiveGateway } from '@/lib/payment-manager';

export interface UsePaymentManagerReturn {
    /** Active gateway or null when payments are disabled */
    activeGateway: GatewayType | null;
    /** Full settings document */
    settings: PaymentGatewaySettings;
    /** True while waiting for Firestore response */
    isLoading: boolean;
    /** True when both gateways are disabled */
    paymentsDisabled: boolean;
}

export function usePaymentManager(firestore: any): UsePaymentManagerReturn {
    const [settings, setSettings] = useState<PaymentGatewaySettings>(DEFAULT_GATEWAY_SETTINGS);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!firestore) return;

        const settingsRef = doc(firestore, 'settings', 'payment_gateways');

        const unsubscribe = onSnapshot(
            settingsRef,
            (snap) => {
                if (snap.exists()) {
                    setSettings(snap.data() as PaymentGatewaySettings);
                } else {
                    // Document doesn't exist yet → use defaults (Cashfree only)
                    setSettings(DEFAULT_GATEWAY_SETTINGS);
                }
                setIsLoading(false);
            },
            (error) => {
                console.error('[PaymentManager] Firestore subscription error:', error);
                setIsLoading(false);
            }
        );

        return () => unsubscribe();
    }, [firestore]);

    const activeGateway = isLoading ? 'cashfree' : resolveActiveGateway(settings);

    return {
        activeGateway,
        settings,
        isLoading,
        paymentsDisabled: !isLoading && activeGateway === null,
    };
}
