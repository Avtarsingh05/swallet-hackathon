'use client';

import { GatewaySettingsManager } from '@/components/admin/payment-gateway/GatewaySettingsManager';
import { CreditCard, Shield, Zap } from 'lucide-react';

export default function PaymentGatewaySettingsPage() {
    return (
        <div className="space-y-8 pb-16 max-w-4xl mx-auto">
            {/* Header */}
            <div className="space-y-3 relative">
                <div className="flex items-center gap-2 text-primary mb-3">
                    <div className="bg-primary/10 p-1.5 rounded-lg border border-primary/20">
                        <CreditCard className="h-4 w-4" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Payment Infrastructure</span>
                </div>

                <h1 className="text-3xl sm:text-4xl font-headline font-black tracking-tighter flex items-center gap-4 text-white">
                    Gateway Control Panel
                    <Zap className="h-7 w-7 text-primary animate-pulse" />
                </h1>
                <p className="text-muted-foreground text-sm font-medium max-w-lg">
                    Manage payment gateway activation, default routing, and monitor transaction analytics — all without code changes or redeployment.
                </p>

                {/* Feature chips */}
                <div className="flex flex-wrap gap-2 pt-1">
                    {[
                        { icon: Zap, label: 'Instant switching' },
                        { icon: Shield, label: 'Owner-only control' },
                        { icon: CreditCard, label: 'Multi-gateway ready' },
                    ].map(({ icon: Icon, label }) => (
                        <span key={label} className="inline-flex items-center gap-1.5 bg-white/5 border border-white/5 rounded-full px-3 py-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider">
                            <Icon className="h-3 w-3 text-primary" />
                            {label}
                        </span>
                    ))}
                </div>
            </div>

            {/* Main Settings Manager */}
            <GatewaySettingsManager />
        </div>
    );
}
