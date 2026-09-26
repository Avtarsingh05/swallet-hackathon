'use client';

import { useEffect, useState, useCallback } from 'react';
import { useFirebase } from '@/firebase';
import { collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import type { GatewayAnalytics } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, TrendingDown, Percent, IndianRupee, RefreshCw, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const GATEWAY_COLORS: Record<string, { primary: string; bg: string; label: string }> = {
    CASHFREE: { primary: '#22c55e', bg: '#22c55e15', label: 'Cashfree' },
    RAZORPAY: { primary: '#3b82f6', bg: '#3b82f615', label: 'Razorpay' },
};

function AnalyticMetric({
    label, value, icon, color, subtext
}: {
    label: string;
    value: string;
    icon: React.ReactNode;
    color: string;
    subtext?: string;
}) {
    return (
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.02] border border-white/5">
            <div className="p-2 rounded-xl" style={{ backgroundColor: `${color}15` }}>
                <div style={{ color }}>{icon}</div>
            </div>
            <div>
                <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50">{label}</p>
                <p className="text-sm font-black text-white">{value}</p>
                {subtext && <p className="text-[10px] text-muted-foreground/40">{subtext}</p>}
            </div>
        </div>
    );
}

export function GatewayAnalytics() {
    const { firestore } = useFirebase();
    const [analytics, setAnalytics] = useState<GatewayAnalytics[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const fetchAnalytics = useCallback(async () => {
        if (!firestore) return;
        setIsRefreshing(true);

        try {
            // Fetch all payments from the payments collection
            const paymentsSnap = await getDocs(
                query(
                    collection(firestore, 'payments'),
                    orderBy('createdAt', 'desc'),
                    limit(500) // Cap for performance
                )
            );

            const gatewayMap: Record<string, {
                totalTransactions: number;
                successCount: number;
                failCount: number;
                totalRevenue: number;
            }> = {
                CASHFREE: { totalTransactions: 0, successCount: 0, failCount: 0, totalRevenue: 0 },
                RAZORPAY: { totalTransactions: 0, successCount: 0, failCount: 0, totalRevenue: 0 },
            };

            paymentsSnap.docs.forEach((doc) => {
                const data = doc.data();
                const gateway = (data.gateway || 'CASHFREE').toUpperCase();

                if (!gatewayMap[gateway]) {
                    gatewayMap[gateway] = { totalTransactions: 0, successCount: 0, failCount: 0, totalRevenue: 0 };
                }

                gatewayMap[gateway].totalTransactions += 1;

                if (data.status === 'PAID') {
                    gatewayMap[gateway].successCount += 1;
                    gatewayMap[gateway].totalRevenue += (data.baseAmount || 0);
                } else {
                    gatewayMap[gateway].failCount += 1;
                }
            });

            const result: GatewayAnalytics[] = Object.entries(gatewayMap).map(([key, stats]) => ({
                gateway: key.toLowerCase() as any,
                totalTransactions: stats.totalTransactions,
                successCount: stats.successCount,
                failCount: stats.failCount,
                totalRevenue: stats.totalRevenue,
                successRate: stats.totalTransactions > 0
                    ? Math.round((stats.successCount / stats.totalTransactions) * 100)
                    : 0,
            }));

            setAnalytics(result);
        } catch (error) {
            console.error('[GatewayAnalytics] Error fetching payments:', error);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [firestore]);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    const totalRevenue = analytics.reduce((sum, g) => sum + g.totalRevenue, 0);
    const totalTxns = analytics.reduce((sum, g) => sum + g.totalTransactions, 0);

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="bg-primary/10 p-1.5 rounded-lg border border-primary/20">
                        <BarChart3 className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Gateway Analytics</p>
                        <p className="text-[10px] text-muted-foreground/40">Revenue & performance by gateway</p>
                    </div>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={fetchAnalytics}
                    disabled={isRefreshing}
                    className="h-8 rounded-xl bg-white/5 border-white/10 hover:border-primary/30 text-[10px] font-bold"
                >
                    <RefreshCw className={cn('h-3 w-3 mr-1.5', isRefreshing && 'animate-spin')} />
                    Sync
                </Button>
            </div>

            {/* Summary row */}
            <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-primary/5 border border-primary/10 p-4 text-center">
                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50 mb-1">Total Revenue</p>
                    <p className="text-2xl font-black text-primary">
                        {isLoading ? '—' : `₹${totalRevenue.toLocaleString('en-IN')}`}
                    </p>
                </div>
                <div className="rounded-2xl bg-white/[0.02] border border-white/5 p-4 text-center">
                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50 mb-1">Total Transactions</p>
                    <p className="text-2xl font-black text-white">
                        {isLoading ? '—' : totalTxns.toLocaleString()}
                    </p>
                </div>
            </div>

            {/* Per-gateway cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {isLoading
                    ? [0, 1].map((i) => (
                        <div key={i} className="rounded-3xl border border-white/5 p-5 space-y-3">
                            <Skeleton className="h-5 w-24" />
                            <Skeleton className="h-12 w-full" />
                            <Skeleton className="h-12 w-full" />
                        </div>
                    ))
                    : analytics.map((g) => {
                        const gatewayKey = g.gateway.toUpperCase();
                        const colors = GATEWAY_COLORS[gatewayKey] || GATEWAY_COLORS.CASHFREE;
                        return (
                            <div
                                key={g.gateway}
                                className="rounded-3xl border border-white/5 bg-card/30 backdrop-blur-xl p-5 space-y-3 overflow-hidden relative"
                            >
                                <div
                                    className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-5 pointer-events-none"
                                    style={{ background: colors.primary, filter: 'blur(40px)' }}
                                />
                                <div className="flex items-center justify-between mb-2">
                                    <p
                                        className="text-xs font-black uppercase tracking-widest"
                                        style={{ color: colors.primary }}
                                    >
                                        {colors.label}
                                    </p>
                                    <span
                                        className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full"
                                        style={{ backgroundColor: colors.bg, color: colors.primary }}
                                    >
                                        {g.totalTransactions} txns
                                    </span>
                                </div>

                                <AnalyticMetric
                                    label="Revenue"
                                    value={`₹${g.totalRevenue.toLocaleString('en-IN')}`}
                                    icon={<IndianRupee className="h-3.5 w-3.5" />}
                                    color={colors.primary}
                                />
                                <div className="grid grid-cols-3 gap-2">
                                    <AnalyticMetric
                                        label="Success"
                                        value={String(g.successCount)}
                                        icon={<TrendingUp className="h-3.5 w-3.5" />}
                                        color="#22c55e"
                                    />
                                    <AnalyticMetric
                                        label="Failed"
                                        value={String(g.failCount)}
                                        icon={<TrendingDown className="h-3.5 w-3.5" />}
                                        color="#ef4444"
                                    />
                                    <AnalyticMetric
                                        label="Rate"
                                        value={`${g.successRate}%`}
                                        icon={<Percent className="h-3.5 w-3.5" />}
                                        color={g.successRate > 70 ? '#22c55e' : '#f59e0b'}
                                    />
                                </div>
                            </div>
                        );
                    })}
            </div>
        </div>
    );
}
