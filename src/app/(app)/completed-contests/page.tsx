'use client';

import { useCollection, useFirebase, useMemoFirebase, useUser } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, History, ExternalLink, Gamepad2, Trophy, XCircle } from 'lucide-react';
import { Icons } from '@/components/icons';
import { collection, query, where, getDocs } from 'firebase/firestore';
import type { Contest, Registration } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useMemo, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

function CompletedContestCard({ contest, userRegistered }: { contest: Contest; userRegistered: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const isCancelled = contest.status === 'cancelled';

  const isValidUrl = (url: string | null | undefined): boolean => {
    if (!url) return false;
    try {
      new URL(url);
      return true;
    } catch {
      return url?.startsWith('/') || url?.startsWith('data:') || false;
    }
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card
        className={cn(
          'flex flex-col overflow-hidden h-full border-border bg-card transition-colors rounded-2xl',
          isOpen && 'border-primary/40',
          isCancelled && 'border-destructive/30'
        )}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A1220]">
          {isValidUrl(contest.image) ? (
            <Image
              src={contest.image}
              alt={contest.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover opacity-75"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Gamepad2 className="h-7 w-7 text-muted-foreground" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1928] via-transparent to-transparent" />
          <div className="absolute top-2.5 right-2.5 p-1.5 bg-[#050914]/80 backdrop-blur-md rounded-lg border border-white/10">
            <Icons.GameType type={contest.type} />
          </div>
          <div className="absolute bottom-2.5 left-2.5">
            <Badge variant={isCancelled ? 'destructive' : 'secondary'} className="text-[10px] uppercase tracking-wider">
              {isCancelled ? 'Cancelled' : 'Completed'}
            </Badge>
          </div>
        </div>

        <CardHeader className="p-2.5 sm:p-4 pb-1 sm:pb-2 flex flex-row items-center justify-between gap-1.5 space-y-0">
          <CardTitle className="text-xs sm:text-sm md:text-base font-bold line-clamp-1 text-foreground">
            {contest.name}
          </CardTitle>
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg shrink-0"
              aria-label={isOpen ? 'Hide details' : 'Show details'}
            >
              <ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
            </Button>
          </CollapsibleTrigger>
        </CardHeader>

        <CardContent className="flex-grow p-2.5 sm:p-4 pt-0.5 sm:pt-1">
          <div className="flex justify-between items-center bg-[#0A1220] px-2 py-1.5 sm:px-3 sm:py-2.5 rounded-lg sm:rounded-xl border border-border gap-1">
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] sm:text-[11px] text-muted-foreground">Pool</span>
              <span className="text-xs sm:text-sm font-bold text-primary tabular-nums truncate">₹{contest.prize}</span>
            </div>
            <div className="text-right flex flex-col shrink-0">
              <span className="text-[9px] sm:text-[11px] text-muted-foreground">Status</span>
              <span className={cn('text-[10px] sm:text-xs font-semibold', isCancelled ? 'text-[#FCA5A5]' : 'text-foreground')}>
                {isCancelled ? 'Refunded' : 'Done'}
              </span>
            </div>
          </div>
        </CardContent>

        <CollapsibleContent>
          <CardContent className="p-4 pt-3 border-t border-border bg-[#0A1220]/60">
            {isCancelled ? (
              <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/25 flex items-center gap-2 text-xs text-[#FCA5A5] font-medium">
                <XCircle className="h-4 w-4 shrink-0" />
                <span>Match cancelled — entry fees refunded.</span>
              </div>
            ) : userRegistered ? (
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-primary/10 border border-primary/25 flex items-center gap-2 text-xs text-primary font-medium">
                  <Trophy className="h-4 w-4 shrink-0" />
                  <span>You participated in this match.</span>
                </div>
                <Button asChild size="sm" className="w-full h-9">
                  <Link href="/my-winnings">
                    View Rewards <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground text-center py-2">
                You did not join this match.
              </p>
            )}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

export default function CompletedContestsPage() {
  const { firestore } = useFirebase();
  const { user } = useUser();

  const [completedContests, setCompletedContests] = useState<Contest[] | null>(null);
  const [contestsLoading, setContestsLoading] = useState(true);

  useEffect(() => {
    const fetchCompletedContests = async () => {
      if (!firestore) return;
      setContestsLoading(true);
      try {
        const contestsRef = collection(firestore, 'contests');
        const q = query(contestsRef, where('status', 'in', ['completed', 'cancelled']));
        const querySnapshot = await getDocs(q);
        const contestsData = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Contest[];
        setCompletedContests(
          contestsData.sort((a, b) => (b.startTime?.toMillis() || 0) - (a.startTime?.toMillis() || 0))
        );
      } catch (error) {
        console.error('Failed to fetch completed contests', error);
      } finally {
        setContestsLoading(false);
      }
    };
    fetchCompletedContests();
  }, [firestore]);

  const registrationsRef = useMemoFirebase(
    () => (user ? collection(firestore, `users/${user.uid}/registrations`) : null),
    [firestore, user]
  );
  const { data: registrations, isLoading: registrationsLoading } =
    useCollection<Registration>(registrationsRef);

  const registeredContestIds = useMemo(() => {
    if (!registrations) return new Set();
    return new Set(registrations.map((reg) => reg.contestId));
  }, [registrations]);

  const isLoadingData = contestsLoading || registrationsLoading;

  return (
    <div className="space-y-5 w-full animate-in fade-in slide-in-from-bottom-3 duration-500">
      <div className="space-y-1">
        <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Match History
        </h1>
        <p className="text-sm text-muted-foreground">Completed and archived tournament records</p>
      </div>

      {isLoadingData && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-48 sm:h-64 w-full rounded-2xl" />
          ))}
        </div>
      )}

      {!isLoadingData && completedContests && completedContests.length > 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {completedContests.map((contest) => (
            <CompletedContestCard
              key={contest.id}
              contest={contest}
              userRegistered={registeredContestIds.has(contest.id)}
            />
          ))}
        </div>
      ) : (
        !isLoadingData && (
          <div className="py-20 rounded-2xl border border-dashed border-border bg-card/50 flex flex-col items-center justify-center text-center px-6 gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A1220] border border-border">
              <History className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-foreground">No match history yet</h2>
              <p className="text-sm text-muted-foreground">
                Completed tournaments will appear here automatically.
              </p>
            </div>
          </div>
        )
      )}
    </div>
  );
}
