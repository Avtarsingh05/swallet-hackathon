'use client';

import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Loader2, ShieldAlert, Zap, Gamepad2, Trophy, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import type { Contest, Registration, Winning } from '@/lib/types';
import { collection } from 'firebase/firestore';
import { Suspense, useMemo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { PaymentStatusHandler } from './payment-status';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import Image from 'next/image';

const getStatusStyles = (status: Registration['status']) => {
    switch (status) {
        case 'Registered': return 'bg-primary/20 text-primary border-primary/30';
        case 'Pending Approval':
        case 'Pending Payment': return 'bg-orange-500/20 text-orange-500 border-orange-500/30';
        case 'Rejected':
        case 'Cancelled': return 'bg-destructive/20 text-destructive border-destructive/30';
        default: return 'bg-muted text-muted-foreground border-white/10';
    }
};

function RegistrationCard({ registration, contest, winning }: { registration: Registration; contest: Contest; winning?: Winning }) {
    const startTime = contest.startTime.toDate();
    
    let badgeText = registration.status;
    let badgeStyle = getStatusStyles(registration.status);

    if (contest.status === 'completed') {
        if (winning) {
            badgeText = `Won ${winning.position}`;
            badgeStyle = 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
        } else {
            badgeText = 'Ended';
            badgeStyle = 'bg-muted/80 text-muted-foreground border-white/10';
        }
    }

    return (
        <Link href={`/contests/${contest.id}`} className="block h-full group">
            <Card className={cn(
                "flex flex-col overflow-hidden h-full border-white/5 bg-card/40 backdrop-blur-xl transition-all duration-500 hover:border-primary/30 rounded-2xl shadow-lg"
            )}>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted/20">
                    {contest.image ? (
                        <Image
                            src={contest.image}
                            alt={contest.name}
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-80"
                        />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Gamepad2 className="h-5 w-5 text-muted-foreground/20" />
                        </div>
                    )}
                    
                    <div className="absolute top-2 right-2">
                        <Badge variant="outline" className={cn("text-[8px] font-black uppercase px-2 h-5 border leading-none tracking-widest", badgeStyle)}>
                            {badgeText}
                        </Badge>
                    </div>
                    
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80" />
                    
                    <div className="absolute bottom-2 left-2 flex gap-1">
                        <Badge className={cn(
                            "text-[7px] font-black uppercase px-1.5 py-0.5 rounded border border-white/10",
                            contest.matchType === 'premium' ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"
                        )}>
                            {contest.matchType === 'premium' ? 'PRM' : 'STD'}
                        </Badge>
                    </div>
                </div>

                <CardHeader className="p-3 pb-1 space-y-0.5">
                    <CardTitle className="text-sm font-semibold text-white/90 line-clamp-1 group-hover:text-primary transition-colors">
                        {contest.name}
                    </CardTitle>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground/50">
                        <Clock className="h-3 w-3 text-primary/60" />
                        <span>{format(startTime, 'MMM d · h:mm a')}</span>
                    </div>
                </CardHeader>

                <CardContent className="flex-grow p-3 pt-1.5 space-y-2">
                    <div className="flex items-center justify-between bg-black/30 p-2.5 rounded-xl border border-white/5">
                        <div className="flex flex-col gap-0">
                            <span className={cn("text-[10px] font-medium", contest.status === 'completed' && winning ? "text-yellow-500/60" : "text-muted-foreground/50")}>
                                {contest.status === 'completed' && winning ? 'Prize won' : 'Prize pool'}
                            </span>
                            <span className={cn("text-sm font-bold", contest.status === 'completed' && winning ? "text-yellow-500" : "text-primary")}>
                                ₹{contest.status === 'completed' && winning ? winning.amount : contest.prize}
                            </span>
                        </div>
                        {registration.status === 'Registered' && contest.roomId && (
                            <div className="flex items-center gap-1.5 bg-primary/10 px-2 py-1 rounded-lg border border-primary/20">
                                <Zap className="h-2.5 w-2.5 text-primary fill-current" />
                                <span className="text-[9px] font-semibold text-primary">Ready</span>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}

function MyRegistrationsContent() {
    const { firestore } = useFirebase();
    const { user } = useUser();

    const registrationsRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/registrations`) : null, [firestore, user]);
    const { data: registrations, isLoading: registrationsLoading } = useCollection<Registration>(registrationsRef);

    const contestsRef = useMemoFirebase(() => collection(firestore, 'contests'), [firestore]);
    const { data: allContests, isLoading: contestsLoading } = useCollection<Contest>(contestsRef);

    const winningsRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/winnings`) : null, [firestore, user]);
    const { data: winnings, isLoading: winningsLoading } = useCollection<Winning>(winningsRef);

    const isLoading = registrationsLoading || contestsLoading || winningsLoading;

    const userMatches = useMemo(() => {
        if (!registrations || !allContests) return [];
        const contestMap = new Map(allContests.map(c => [c.id, c]));
        const winningsMap = new Map((winnings || []).map(w => [w.contestId, w]));
        
        return registrations
            .filter(reg => {
                const contest = contestMap.get(reg.contestId);
                return contest && contest.status !== 'cancelled'; // Keep completed contests
            })
            .map(reg => ({
                registration: reg,
                contest: contestMap.get(reg.contestId)!,
                winning: winningsMap.get(reg.contestId)
            }))
            .sort((a, b) => {
                const getStatusWeight = (status: string) => {
                    if (status === 'live' || status === 'ongoing') return 1;
                    if (status === 'upcoming') return 2;
                    if (status === 'completed') return 3;
                    return 4;
                };
                const weightA = getStatusWeight(a.contest.status);
                const weightB = getStatusWeight(b.contest.status);
                
                if (weightA !== weightB) return weightA - weightB;
                
                // If same status, sort by start time descending (most recent first)
                return b.contest.startTime.toMillis() - a.contest.startTime.toMillis();
            });
    }, [registrations, allContests, winnings]);

  return (
    <div className="space-y-4 max-w-5xl md:max-w-full mx-auto px-1.5 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
       <div className="space-y-0.5 px-1 pt-2">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">My Matches</h1>
        <p className="text-xs text-muted-foreground/50">Your registered contests</p>
      </div>

      <PaymentStatusHandler />

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 px-1.5">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-[16/10] w-full rounded-2xl bg-white/5" />)}
        </div>
      ) : userMatches.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 px-1.5">
          {userMatches.map(({ registration, contest, winning }) => (
            <div key={registration.id}>
                <RegistrationCard registration={registration} contest={contest} winning={winning} />
            </div>
          ))}
        </div>
      ) : (
        !isLoading && (
            <div className="mx-1.5 py-24 rounded-2xl border border-dashed border-white/8 flex flex-col items-center justify-center text-center px-8 gap-3">
                <Gamepad2 className="h-10 w-10 text-muted-foreground/15" />
                <div className="space-y-1">
                    <p className="text-sm font-semibold text-muted-foreground/50">No matches yet</p>
                    <p className="text-xs text-muted-foreground/30">Browse the Live Arena to join a contest</p>
                </div>
                <Button asChild variant="outline" size="sm" className="mt-2 rounded-xl border-primary/30 text-primary text-xs font-medium h-9 px-5">
                    <Link href="/live-contests">Browse contests</Link>
                </Button>
            </div>
        )
      )}
    </div>
  )
}

export default function MyRegistrationsPage() {
    return (
        <Suspense fallback={<div className="flex h-screen w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
            <MyRegistrationsContent />
        </Suspense>
    );
}
