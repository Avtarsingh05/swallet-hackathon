'use client';

/**
 * ============================================================
 * PAYMENT GATEWAY GUARD
 * ============================================================
 * Wrap any payment button or checkout flow with this component.
 * It reads live gateway settings and:
 *   - Renders children normally when a gateway is active
 *   - Shows a "Payments disabled" state when both gateways are OFF
 *   - Passes the activeGateway value to children via render prop
 * ============================================================
 */

import { useFirebase } from '@/firebase';
import { usePaymentManager } from '@/lib/use-payment-manager';
import type { GatewayType } from '@/lib/types';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaymentGatewayGuardProps {
    /** Render prop: receives the active gateway so children can conditionally render the right checkout */
    children: (activeGateway: GatewayType) => React.ReactNode;
    /** Optional custom disabled message */
    disabledMessage?: string;
    className?: string;
}

export function PaymentGatewayGuard({
    children,
    disabledMessage = 'Payments are currently disabled. Please contact the administrator.',
    className,
}: PaymentGatewayGuardProps) {
    const { firestore } = useFirebase();
    const { activeGateway, isLoading, paymentsDisabled } = usePaymentManager(firestore);

    if (isLoading) {
        return (
            <div className={cn('flex items-center justify-center gap-2 py-4', className)}>
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground/40" />
                <span className="text-xs text-muted-foreground/40 font-bold uppercase tracking-wider animate-pulse">
                    Loading payment options...
                </span>
            </div>
        );
    }

    if (paymentsDisabled || !activeGateway) {
        return (
            <div className={cn(
                'rounded-2xl border border-red-500/20 bg-red-500/5 p-5 flex items-start gap-3',
                className
            )}>
                <div className="bg-red-500/10 p-2 rounded-xl flex-shrink-0">
                    <AlertTriangle className="h-5 w-5 text-red-500 animate-pulse" />
                </div>
                <div>
                    <p className="text-sm font-black text-red-400 mb-0.5">Payments Unavailable</p>
                    <p className="text-xs text-muted-foreground/60 leading-relaxed">{disabledMessage}</p>
                </div>
            </div>
        );
    }

    return <>{children(activeGateway)}</>;
}
