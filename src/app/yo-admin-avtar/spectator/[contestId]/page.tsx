'use client';

import { useParams, useRouter } from 'next/navigation';
import { useDoc, useFirebase, useUser, useMemoFirebase, useCollection } from '@/firebase';
import { doc, collection, updateDoc } from 'firebase/firestore';
import type { Contest, Team, Member } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
    ChevronLeft, Loader2, Target, Coins, 
    TrendingUp, ShieldAlert, CheckCircle2, 
    Search, User, Zap, RefreshCw, Users, AlertTriangle
} from 'lucide-react';
import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { distributeKillsPayoutAction } from '../actions';
import { cn } from '@/lib/utils';
import Link from 'next/link';

/**
 * Live Combat Spectator Node
 * Tracks kill counts and economic distribution in real-time.
 */
export default function SpectatorLivePage() {
    const { contestId } = useParams() as { contestId: string };
    const { firestore } = useFirebase();
    const { user } = useUser();
    const { toast } = useToast();
    const router = useRouter();

    const [searchQuery, setSearchQuery] = useState("");
    const [isFinalizing, setIsFinalizing] = useState(false);

    // 1. Real-time Match Stats
    const contestRef = useMemoFirebase(() => contestId ? doc(firestore, 'contests', contestId) : null, [firestore, contestId]);
    const { data: contest, isLoading: isContestLoading } = useDoc<Contest>(contestRef);

    // 2. Real-time Warrior Roster
    const teamsRef = useMemoFirebase(() => contestId ? collection(firestore, `contests/${contestId}/teams`) : null, [firestore, contestId]);
    const { data: allTeams, isLoading: isLoadingTeams } = useCollection<Team>(teamsRef);

    // Filter teams that are actually in the arena (not cancelled or rejected)
    const activeTeams = useMemo(() => {
        if (!allTeams) return [];
        // Show Registered, Pending Approval, and Pending Payment to ensure we capture all potential combatants
        return allTeams.filter(t => !['Cancelled', 'Rejected'].includes(t.status));
    }, [allTeams]);

    // Flatten members for the tactical kill-table with hardened mapping
    const warriorList = useMemo(() => {
        const list: { teamId: string; member: Member; teamName: string; leaderUid: string; status: string }[] = [];
        
        activeTeams.forEach(team => {
            if (team.members && Array.isArray(team.members)) {
                team.members.forEach(member => {
                    list.push({ 
                        teamId: team.id, 
                        member: {
                            ...member,
                            playerName: member.playerName || "Unknown Warrior",
                            playerId: member.playerId || "N/A",
                            kills: member.kills || 0
                        }, 
                        teamName: team.name || "Solo Unit", 
                        leaderUid: team.leaderUid,
                        status: team.status
                    });
                });
            }
        });

        const q = searchQuery.toLowerCase().trim();
        if (!q) return list;

        return list.filter(w => 
            w.member.playerName.toLowerCase().includes(q) || 
            w.member.playerId.toLowerCase().includes(q) ||
            w.teamName.toLowerCase().includes(q)
        );
    }, [activeTeams, searchQuery]);

    // Financial Analytics
    const stats = useMemo(() => {
        if (!contest) return { revenue: 0, payout: 0, profit: 0, totalKills: 0, isExceeded: false, payoutLimit: 0 };
        const revenue = (contest.slotsFilled || 0) * contest.entryFee;
        const totalKills = activeTeams.reduce((acc, t) => {
            const teamKills = Array.isArray(t.members) ? t.members.reduce((mAcc, m) => mAcc + (m.kills || 0), 0) : 0;
            return acc + teamKills;
        }, 0);
        const payout = totalKills * (contest.perKillPrize || 0);
        const profit = revenue - payout;
        const payoutLimit = revenue * 0.7; // 70% risk threshold
        const isExceeded = payout > payoutLimit && revenue > 0;

        return { revenue, payout, profit, totalKills, isExceeded, payoutLimit };
    }, [contest, activeTeams]);

    const updateKills = async (teamId: string, memberPlayerId: string, delta: number) => {
        if (!contestId || !firestore) return;
        const teamRef = doc(firestore, `contests/${contestId}/teams`, teamId);
        const team = allTeams?.find(t => t.id === teamId);
        if (!team || !team.members) return;

        const updatedMembers = team.members.map(m => {
            if (m.playerId === memberPlayerId) {
                const currentKills = m.kills || 0;
                const newKills = Math.max(0, currentKills + delta);
                return { ...m, kills: newKills };
            }
            return m;
        });

        try {
            await updateDoc(teamRef, { members: updatedMembers });
        } catch (e) {
            toast({ title: 'Sync Error', description: 'Failed to update combat log.', variant: 'destructive' });
        }
    };

    const handleFinalizeMatch = async () => {
        if (!user || !contest || !contestId) return;
        if (!confirm('FINAL PROTOCOL: Distribute bounties and close match? This action is permanent and will credit warrior wallets based on current kill counts.')) return;

        setIsFinalizing(true);
        try {
            const token = await user.getIdToken(true);
            const result = await distributeKillsPayoutAction(token, contestId);

            if (result.success) {
                toast({ title: 'Match Concluded', description: `Bounty distributed to ${result.count} transactions.` });
                router.push('/yo-admin-avtar/spectator');
            } else {
                throw new Error(result.error);
            }
        } catch (e: any) {
            toast({ title: 'Finalization Error', description: e.message, variant: 'destructive' });
        } finally {
            setIsFinalizing(false);
        }
    };

    if (isContestLoading || (isLoadingTeams && !allTeams)) {
        return (
            <div className="flex h-[80vh] flex-col items-center justify-center gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-pulse">Establishing Live Link...</p>
            </div>
        );
    }

    if (!contest) return <div className="p-20 text-center italic opacity-40">Match record not found in Arena log.</div>;

    return (
        <div className="space-y-6 pb-20 animate-in fade-in duration-700">
            {/* Sticky Tactical Header */}
            <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-white/5 -mx-4 px-4 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-2xl">
                <div className="flex items-center gap-4">
                    <Button asChild variant="outline" size="icon" className="rounded-full h-10 w-10 border-white/10 bg-white/5">
                        <Link href="/yo-admin-avtar/spectator"><ChevronLeft className="h-5 w-5" /></Link>
                    </Button>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-headline font-black uppercase italic tracking-tight">{contest.name}</h1>
                            <div className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">{contest.displayId} | LIVE DATA STREAM</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md p-1.5 rounded-2xl border border-white/5">
                    <div className="px-4 py-1 text-center">
                        <p className="text-[8px] font-black uppercase text-muted-foreground/60">Room ID</p>
                        <p className="text-sm font-mono font-bold text-primary">{contest.roomId || 'WAIT'}</p>
                    </div>
                    <div className="w-px h-8 bg-white/10" />
                    <div className="px-4 py-1 text-center">
                        <p className="text-[8px] font-black uppercase text-muted-foreground/60">Pass</p>
                        <p className="text-sm font-mono font-bold text-white">{contest.roomPassword || 'WAIT'}</p>
                    </div>
                </div>
            </div>

            {/* Economic Intelligence Panel */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="bg-white/5 border-white/5 rounded-2xl shadow-xl overflow-hidden relative">
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500/40" />
                    <CardContent className="p-5 space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 flex items-center gap-2">
                            <TrendingUp className="h-3 w-3 text-blue-500" /> Revenue
                        </p>
                        <p className="text-3xl font-headline font-black italic">₹{stats.revenue.toLocaleString()}</p>
                    </CardContent>
                </Card>

                <Card className={cn("border-white/5 rounded-2xl shadow-xl overflow-hidden relative transition-colors duration-500", stats.isExceeded ? "bg-destructive/10 border-destructive/20" : "bg-primary/5 border-primary/10")}>
                    <div className={cn("absolute top-0 left-0 w-1 h-full", stats.isExceeded ? "bg-destructive" : "bg-primary")} />
                    <CardContent className="p-5 space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                            <Target className={cn("h-3 w-3", stats.isExceeded ? "text-destructive" : "text-primary")} /> 
                            Bounty
                        </p>
                        <p className={cn("text-3xl font-headline font-black italic", stats.isExceeded ? "text-destructive" : "text-primary")}>
                            ₹{stats.payout.toLocaleString()}
                        </p>
                        {stats.isExceeded && (
                            <p className="text-[8px] font-black text-destructive uppercase tracking-widest animate-pulse mt-1 flex items-center gap-1">
                                <ShieldAlert className="h-2.5 w-2.5" /> Economic Risk Detected
                            </p>
                        )}
                    </CardContent>
                </Card>

                <Card className="bg-white/5 border-white/5 rounded-2xl shadow-xl overflow-hidden relative">
                    <div className="absolute top-0 left-0 w-1 h-full bg-accent/40" />
                    <CardContent className="p-5 space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 flex items-center gap-2">
                            <Coins className="h-3 w-3 text-accent" /> Net Profit
                        </p>
                        <p className={cn("text-3xl font-headline font-black italic", stats.profit < 0 ? "text-destructive" : "text-accent")}>
                            ₹{stats.profit.toLocaleString()}
                        </p>
                    </CardContent>
                </Card>

                <div className="flex items-center justify-center">
                    <Button 
                        onClick={handleFinalizeMatch}
                        disabled={isFinalizing || warriorList.length === 0}
                        className="w-full h-full rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 transition-all active:scale-95 py-6"
                    >
                        {isFinalizing ? (
                            <Loader2 className="animate-spin h-6 w-6" />
                        ) : (
                            <span className="flex flex-col items-center gap-1">
                                <CheckCircle2 className="h-6 w-6" />
                                <span className="text-[10px]">End & Credit</span>
                            </span>
                        )}
                    </Button>
                </div>
            </div>

            {/* Live Warrior Roster */}
            <Card className="border-white/5 bg-card/40 backdrop-blur-xl rounded-[2rem] overflow-hidden shadow-2xl">
                <CardHeader className="p-8 pb-4 bg-white/[0.02] border-b border-white/5">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                        <div className="space-y-1">
                            <CardTitle className="text-sm font-black uppercase tracking-[0.2em] text-primary flex items-center gap-3">
                                <Zap className="h-4 w-4 fill-current" /> Tactical Combat Roster
                            </CardTitle>
                            <div className="flex items-center gap-2 text-[9px] font-bold text-muted-foreground uppercase opacity-60">
                                <Users className="h-3 w-3" /> Showing {warriorList.length} warriors from {activeTeams.length} teams
                            </div>
                        </div>
                        <div className="relative w-full sm:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground opacity-40" />
                            <Input 
                                placeholder="Search Identity or Team..." 
                                className="h-9 pl-9 bg-black/20 border-white/5 text-[10px] rounded-xl font-bold"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-white/[0.01]">
                                <TableRow className="border-white/5 h-12 hover:bg-transparent">
                                    <TableHead className="pl-8 text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Warrior Identity</TableHead>
                                    <TableHead className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 text-center">Status</TableHead>
                                    <TableHead className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 text-center">Live Kills</TableHead>
                                    <TableHead className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 text-center">Tactical Adjust</TableHead>
                                    <TableHead className="pr-8 text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 text-right">Credit Earned</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {warriorList.map(({ teamId, member, teamName, status }) => (
                                    <TableRow key={`${teamId}-${member.playerId}`} className="border-white/5 hover:bg-white/[0.03] transition-colors h-20 group">
                                        <TableCell className="pl-8">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-primary group-hover:bg-primary/10 transition-colors">
                                                    <User className="h-5 w-5" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-black text-xs text-white uppercase italic tracking-tight">{member.playerName}</span>
                                                    <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-tighter">{teamName} | {member.playerId}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant="outline" className={cn(
                                                "text-[7px] font-black uppercase h-4 px-1.5 border-none",
                                                status === 'Registered' ? "bg-primary/10 text-primary" : "bg-orange-500/10 text-orange-500"
                                            )}>
                                                {status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <span className="text-3xl font-headline font-black text-primary drop-shadow-[0_0_10px_rgba(34,197,94,0.3)]">
                                                {member.kills || 0}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-center gap-1.5">
                                                <Button 
                                                    size="icon" 
                                                    variant="ghost" 
                                                    className="h-9 w-9 rounded-xl bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive hover:text-white transition-all"
                                                    onClick={() => updateKills(teamId, member.playerId, -1)}
                                                >
                                                    <span className="text-xs font-black">-1</span>
                                                </Button>
                                                <div className="flex items-center gap-1">
                                                    <Button 
                                                        size="icon" 
                                                        variant="ghost" 
                                                        className="h-9 w-9 rounded-xl bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-primary-foreground transition-all"
                                                        onClick={() => updateKills(teamId, member.playerId, 1)}
                                                    >
                                                        <span className="text-xs font-black">+1</span>
                                                    </Button>
                                                    <Button 
                                                        size="icon" 
                                                        variant="ghost" 
                                                        className="h-9 w-9 rounded-xl bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-primary-foreground transition-all"
                                                        onClick={() => updateKills(teamId, member.playerId, 2)}
                                                    >
                                                        <span className="text-xs font-black">+2</span>
                                                    </Button>
                                                    <Button 
                                                        size="icon" 
                                                        variant="ghost" 
                                                        className="h-9 w-11 rounded-xl bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-primary-foreground transition-all"
                                                        onClick={() => updateKills(teamId, member.playerId, 3)}
                                                    >
                                                        <span className="text-xs font-black">+3</span>
                                                    </Button>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="pr-8 text-right">
                                            <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest mb-0.5">Potential</p>
                                            <p className="text-lg font-black text-white italic">₹{(member.kills || 0) * (contest.perKillPrize || 0)}</p>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {warriorList.length === 0 && !isLoadingTeams && (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-48 text-center">
                                            <div className="flex flex-col items-center gap-3 opacity-20">
                                                <Target className="h-12 w-12" />
                                                <p className="text-[10px] font-black uppercase tracking-[0.3em]">No Combatants in Sector</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {activeTeams.length === 0 && !isLoadingTeams && (
                <Card className="border-orange-500/20 bg-orange-500/5 p-6 rounded-3xl flex items-start gap-4">
                    <AlertTriangle className="h-6 w-6 text-orange-500 shrink-0" />
                    <div>
                        <h4 className="text-sm font-black uppercase text-orange-500">Intelligence Warning</h4>
                        <p className="text-xs text-muted-foreground italic leading-relaxed mt-1">
                            No teams have been detected for this match ID. Ensure warriors have successfully bypassed the payment protocol and are registered in the "Match Registrations" sector.
                        </p>
                    </div>
                </Card>
            )}

            <footer className="text-center px-4 py-10 opacity-30 select-none">
                <p className="text-[8px] font-black uppercase tracking-[0.5em]">Live Combat Telemetry Terminal v4.4</p>
            </footer>
        </div>
    );
}
