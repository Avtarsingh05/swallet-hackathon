
'use client';

import { useFirebase } from "@/firebase";
import { collection, onSnapshot, getDocs } from "firebase/firestore";
import { Contest, Team, Winning, WithdrawalRequest, ShopOrder } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Users, Gamepad, ListChecks, Trophy, 
  ShoppingBag, RefreshCw, 
  Wallet, Zap, Coins, Activity
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdmin } from "@/hooks/use-admin";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function StatCards() {
    const { firestore } = useFirebase();
    const { isAdmin, isOwner } = useAdmin();

    const [statsData, setStatsData] = useState({
        totalUsers: 0,
        totalContests: 0,
        activeContests: 0,
        totalRegistrations: 0,
        pendingWithdrawals: 0,
        pendingShopOrders: 0,
        totalRevenue: 0,
        totalPrizeDeclared: 0,
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);

    useEffect(() => {
        if (!firestore || !isAdmin) return;

        setIsLoading(true);

        const unsubUsers = onSnapshot(collection(firestore, 'users'), (snapshot) => {
            setStatsData(prev => ({ ...prev, totalUsers: snapshot.size }));
        });

        const unsubContests = onSnapshot(collection(firestore, 'contests'), (snapshot) => {
            const contests = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Contest));
            setStatsData(prev => ({ 
                ...prev, 
                totalContests: snapshot.size,
                activeContests: contests.filter(c => c.status === 'ongoing' || c.status === 'live').length
            }));
            
            calculateDeepStats(contests);
        });

        const unsubOrders = onSnapshot(collection(firestore, 'shopOrders'), (snapshot) => {
            const orders = snapshot.docs.map(d => d.data() as ShopOrder);
            setStatsData(prev => ({
                ...prev,
                pendingShopOrders: orders.filter(o => o.status === 'pending').length
            }));
        });

        const calculateDeepStats = async (contests: Contest[]) => {
            setIsSyncing(true);
            try {
                const teamPromises = contests.map(c => 
                    getDocs(collection(firestore, `contests/${c.id}/teams`)).catch(() => ({ docs: [] })) 
                );
                
                const teamSnaps = await Promise.all(teamPromises);
                const allTeams: Team[] = [];
                teamSnaps.forEach(snap => snap.docs.forEach(d => allTeams.push({ id: d.id, ...d.data() } as Team)));

                const registeredTeams = allTeams.filter(t => t.status === 'Registered');

                setStatsData(prev => ({
                    ...prev,
                    totalRegistrations: registeredTeams.length,
                    totalRevenue: registeredTeams.reduce((acc, t) => acc + (t.paymentAmount || 0), 0),
                }));

                if (isOwner) {
                    const usersSnap = await getDocs(collection(firestore, 'users'));
                    const userIds = usersSnap.docs.map(d => d.id);

                    const winningPromises = userIds.map(uid => getDocs(collection(firestore, `users/${uid}/winnings`)).catch(() => ({ docs: [] })));
                    const withdrawalPromises = userIds.map(uid => getDocs(collection(firestore, `users/${uid}/withdrawalRequests`)).catch(() => ({ docs: [] })));
                    
                    const [winningSnaps, withdrawalSnaps] = await Promise.all([
                        Promise.all(winningPromises),
                        Promise.all(withdrawalPromises)
                    ]);

                    const allWinnings: Winning[] = [];
                    winningSnaps.forEach(snap => snap.docs.forEach(d => allWinnings.push({ id: d.id, ...d.data() } as Winning)));

                    const allWithdrawals: WithdrawalRequest[] = [];
                    withdrawalSnaps.forEach(snap => snap.docs.forEach(d => allWithdrawals.push({ id: d.id, ...d.data() } as WithdrawalRequest)));

                    setStatsData(prev => ({
                        ...prev,
                        pendingWithdrawals: allWithdrawals.filter(r => r.status === 'pending').length,
                        totalPrizeDeclared: allWinnings.reduce((acc, w) => acc + w.amount, 0),
                    }));
                }
            } finally {
                setIsLoading(false);
                setIsSyncing(false);
            }
        };

        return () => {
            unsubUsers();
            unsubContests();
            unsubOrders();
        };
    }, [isAdmin, isOwner, firestore]);

    const stats = [
        { title: 'Warriors', value: statsData.totalUsers, icon: Users, prefix: '', ownerOnly: true, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { title: 'Battles', value: statsData.totalContests, icon: Gamepad, prefix: '', ownerOnly: false, color: 'text-purple-500', bg: 'bg-purple-500/10' },
        { title: 'Active Ops', value: statsData.activeContests, icon: Zap, prefix: '', ownerOnly: false, color: 'text-primary', bg: 'bg-primary/10' },
        { title: 'Total Entries', value: statsData.totalRegistrations, icon: ListChecks, prefix: '', ownerOnly: false, color: 'text-orange-500', bg: 'bg-orange-500/10' },
        { title: 'Pending Payouts', value: statsData.pendingWithdrawals, icon: RefreshCw, prefix: '', ownerOnly: true, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
        { title: 'Shop Orders', value: statsData.pendingShopOrders, icon: ShoppingBag, prefix: '', ownerOnly: true, color: 'text-pink-500', bg: 'bg-pink-500/10' },
        { title: 'Gross Revenue', value: statsData.totalRevenue, icon: Coins, prefix: '₹', ownerOnly: true, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
        { title: 'Prizes Paid', value: statsData.totalPrizeDeclared, icon: Trophy, prefix: '₹', ownerOnly: true, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    ];

    const filteredStats = stats.filter(s => !s.ownerOnly || isOwner);

    if (isLoading && statsData.totalUsers === 0) {
        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[...Array(filteredStats.length)].map((_, i) => <Skeleton key={i} className="h-32 w-full rounded-[2rem] bg-white/5" />)}
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between px-1">
                <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60 flex items-center gap-3">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                    Arena Vital Signs
                </h2>
                {isSyncing && (
                    <div className="flex items-center gap-2 text-[9px] font-black uppercase text-primary animate-pulse">
                        <RefreshCw className="h-3 w-3 animate-spin" /> Live Sync
                    </div>
                )}
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {filteredStats.map((stat, idx) => (
                    <Card key={stat.title} className="group relative overflow-hidden border-white/5 bg-card/40 backdrop-blur-xl rounded-[2rem] animate-in fade-in zoom-in duration-500" style={{ animationDelay: `${idx * 50}ms` }}>
                        <div className={cn("absolute top-0 left-0 w-1 h-full opacity-40", stat.color.replace('text', 'bg'))} />
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
                            <CardTitle className="text-[9px] uppercase font-black tracking-[0.2em] text-muted-foreground/40">{stat.title}</CardTitle>
                            <div className={cn("p-2.5 rounded-xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 shadow-inner", stat.bg)}>
                                <stat.icon className={cn("h-4 w-4", stat.color)} />
                            </div>
                        </CardHeader>
                        <CardContent className="px-6 pb-6 pt-0">
                            <div className="text-3xl font-black tracking-tight font-headline italic">
                                {stat.prefix}{stat.value.toLocaleString()}
                            </div>
                            <div className="flex items-center gap-1.5 mt-2">
                                <Activity className="h-2.5 w-2.5 text-primary opacity-40" />
                                <p className="text-[8px] font-bold text-muted-foreground/30 uppercase tracking-widest">Active Data Stream</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
