'use client';
import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Contest, Registration } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { ContestCard } from '@/components/contests/contest-card';
import { useState, useMemo } from 'react';
import { Separator } from '@/components/ui/separator';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Target } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const contestTypes: (Contest['type'] | 'All')[] = ['All', 'BGMI', 'Free Fire', 'COD', 'COC', 'Hackathon'];

export default function LiveContestsPage() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const [selectedType, setSelectedType] = useState<Contest['type'] | 'All'>('All');

  const contestsRef = useMemoFirebase(() => collection(firestore, 'contests'), [firestore]);
  const liveQuery = useMemoFirebase(() => query(contestsRef, where('status', 'in', ['upcoming', 'ongoing', 'live'])), [contestsRef]);
  const { data: liveContests, isLoading: contestsLoading } = useCollection<Contest>(liveQuery);

  const registrationsRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/registrations`) : null, [firestore, user]);
  const { data: registrations, isLoading: registrationsLoading } = useCollection<Registration>(registrationsRef);

  const registrationStatusMap = useMemo(() => {
    const map = new Map<string, Registration['status']>();
    registrations?.forEach(reg => {
        map.set(reg.contestId, reg.status);
    });
    return map;
  }, [registrations]);

  const isLoading = contestsLoading || registrationsLoading;

  const { premiumContests, normalContests } = useMemo(() => {
    if (!liveContests) return { premiumContests: [], normalContests: [] };

    const filterByType = (contests: Contest[]) => {
        if (selectedType === 'All') return contests;
        return contests.filter(c => c.type === selectedType);
    }
    
    const premium = liveContests.filter(c => c.matchType === 'premium');
    const normal = liveContests.filter(c => c.matchType !== 'premium');

    return {
        premiumContests: filterByType(premium),
        normalContests: filterByType(normal)
    };
  }, [liveContests, selectedType]);

  const hasAnyLiveContests = liveContests && liveContests.length > 0;
  const hasFilteredResults = premiumContests.length > 0 || normalContests.length > 0;

  return (
    <div className="space-y-3 max-w-5xl md:max-w-full mx-auto px-1 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-0.5 px-1 pt-2">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Live Arena</h1>
        <p className="text-xs text-muted-foreground/50">Join an active match</p>
      </div>

       {isLoading && (
        <div className="space-y-4 px-1">
            <div className="flex gap-1.5">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-7 w-16 rounded-lg" />)}
            </div>
            <div className="grid grid-cols-2 gap-2">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-[16/10] w-full rounded-xl" />)}
            </div>
        </div>
      )}

      {!isLoading && hasAnyLiveContests ? (
        <div className="space-y-4">
            <div className="px-1">
                <ScrollArea className="w-full whitespace-nowrap pb-1.5">
                    <div className="flex gap-1.5">
                        {contestTypes.map((type) => (
                            <button
                                key={type}
                                onClick={() => setSelectedType(type)}
                                className={cn(
                                    "capitalize rounded-lg px-3 h-7 text-[8px] font-black tracking-widest transition-all border",
                                    selectedType === type 
                                        ? "bg-primary text-primary-foreground border-primary shadow-md" 
                                        : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10"
                                )}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                    <ScrollBar orientation="horizontal" className="hidden" />
                </ScrollArea>
            </div>
            
            {hasFilteredResults ? (
                <div className="space-y-6 px-1">
                    {premiumContests.length > 0 && (
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 px-1">
                                <div className="h-1 w-1 rounded-full bg-accent" />
                                <h2 className="text-[8px] font-black uppercase tracking-widest text-accent">Premium Matches</h2>
                                <Separator className="flex-1 bg-accent/10" />
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                                {premiumContests.map((contest) => (
                                    <ContestCard
                                        key={contest.id}
                                        contest={contest}
                                        isRegistered={registrationStatusMap.has(contest.id)}
                                        registrationStatus={registrationStatusMap.get(contest.id)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                    
                    {normalContests.length > 0 && (
                         <div className="space-y-2">
                            <div className="flex items-center gap-2 px-1">
                                <div className="h-1 w-1 rounded-full bg-primary" />
                                <h2 className="text-[8px] font-black uppercase tracking-widest text-primary">Standard Arena</h2>
                                <Separator className="flex-1 bg-primary/10" />
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                                {normalContests.map((contest) => (
                                    <ContestCard
                                        key={contest.id}
                                        contest={contest}
                                        isRegistered={registrationStatusMap.has(contest.id)}
                                        registrationStatus={registrationStatusMap.get(contest.id)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="mx-1 py-20 rounded-2xl border-2 border-dashed border-white/5 bg-white/[0.02] flex flex-col items-center justify-center text-center px-6">
                    <Target className="h-6 w-6 text-muted-foreground/20 mb-2" />
                    <h3 className="text-xs font-black uppercase">No Matches Found</h3>
                    <p className="mt-1 text-[9px] text-muted-foreground italic">Try selecting a different category.</p>
                </div>
            )}
        </div>
      ) : (
         !isLoading && (
            <div className="mx-1 py-32 rounded-[2rem] border-2 border-dashed border-white/5 bg-card/20 flex flex-col items-center justify-center text-center px-6">
                <h3 className="text-sm font-black uppercase italic tracking-widest text-white">Arena Standby</h3>
                <p className="mt-1 text-[10px] text-muted-foreground italic">Awaiting new match deployments.</p>
                <Button asChild variant="outline" size="sm" className="mt-6 rounded-full border-primary/30 text-primary">
                    <Link href="/dashboard">Return to Dashboard</Link>
                </Button>
            </div>
         )
      )}
    </div>
  );
}

