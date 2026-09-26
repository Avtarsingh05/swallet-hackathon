
'use client';

import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, onSnapshot, getDocs } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
    Activity, Crown, Users, Gamepad, 
    TrendingUp, ShieldCheck, Globe, Zap,
    ArrowUpRight, Users2, Layers
} from "lucide-react";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export const dynamic = 'force-dynamic';

export default function MasterDashboard() {
    const { firestore } = useFirebase();
    const [stats, setStats] = useState({
        totalAdmins: 0,
        totalTenants: 0,
        globalUsers: 0,
        globalMatches: 0,
        globalRevenue: 0
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!firestore) return;

        const unsubAdmins = onSnapshot(collection(firestore, 'admins'), (snap) => {
            const admins = snap.docs.map(d => d.data());
            const uniqueTenants = new Set(admins.map(a => a.tenantId)).size;
            setStats(prev => ({ ...prev, totalAdmins: snap.size, totalTenants: uniqueTenants }));
        });

        const fetchGlobalStats = async () => {
            setIsLoading(true);
            try {
                const [usersSnap, matchesSnap] = await Promise.all([
                    getDocs(collection(firestore, 'users')),
                    getDocs(collection(firestore, 'contests'))
                ]);

                const matches = matchesSnap.docs.map(d => d.data());
                const totalRev = matches.reduce((acc, m) => acc + ((m.slotsFilled || 0) * (m.entryFee || 0)), 0);

                setStats(prev => ({
                    ...prev,
                    globalUsers: usersSnap.size,
                    globalMatches: matchesSnap.size,
                    globalRevenue: totalRev
                }));
            } finally {
                setIsLoading(false);
            }
        };

        fetchGlobalStats();
        return () => unsubAdmins();
    }, [firestore]);

    const cards = [
        { title: "Total Arenas", value: stats.totalTenants, icon: Layers, color: "text-blue-500", bg: "bg-blue-500/10" },
        { title: "Commanders", value: stats.totalAdmins, icon: Crown, color: "text-primary", bg: "bg-primary/10" },
        { title: "Global Warriors", value: stats.globalUsers, icon: Users2, color: "text-purple-500", bg: "bg-purple-500/10" },
        { title: "Match Ops", value: stats.globalMatches, icon: Gamepad, color: "text-orange-500", bg: "bg-orange-500/10" },
        { title: "Global Revenue", value: `₹${stats.globalRevenue.toLocaleString()}`, icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="space-y-1">
                <div className="flex items-center gap-2 text-primary mb-2">
                    <Crown className="h-5 w-5 animate-float" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Omniscient Access Protocol</span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-headline font-black italic uppercase tracking-tight text-white">Master Deck</h1>
                <p className="text-muted-foreground text-sm font-medium">Monitoring the entire Skill Era ecosystem.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
                {cards.map((card, i) => (
                    <Card key={i} className="border-white/5 bg-card/40 backdrop-blur-xl rounded-[2rem] overflow-hidden group">
                        <CardHeader className="p-6 pb-2 flex flex-row items-center justify-between">
                            <CardTitle className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/40">{card.title}</CardTitle>
                            <div className={cn("p-2 rounded-xl transition-transform group-hover:scale-110 shadow-inner", card.bg)}>
                                <card.icon className={cn("h-4 w-4", card.color)} />
                            </div>
                        </CardHeader>
                        <CardContent className="p-6 pt-0">
                            {isLoading ? <Skeleton className="h-8 w-20" /> : (
                                <p className="text-2xl font-black italic text-white">{card.value}</p>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 border-white/5 bg-card/40 backdrop-blur-xl rounded-[2.5rem] overflow-hidden shadow-2xl">
                    <CardHeader className="p-8 border-b border-white/5 bg-white/[0.02]">
                        <CardTitle className="text-sm font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                            <Globe className="h-4 w-4" /> Real-time System Integrity
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8">
                        <div className="grid sm:grid-cols-2 gap-8">
                            <div className="bg-primary/5 border border-primary/10 p-6 rounded-3xl space-y-3">
                                <Zap className="h-6 w-6 text-primary fill-current" />
                                <h3 className="font-bold text-lg text-white">Multi-Tenancy Active</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed italic">
                                    Tenants are strictly isolated. Data collisions are prevented via hardened security rules.
                                </p>
                            </div>
                            <div className="bg-blue-500/5 border border-blue-500/10 p-6 rounded-3xl space-y-3">
                                <ShieldCheck className="h-6 w-6 text-blue-500" />
                                <h3 className="font-bold text-lg text-white">Global Monitoring</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed italic">
                                    You have read/write access to all sectors. Monitor tenant health and economy in real-time.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-white/5 bg-primary/5 backdrop-blur-xl rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="h-20 w-20 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 shadow-2xl shadow-primary/20">
                        <Activity className="h-10 w-10 text-primary animate-pulse" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black uppercase italic text-white">System Green</h3>
                        <p className="text-xs text-muted-foreground mt-2">All multi-tenant nodes are operational. Latency minimal.</p>
                    </div>
                </Card>
            </div>
        </div>
    );
}
