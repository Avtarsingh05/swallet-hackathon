'use client';

import { useDoc, useFirebase, useUser, useMemoFirebase, useCollection } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import type { Contest, AppUser, Registration, Team } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Trophy, Wallet, CheckCircle2, ArrowLeft, Loader2, ShieldAlert, Target, Users, ListChecks, ShieldCheck, Zap, User, ChevronRight, Key, Smartphone, Users2 } from 'lucide-react';
import { format } from 'date-fns';
import Image from 'next/image';
import { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

const GLOBAL_RULES = [
    "No VPN, hacks, or mods allowed. Violations lead to permanent account bans.",
    "Teams must use registered UIDs only. Any discrepancy results in immediate DQ.",
    "Match results will be declared within 60 minutes of contest closure.",
    "Admin decisions regarding points and prize allocation are final and binding.",
    "Ensure stable internet connection; Skill Era is not responsible for hardware issues."
];

export default function ContestDetailPage() {
  const { contestId } = useParams() as { contestId: string };
  const { firestore, user } = useFirebase();
  const router = useRouter();

  const contestRef = useMemoFirebase(() => doc(firestore, 'contests', contestId), [firestore, contestId]);
  const { data: contest, isLoading: contestLoading } = useDoc<Contest>(contestRef);

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: appUser } = useDoc<AppUser>(userDocRef);

  const regsRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/registrations`) : null, [firestore, user]);
  const { data: registrations, isLoading: regsLoading } = useCollection<Registration>(regsRef);

  const userReg = useMemo(() => registrations?.find(r => r.contestId === contestId), [registrations, contestId]);

  const teamDocRef = useMemoFirebase(() => 
    (userReg?.teamId) ? doc(firestore, 'contests', contestId, 'teams', userReg.teamId) : null
  , [firestore, contestId, userReg?.teamId]);
  const { data: team, isLoading: teamLoading } = useDoc<Team>(teamDocRef);

  // Tactical Entry State - Governed strictly by status to allow late registration if match hasn't started combat
  const [isEntryLocked, setIsEntryLocked] = useState(false);

  useEffect(() => {
    if (!contest) return;
    const checkEntryStatus = () => {
        // Allow joining for 'upcoming' and 'live' (room shared but not playing)
        const lockedStatuses = ['ongoing', 'completed', 'cancelled'];
        setIsEntryLocked(lockedStatuses.includes(contest.status));
    };
    checkEntryStatus();
    const interval = setInterval(checkEntryStatus, 2000);
    return () => clearInterval(interval);
  }, [contest]);

  const isLoading = contestLoading || regsLoading || teamLoading;

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto w-full space-y-5 pb-12" aria-label="Loading match details">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <div className="space-y-1.5">
            <Skeleton className="h-5 w-40 rounded-md" />
            <Skeleton className="h-3 w-24 rounded-md" />
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <Skeleton className="aspect-[21/9] w-full rounded-none" />
          <div className="p-6 grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-5 w-48 rounded-md" />
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-32 w-full rounded-xl" />
            </div>
            <Skeleton className="h-52 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }
  if (!contest) return <div className="text-center p-16 text-muted-foreground">Match details not found.</div>;

  const isRegistered = userReg?.status === 'Registered';
  const isFull = contest.slotsFilled >= contest.totalSlots;
  const occupancyPercentage = Math.min(100, (contest.slotsFilled / contest.totalSlots) * 100);

  return (
    <div className="max-w-5xl mx-auto w-full space-y-5 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3">
        <Button asChild variant="outline" size="icon" className="h-10 w-10 rounded-xl border-border bg-card"><Link href={isRegistered ? "/my-registrations" : "/live-contests"}><ArrowLeft className="h-4 w-4" /></Link></Button>
        <div>
            <h1 className="text-xl sm:text-2xl font-headline font-bold tracking-tight text-foreground">Match Details</h1>
            <p className="text-xs text-muted-foreground font-mono">{contest.displayId || 'MT-XXXXXX'}</p>
        </div>
      </div>

      <Card className="overflow-hidden border-border bg-card rounded-2xl shadow-2xl">
        <div className="relative aspect-[21/9] w-full">
          <Image src={contest.image} alt={contest.name} fill className="object-cover opacity-60 grayscale-[0.3]" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row justify-between items-end gap-4">
            <div className="space-y-2">
                <h1 className="text-2xl sm:text-4xl font-headline font-black text-white italic uppercase tracking-tight drop-shadow-2xl">{contest.name}</h1>
                <div className="flex items-center gap-3">
                    <Badge className="rounded-full bg-primary text-primary-foreground font-black uppercase text-[10px] tracking-widest">{contest.status}</Badge>
                    <div className="flex items-center gap-1.5 text-white/80 text-[10px] font-bold uppercase tracking-widest">
                        <Clock className="h-3.5 w-3.5 text-primary" /> {format(contest.startTime.toDate(), 'PPP @ p')}
                    </div>
                </div>
            </div>
          </div>
        </div>

        <CardContent className="p-6 sm:p-8 space-y-10">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                {/* Tactical Occupancy Bar - Visible only to Registered Warriors */}
                {isRegistered && (
                    <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-500">
                        <div className="flex justify-between items-end">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                                <Users2 className="h-3.5 w-3.5" /> Deployment Occupancy
                            </h3>
                            <p className="text-[10px] font-black text-white/60">
                                {contest.slotsFilled} / {contest.totalSlots} Joined
                            </p>
                        </div>
                        <div className="relative h-2.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/10 p-0.5">
                            <Progress value={occupancyPercentage} className="h-full bg-primary shadow-[0_0_10px_rgba(34,197,94,0.5)] transition-all duration-1000" />
                        </div>
                        <p className="text-[8px] text-muted-foreground italic uppercase font-bold tracking-tighter opacity-40">Operational intel restricted to deployed units only.</p>
                    </div>
                )}

                {/* Credentials Section */}
                {isRegistered && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                            <Key className="h-4 w-4" /> Secure Credentials
                        </h3>
                        {contest.roomId ? (
                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 space-y-1 shadow-inner">
                                    <p className="text-[8px] font-black uppercase text-primary/60 tracking-widest">Room ID</p>
                                    <p className="text-lg font-mono font-black text-primary select-all">{contest.roomId}</p>
                                </div>
                                <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 space-y-1 shadow-inner">
                                    <p className="text-[8px] font-black uppercase text-primary/60 tracking-widest">Password</p>
                                    <p className="text-lg font-mono font-black text-primary select-all">{contest.roomPassword}</p>
                                </div>
                            </div>
                        ) : (
                            <div className="p-6 rounded-2xl bg-white/5 border border-dashed border-white/10 text-center">
                                <p className="text-xs text-muted-foreground italic">Credentials will be shared 15 minutes before the match start time.</p>
                            </div>
                        )}
                    </div>
                )}

                <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                        <ShieldAlert className="h-4 w-4" /> Match Intelligence
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed italic border-l-2 border-primary/20 pl-4 py-1">
                        {contest.description}
                    </p>
                </div>

                <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                        <Trophy className="h-4 w-4" /> Reward Protocols
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="p-4 rounded-2xl bg-black/20 border border-white/5 flex items-center gap-3">
                            <Zap className="h-5 w-5 text-primary" />
                            <div>
                                <p className="text-[10px] font-black text-primary uppercase tracking-tighter leading-none mb-1">Per Kill</p>
                                <p className="text-xl font-black">₹{contest.perKillPrize || 0}</p>
                            </div>
                        </div>
                        <div className="p-4 rounded-2xl bg-black/20 border border-white/5 flex items-center gap-3">
                            <Target className="h-5 w-5 text-accent" />
                            <div>
                                <p className="text-[10px] font-black text-accent uppercase tracking-tighter leading-none mb-1">Total Pool</p>
                                <p className="text-xl font-black">₹{contest.prize || 0}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-orange-500 flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4" /> Battle Protocols
                    </h3>
                    <div className="space-y-2.5">
                        {(contest.rules && contest.rules.length > 0 ? contest.rules : GLOBAL_RULES).map((rule, idx) => (
                            <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5 italic group hover:bg-white/[0.08] transition-all">
                                <ChevronRight className="h-3.5 w-3.5 text-orange-500 shrink-0 mt-0.5 group-hover:translate-x-1 transition-transform" />
                                <p className="text-[11px] text-muted-foreground leading-snug">{rule}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {isRegistered ? (
                    <div className="space-y-6">
                        <div className="p-6 rounded-3xl bg-primary/10 border border-primary/20 flex flex-col gap-4 shadow-xl">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center">
                                    <Users className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm font-black uppercase tracking-tight">Team: {team?.name}</p>
                                    <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">Tactical Roster</p>
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                {team?.members.map((m, i) => (
                                    <div key={i} className="flex justify-between items-center p-2 rounded-lg bg-black/40 border border-white/5 text-[10px]">
                                        <span className="font-bold text-white uppercase">{m.playerName}</span>
                                        <span className="text-muted-foreground opacity-40 font-mono">{m.playerId}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 flex flex-col items-center text-center gap-6 shadow-inner">
                            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                                <User className="h-10 w-10 text-primary" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-black uppercase tracking-tight">Deploy Warrior</h3>
                                <p className="text-xs text-muted-foreground italic leading-relaxed">
                                    {isEntryLocked 
                                      ? "This match has already commenced or registration is restricted by Arena Command."
                                      : isFull 
                                      ? "All tactical slots are occupied for this deployment."
                                      : "You are not currently logged into this arena. Deploy now to claim your share of the bounty."}
                                </p>
                            </div>
                        </div>
                        <Button 
                            asChild={!isEntryLocked && !isFull} 
                            disabled={isEntryLocked || isFull}
                            className="w-full h-16 rounded-2xl text-lg font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-95 group overflow-hidden"
                        >
                            {isEntryLocked || isFull ? (
                                <span>{isEntryLocked ? 'Entry Closed' : 'Arena Full'}</span>
                            ) : (
                                <Link href={`/contests/${contestId}/register-team`}>
                                    Join Battle (₹{contest.entryFee})
                                </Link>
                            )}
                        </Button>
                    </div>
                )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
