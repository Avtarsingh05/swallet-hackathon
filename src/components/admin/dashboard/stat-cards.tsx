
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
        { title: 'Players', value: statsData.totalUsers, icon: Users, prefix: '', ownerOnly: true, color: 'text-foreground', bg: 'bg-[#0A1220] border border-border' },
        { title: 'Tournaments', value: statsData.totalContests, icon: Gamepad, prefix: '', ownerOnly: false, color: 'text-foreground', bg: 'bg-[#0A1220] border border-border' },
        { title: 'Active Matches', value: statsData.activeContests, icon: Zap, prefix: '', ownerOnly: false, color: 'text-primary', bg: 'bg-primary/15 border border-primary/25' },
        { title: 'Total Entries', value: statsData.totalRegistrations, icon: ListChecks, prefix: '', ownerOnly: false, color: 'text-accent', bg: 'bg-accent/15 border border-accent/25' },
        { title: 'Pending Payouts', value: statsData.pendingWithdrawals, icon: RefreshCw, prefix: '', ownerOnly: true, color: 'text-warning', bg: 'bg-warning/15 border border-warning/25' },
        { title: 'Shop Orders', value: statsData.pendingShopOrders, icon: ShoppingBag, prefix: '', ownerOnly: true, color: 'text-foreground', bg: 'bg-[#0A1220] border border-border' },
        { title: 'Gross Revenue', value: statsData.totalRevenue, icon: Coins, prefix: '₹', ownerOnly: true, color: 'text-primary', bg: 'bg-primary/15 border border-primary/25' },
        { title: 'Prizes Declared', value: statsData.totalPrizeDeclared, icon: Trophy, prefix: '₹', ownerOnly: true, color: 'text-warning', bg: 'bg-warning/15 border border-warning/25' },
    ];

    const filteredStats = stats.filter(s => !s.ownerOnly || isOwner);

    if (isLoading && statsData.totalUsers === 0) {
        return (
            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                {[...Array(filteredStats.length)].map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)}
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    Platform Metrics
                </h2>
                {isSyncing && (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Syncing
                    </div>
                )}
            </div>
            
            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                {filteredStats.map((stat) => (
                    <Card key={stat.title} className="group border-border bg-card hover:border-primary/40 transition-colors rounded-2xl">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-5">
                            <CardTitle className="text-xs uppercase font-semibold tracking-wider text-muted-foreground">{stat.title}</CardTitle>
                            <div className={cn("p-2 rounded-xl", stat.bg)}>
                                <stat.icon className={cn("h-4 w-4", stat.color)} />
                            </div>
                        </CardHeader>
                        <CardContent className="px-5 pb-5 pt-0">
                            <div className="text-3xl font-bold tracking-tight font-headline text-foreground tabular-nums">
                                {stat.prefix}{stat.value.toLocaleString()}
                            </div>
                            <div className="flex items-center gap-1.5 mt-2">
                                <Activity className="h-3 w-3 text-primary" />
                                <p className="text-[11px] font-medium text-muted-foreground">Live data</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
