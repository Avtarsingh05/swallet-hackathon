/**
 * ============================================================
 * SKILLERA PAYMENT MANAGER — PURE LOGIC (SERVER-SAFE)
 * ============================================================
 * NO React hooks here. This file is imported by both:
 *   - Server API routes (via payment-manager-server.ts)
 *   - Client hooks (via use-payment-manager.ts)
 *
 * 4-Case Logic:
 *   Case 1: Cashfree ON  + Razorpay OFF  → Cashfree
 *   Case 2: Razorpay ON  + Cashfree OFF  → Razorpay
 *   Case 3: Both ON                      → default_gateway
 *   Case 4: Both OFF                     → null (payments blocked)
 * ============================================================
 */

import type { PaymentGatewaySettings, GatewayType } from '@/lib/types';

// ---------------------------------------------------------------------------
// Default settings — used as fallback before Firestore responds
// ---------------------------------------------------------------------------
export const DEFAULT_GATEWAY_SETTINGS: PaymentGatewaySettings = {
    cashfree_enabled: true,
    razorpay_enabled: false,
    default_gateway: 'cashfree',
};

// ---------------------------------------------------------------------------
// Core 4-case logic (pure function — no React, no side effects)
// ---------------------------------------------------------------------------
export function resolveActiveGateway(
    settings: PaymentGatewaySettings
): GatewayType | null {
    const { cashfree_enabled, razorpay_enabled, default_gateway } = settings;

    if (cashfree_enabled && !razorpay_enabled) return 'cashfree';
    if (razorpay_enabled && !cashfree_enabled) return 'razorpay';
    if (cashfree_enabled && razorpay_enabled) return default_gateway;
    return null; // Both OFF → payments blocked
}
