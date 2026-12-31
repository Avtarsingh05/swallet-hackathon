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
import { Target, Swords } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const contestTypes: (Contest['type'] | 'All')[] = ['All', 'BGMI', 'Free Fire', 'COD', 'COC', 'Hackathon'];

export default function LiveContestsPage() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const [selectedType, setSelectedType] = useState<Contest['type'] | 'All'>('All');

  const contestsRef = useMemoFirebase(() => collection(firestore, 'contests'), [firestore]);
  const liveQuery = useMemoFirebase(
    () => query(contestsRef, where('status', 'in', ['upcoming', 'ongoing', 'live'])),
    [contestsRef]
  );
  const { data: liveContests, isLoading: contestsLoading } = useCollection<Contest>(liveQuery);

  const registrationsRef = useMemoFirebase(
    () => (user ? collection(firestore, `users/${user.uid}/registrations`) : null),
    [firestore, user]
  );
  const { data: registrations, isLoading: registrationsLoading } =
    useCollection<Registration>(registrationsRef);

  const registrationStatusMap = useMemo(() => {
    const map = new Map<string, Registration['status']>();
    registrations?.forEach((reg) => {
      map.set(reg.contestId, reg.status);
    });
    return map;
  }, [registrations]);

  const isLoading = contestsLoading || registrationsLoading;

  const { premiumContests, normalContests } = useMemo(() => {
    if (!liveContests) return { premiumContests: [], normalContests: [] };

    const filterByType = (contests: Contest[]) => {
      if (selectedType === 'All') return contests;
      return contests.filter((c) => c.type === selectedType);
    };

    const premium = liveContests.filter((c) => c.matchType === 'premium');
    const normal = liveContests.filter((c) => c.matchType !== 'premium');

    return {
      premiumContests: filterByType(premium),
      normalContests: filterByType(normal),
    };
  }, [liveContests, selectedType]);

  const hasAnyLiveContests = liveContests && liveContests.length > 0;
  const hasFilteredResults = premiumContests.length > 0 || normalContests.length > 0;

  return (
    <div className="space-y-5 w-full animate-in fade-in slide-in-from-bottom-3 duration-500">
      <div className="space-y-1">
        <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Live Arena
        </h1>
        <p className="text-sm text-muted-foreground">Browse and join active SkillEra tournaments</p>
      </div>

      {isLoading && (
        <div className="space-y-4">
          <div className="flex gap-2 overflow-hidden">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-9 w-20 rounded-xl shrink-0" />
            ))}
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-56 sm:h-72 w-full rounded-2xl" />
            ))}
          </div>
        </div>
      )}

      {!isLoading && hasAnyLiveContests ? (
        <div className="space-y-6">
          <ScrollArea className="w-full whitespace-nowrap pb-2">
            <div className="flex gap-2">
              {contestTypes.map((type) => {
                const isSelected = selectedType === type;
                return (
                  <button
                    type="button"
                    key={type}
                    onClick={() => setSelectedType(type)}
                    className={cn(
                      'rounded-xl px-4 h-9 text-xs font-semibold transition-all border shrink-0',
                      isSelected
                        ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                        : 'bg-card border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
                    )}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
            <ScrollBar orientation="horizontal" className="hidden" />
          </ScrollArea>

          {hasFilteredResults ? (
            <div className="space-y-8">
              {premiumContests.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-accent shrink-0" />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-accent shrink-0">
                      Premium Matches
                    </h2>
                    <Separator className="flex-1 bg-border" />
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
                    {premiumContests.map((contest) => (
                      <ContestCard
                        key={contest.id}
                        contest={contest}
                        isRegistered={registrationStatusMap.has(contest.id)}
                        registrationStatus={registrationStatusMap.get(contest.id)}
                      />
                    ))}
                  </div>
                </section>
              )}

              {normalContests.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-primary shrink-0">
                      Standard Arena
                    </h2>
                    <Separator className="flex-1 bg-border" />
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
                    {normalContests.map((contest) => (
                      <ContestCard
                        key={contest.id}
                        contest={contest}
                        isRegistered={registrationStatusMap.has(contest.id)}
                        registrationStatus={registrationStatusMap.get(contest.id)}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          ) : (
            <div className="py-20 rounded-2xl border border-dashed border-border bg-card/50 flex flex-col items-center justify-center text-center px-6 gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A1220] border border-border">
                <Target className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-foreground">No matches in {selectedType}</h3>
                <p className="text-sm text-muted-foreground">Try selecting another game category.</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setSelectedType('All')}>
                Show all games
              </Button>
            </div>
          )}
        </div>
      ) : (
        !isLoading && (
          <div className="py-24 rounded-2xl border border-dashed border-border bg-card/50 flex flex-col items-center justify-center text-center px-6 gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
              <Swords className="h-6 w-6 text-primary" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-foreground">No live tournaments right now</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                New matches are posted regularly. Check back soon or return to your dashboard.
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="mt-2">
              <Link href="/dashboard">Return to Dashboard</Link>
            </Button>
          </div>
        )
      )}
    </div>
  );
}
