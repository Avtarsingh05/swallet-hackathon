'use client';

import { useState, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { useAdmin } from '@/hooks/use-admin';
import { useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { GatewayToggleCard } from './GatewayToggleCard';
import { GatewayAnalytics } from './GatewayAnalytics';
import type { PaymentGatewaySettings, GatewayType } from '@/lib/types';
import { DEFAULT_GATEWAY_SETTINGS } from '@/lib/payment-manager';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Save, Loader2, ShieldCheck, ShieldAlert, CreditCard,
    AlertTriangle, CheckCircle2, Zap, Lock
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Inline SVG icons for gateways (no image deps)
function CashfreeIcon({ size = 24 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="currentColor" fillOpacity="0.1" />
            <text x="16" y="21" textAnchor="middle" fontSize="12" fontWeight="900" fill="currentColor">CF</text>
        </svg>
    );
}

function RazorpayIcon({ size = 24 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="currentColor" fillOpacity="0.1" />
            <text x="16" y="21" textAnchor="middle" fontSize="11" fontWeight="900" fill="currentColor">RZP</text>
        </svg>
    );
}

export function GatewaySettingsManager() {
    const { firestore } = useFirebase();
    const { user } = useUser();
    const { isOwner, isAdminLoading } = useAdmin();
    const { toast } = useToast();

    const [settings, setSettings] = useState<PaymentGatewaySettings>(DEFAULT_GATEWAY_SETTINGS);
    const [draftSettings, setDraftSettings] = useState<PaymentGatewaySettings>(DEFAULT_GATEWAY_SETTINGS);
    const [isSettingsLoading, setIsSettingsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);

    // Real-time subscription to settings doc
    useEffect(() => {
        if (!firestore) return;
        const settingsRef = doc(firestore, 'settings', 'payment_gateways');
        const unsubscribe = onSnapshot(settingsRef, (snap) => {
            if (snap.exists()) {
                const data = snap.data() as PaymentGatewaySettings;
                setSettings(data);
                setDraftSettings(data);
            } else {
                setSettings(DEFAULT_GATEWAY_SETTINGS);
                setDraftSettings(DEFAULT_GATEWAY_SETTINGS);
            }
            setIsSettingsLoading(false);
        }, (error) => {
            console.error('[GatewaySettings] Firestore subscription error:', error);
            setIsSettingsLoading(false);
        });
        return () => unsubscribe();
    }, [firestore]);

    // Track if draft has changed from live settings
    useEffect(() => {
        setHasChanges(
            draftSettings.cashfree_enabled !== settings.cashfree_enabled ||
            draftSettings.razorpay_enabled !== settings.razorpay_enabled ||
            draftSettings.default_gateway !== settings.default_gateway
        );
    }, [draftSettings, settings]);

    const updateDraft = (key: keyof PaymentGatewaySettings, value: any) => {
        setDraftSettings(prev => ({ ...prev, [key]: value }));
    };

    const handleSave = async () => {
        if (!isOwner || !user) return;
        setIsSaving(true);

        try {
            const idToken = await user.getIdToken();
            const res = await fetch('/api/payment-settings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${idToken}`,
                },
                body: JSON.stringify({
                    cashfree_enabled: draftSettings.cashfree_enabled,
                    razorpay_enabled: draftSettings.razorpay_enabled,
                    default_gateway: draftSettings.default_gateway,
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Save failed');

            toast({
                title: '⚡ Gateway Settings Saved',
                description: `Active gateway: ${getActiveGatewayLabel(draftSettings)}`,
            });
        } catch (err: any) {
            console.error('[GatewaySettings] Save error:', err);
            toast({
                title: 'Save Failed',
                description: err.message || 'Could not update settings.',
                variant: 'destructive',
            });
        } finally {
            setIsSaving(false);
        }
    };

    function getActiveGatewayLabel(s: PaymentGatewaySettings): string {
        const { cashfree_enabled, razorpay_enabled, default_gateway } = s;
        if (cashfree_enabled && !razorpay_enabled) return 'Cashfree';
        if (razorpay_enabled && !cashfree_enabled) return 'Razorpay';
        if (cashfree_enabled && razorpay_enabled) return `${default_gateway === 'cashfree' ? 'Cashfree' : 'Razorpay'} (default)`;
        return 'DISABLED — Payments blocked';
    }

    const bothOn = draftSettings.cashfree_enabled && draftSettings.razorpay_enabled;
    const bothOff = !draftSettings.cashfree_enabled && !draftSettings.razorpay_enabled;

    const cfCredStatus = process.env.NEXT_PUBLIC_CASHFREE_ENV ? 'configured' : 'missing';
    const rzpCredStatus = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ? 'configured' : 'missing';

    if (isAdminLoading || isSettingsLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-48 w-full rounded-3xl" />
                <Skeleton className="h-48 w-full rounded-3xl" />
                <Skeleton className="h-32 w-full rounded-3xl" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Security Notice */}
            {!isOwner && (
                <div className="flex items-center gap-3 rounded-2xl border border-yellow-500/20 bg-yellow-500/5 px-5 py-4">
                    <ShieldAlert className="h-5 w-5 text-yellow-500 flex-shrink-0 animate-pulse" />
                    <div>
                        <p className="text-sm font-black text-yellow-400">Read-Only Mode</p>
                        <p className="text-[11px] text-muted-foreground/60 mt-0.5">Only the Super Admin (Owner) can modify payment gateway settings.</p>
                    </div>
                    <Lock className="h-4 w-4 text-yellow-500/50 ml-auto flex-shrink-0" />
                </div>
            )}

            {/* Live Status Banner */}
            <div className={cn(
                'flex items-center gap-3 rounded-2xl border px-5 py-4 transition-all duration-500',
                bothOff
                    ? 'border-red-500/20 bg-red-500/5'
                    : 'border-primary/20 bg-primary/5'
            )}>
                {bothOff ? (
                    <AlertTriangle className="h-5 w-5 text-red-500 animate-pulse flex-shrink-0" />
                ) : (
                    <Zap className="h-5 w-5 text-primary flex-shrink-0" />
                )}
                <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50">Current Live Gateway</p>
                    <p className={cn(
                        'text-sm font-black',
                        bothOff ? 'text-red-400' : 'text-primary'
                    )}>
                        {getActiveGatewayLabel(settings)}
                    </p>
                </div>
                <Badge
                    className={cn(
                        'ml-auto text-[9px] font-black uppercase tracking-widest',
                        bothOff
                            ? 'bg-red-500/10 text-red-400 border-red-500/20'
                            : 'bg-primary/10 text-primary border-primary/20'
                    )}
                >
                    {bothOff ? 'PAYMENTS BLOCKED' : 'LIVE'}
                </Badge>
            </div>

            {/* Gateway Cards */}
            <div className="space-y-4">
                <div className="flex items-center gap-2 px-1">
                    <span className="h-px w-4 bg-primary/30" />
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Payment Gateways</p>
                </div>

                <GatewayToggleCard
                    name="cashfree"
                    displayName="Cashfree"
                    description="India's leading payment gateway. Supports UPI, cards, netbanking, wallets & more. 1.9% platform fee applied."
                    icon={<CashfreeIcon size={22} />}
                    accentColor="#22c55e"
                    enabled={draftSettings.cashfree_enabled}
                    isDefault={draftSettings.default_gateway === 'cashfree'}
                    isOwner={isOwner}
                    credentialStatus={cfCredStatus}
                    onToggle={(enabled) => updateDraft('cashfree_enabled', enabled)}
                />

                <GatewayToggleCard
                    name="razorpay"
                    displayName="Razorpay"
                    description="Trusted by 10M+ businesses. Supports UPI, cards, EMI, netbanking & international cards. 2% platform fee applied."
                    icon={<RazorpayIcon size={22} />}
                    accentColor="#3b82f6"
                    enabled={draftSettings.razorpay_enabled}
                    isDefault={draftSettings.default_gateway === 'razorpay'}
                    isOwner={isOwner}
                    credentialStatus={rzpCredStatus}
                    onToggle={(enabled) => updateDraft('razorpay_enabled', enabled)}
                />
            </div>

            {/* Both-ON Default Gateway Selector */}
            {bothOn && (
                <div className="rounded-3xl border border-yellow-500/20 bg-yellow-500/5 p-6 space-y-3 transition-all duration-500 animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex items-center gap-2 mb-1">
                        <CheckCircle2 className="h-4 w-4 text-yellow-400" />
                        <p className="text-xs font-black text-yellow-400 uppercase tracking-wider">Both Gateways Active — Select Default</p>
                    </div>
                    <p className="text-[11px] text-muted-foreground/60">When both gateways are enabled, all payment flows will use the selected default.</p>
                    <Select
                        value={draftSettings.default_gateway}
                        onValueChange={(v) => updateDraft('default_gateway', v as GatewayType)}
                        disabled={!isOwner}
                    >
                        <SelectTrigger className="h-12 bg-black/30 border-yellow-500/20 rounded-2xl font-bold text-white focus:ring-yellow-500/20">
                            <SelectValue placeholder="Select default gateway" />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-white/10 rounded-2xl">
                            <SelectItem value="cashfree" className="font-bold rounded-xl focus:bg-green-500/10 focus:text-green-400 cursor-pointer">
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-green-500" />
                                    Cashfree
                                </div>
                            </SelectItem>
                            <SelectItem value="razorpay" className="font-bold rounded-xl focus:bg-blue-500/10 focus:text-blue-400 cursor-pointer">
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                                    Razorpay
                                </div>
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            )}

            {/* Both-OFF warning */}
            {bothOff && (
                <div className="rounded-3xl border border-red-500/20 bg-red-500/5 p-6 animate-in fade-in duration-300">
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5 animate-pulse" />
                        <div>
                            <p className="text-sm font-black text-red-400">All Payments Will Be Blocked</p>
                            <p className="text-[11px] text-muted-foreground/60 mt-1 leading-relaxed">
                                With both gateways disabled, users will see "Payments are currently disabled" and cannot top up their wallets. Enable at least one gateway.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Save Button */}
            {isOwner && (
                <div className="flex items-center gap-4 pt-2">
                    <Button
                        onClick={handleSave}
                        disabled={isSaving || !hasChanges}
                        className={cn(
                            'h-14 px-10 rounded-2xl font-black uppercase tracking-widest text-[11px]',
                            'shadow-xl shadow-primary/20 transition-all duration-300',
                            hasChanges ? 'animate-pulse' : '',
                        )}
                    >
                        {isSaving ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                        ) : (
                            <><Save className="mr-2 h-4 w-4" /> Save Gateway Settings</>
                        )}
                    </Button>
                    {hasChanges && (
                        <p className="text-[10px] font-bold text-yellow-400 animate-pulse uppercase tracking-wider">
                            ● Unsaved changes
                        </p>
                    )}
                </div>
            )}

            {/* Divider */}
            <div className="h-px bg-white/5 my-4" />

            {/* Analytics */}
            <GatewayAnalytics />
        </div>
    );
}
