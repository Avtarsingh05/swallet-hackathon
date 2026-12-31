'use client';

import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Zap, Gamepad2, Trophy, History, ChevronRight } from 'lucide-react';
import { BattlesGridSkeleton } from '@/components/layout/loading-skeletons';
import { format } from 'date-fns';
import type { Contest, Registration, Winning } from '@/lib/types';
import { collection } from 'firebase/firestore';
import { Suspense, useMemo, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { PaymentStatusHandler } from './payment-status';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

const getStatusVariant = (status: Registration['status']): 'success' | 'warning' | 'destructive' | 'secondary' => {
  switch (status) {
    case 'Registered':
      return 'success';
    case 'Pending Approval':
    case 'Pending Payment':
      return 'warning';
    case 'Rejected':
    case 'Cancelled':
      return 'destructive';
    default:
      return 'secondary';
  }
};

function RegistrationCard({
  registration,
  contest,
  winning,
}: {
  registration: Registration;
  contest: Contest;
  winning?: Winning;
}) {
  const startTime = contest.startTime.toDate();

  let badgeText: string = registration.status;
  let badgeVariant = getStatusVariant(registration.status);

  if (contest.status === 'completed') {
    if (winning) {
      badgeText = `Won ${winning.position}`;
      badgeVariant = 'warning';
    } else {
      badgeText = 'Completed';
      badgeVariant = 'secondary';
    }
  }

  return (
    <Link href={`/contests/${contest.id}`} className="block h-full group">
      <Card className="flex flex-col overflow-hidden h-full border-border bg-card hover:border-primary/40 transition-all duration-200 rounded-2xl">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A1220]">
          {contest.image ? (
            <Image
              src={contest.image}
              alt={contest.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#0E1928] to-[#050914]">
              <Gamepad2 className="h-7 w-7 text-primary/60" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1928] via-transparent to-[#050914]/30" />

          <div className="absolute top-2.5 right-2.5">
            <Badge variant={badgeVariant} className="text-[11px] font-semibold backdrop-blur-md">
              {badgeText}
            </Badge>
          </div>

          <div className="absolute bottom-2.5 left-2.5">
            <Badge
              variant={contest.matchType === 'premium' ? 'info' : 'success'}
              className="text-[10px] uppercase tracking-wider"
            >
              {contest.matchType === 'premium' ? 'Premium' : 'Standard'}
            </Badge>
          </div>
        </div>

        <CardHeader className="p-2.5 sm:p-4 pb-1 sm:pb-2 space-y-1">
          <CardTitle className="text-xs sm:text-sm md:text-base font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {contest.name}
          </CardTitle>
          <div className="flex items-center gap-1 text-[11px] sm:text-xs text-muted-foreground truncate">
            <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-primary shrink-0" />
            <span className="truncate">{format(startTime, 'MMM d · h:mm a')}</span>
          </div>
        </CardHeader>

        <CardContent className="flex-grow p-2.5 sm:p-4 pt-1 sm:pt-2">
          <div className="flex items-center justify-between gap-1.5 bg-[#0A1220] p-2 sm:p-3 rounded-lg sm:rounded-xl border border-border">
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] sm:text-[11px] font-medium text-muted-foreground">
                {contest.status === 'completed' && winning ? 'Prize won' : 'Prize'}
              </span>
              <span
                className={cn(
                  'text-xs sm:text-base font-bold tabular-nums truncate',
                  contest.status === 'completed' && winning ? 'text-warning' : 'text-primary'
                )}
              >
                ₹{contest.status === 'completed' && winning ? winning.amount : contest.prize}
              </span>
            </div>
            {registration.status === 'Registered' && contest.roomId && (
              <Badge variant="success" className="text-[9px] sm:text-[11px] px-1.5 sm:px-2.5 shrink-0">
                <Zap className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-current" /> Ready
              </Badge>
            )}
            {contest.status === 'completed' && winning && (
              <Trophy className="h-4 w-4 sm:h-5 sm:w-5 text-warning shrink-0" />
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

  const registrationsRef = useMemoFirebase(
    () => (user ? collection(firestore, `users/${user.uid}/registrations`) : null),
    [firestore, user]
  );
  const { data: registrations, isLoading: registrationsLoading } =
    useCollection<Registration>(registrationsRef);

  const contestsRef = useMemoFirebase(() => collection(firestore, 'contests'), [firestore]);
  const { data: allContests, isLoading: contestsLoading } = useCollection<Contest>(contestsRef);

  const winningsRef = useMemoFirebase(
    () => (user ? collection(firestore, `users/${user.uid}/winnings`) : null),
    [firestore, user]
  );
  const { data: winnings, isLoading: winningsLoading } = useCollection<Winning>(winningsRef);

  const [historyOpen, setHistoryOpen] = useState(false);

  const isLoading = registrationsLoading || contestsLoading || winningsLoading;

  const { activeMatches, pastMatches } = useMemo(() => {
    if (!registrations || !allContests) return { activeMatches: [], pastMatches: [] };
    const contestMap = new Map(allContests.map((c) => [c.id, c]));
    const winningsMap = new Map((winnings || []).map((w) => [w.contestId, w]));

    const mapped = registrations
      .filter((reg) => contestMap.has(reg.contestId))
      .map((reg) => ({
        registration: reg,
        contest: contestMap.get(reg.contestId)!,
        winning: winningsMap.get(reg.contestId),
      }));

    const active = mapped
      .filter(({ contest }) => contest.status === 'live' || contest.status === 'ongoing' || contest.status === 'upcoming')
      .sort((a, b) => {
        const getWeight = (status: string) => (status === 'live' || status === 'ongoing' ? 1 : 2);
        const wA = getWeight(a.contest.status);
        const wB = getWeight(b.contest.status);
        if (wA !== wB) return wA - wB;
        return b.contest.startTime.toMillis() - a.contest.startTime.toMillis();
      });

    const past = mapped
      .filter(({ contest }) => contest.status === 'completed' || contest.status === 'cancelled')
      .sort((a, b) => b.contest.startTime.toMillis() - a.contest.startTime.toMillis());

    return { activeMatches: active, pastMatches: past };
  }, [registrations, allContests, winnings]);

  return (
    <div className="space-y-5 w-full animate-in fade-in slide-in-from-bottom-3 duration-500">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            My Battles
          </h1>
          <p className="text-sm text-muted-foreground">Track your active matches and room details</p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setHistoryOpen(true)}
          title="Past Battles"
          aria-label="Open past battles history"
          className="relative h-9 w-9 rounded-xl border-border bg-card hover:border-primary/40 hover:text-primary shrink-0 mt-0.5"
        >
          <History className="h-4 w-4" />
          {pastMatches.length > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground leading-none">
              {pastMatches.length > 9 ? '9+' : pastMatches.length}
            </span>
          )}
        </Button>
      </div>

      <PaymentStatusHandler />

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-52 sm:h-72 w-full rounded-2xl" />
          ))}
        </div>
      ) : activeMatches.length > 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {activeMatches.map(({ registration, contest, winning }) => (
            <RegistrationCard
              key={registration.id}
              registration={registration}
              contest={contest}
              winning={winning}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 sm:py-20 rounded-2xl border border-dashed border-border bg-card/50 flex flex-col items-center justify-center text-center px-6 gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
            <Gamepad2 className="h-6 w-6 text-primary" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-foreground">No active battles</h2>
            <p className="text-sm text-muted-foreground max-w-sm">
              {pastMatches.length > 0
                ? 'Your completed matches are saved under the history icon above.'
                : 'Explore active tournaments in the Live Arena to join your first match.'}
            </p>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Button asChild variant="neon" size="sm">
              <Link href="/live-contests">Explore Arena</Link>
            </Button>
            {pastMatches.length > 0 && (
              <Button variant="outline" size="sm" onClick={() => setHistoryOpen(true)}>
                <History className="h-4 w-4" /> Past Battles
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Past Joined Battles Dialog */}
      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-md bg-[#121F30] border-border rounded-2xl p-0 overflow-hidden">
          <DialogHeader className="p-5 pb-3 border-b border-border bg-[#0A1220] text-left">
            <DialogTitle className="font-headline text-base font-bold text-foreground flex items-center gap-2">
              <History className="h-4 w-4 text-primary" /> Past Battles
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Completed and cancelled matches you joined
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[60svh]">
            <div className="p-4 space-y-2.5">
              {pastMatches.length > 0 ? (
                pastMatches.map(({ registration, contest, winning }) => {
                  const isCancelled = contest.status === 'cancelled';
                  const startTime = contest.startTime.toDate();
                  return (
                    <Link
                      key={registration.id}
                      href={`/contests/${contest.id}`}
                      onClick={() => setHistoryOpen(false)}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-border bg-[#0A1220] hover:border-primary/40 transition-colors group"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-bold text-foreground truncate group-hover:text-primary transition-colors">
                          {contest.name}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] text-muted-foreground">
                            {format(startTime, 'MMM d, yyyy')}
                          </span>
                          {isCancelled ? (
                            <Badge variant="destructive" className="text-[10px] px-2 py-0">
                              Cancelled
                            </Badge>
                          ) : winning ? (
                            <Badge variant="warning" className="text-[10px] px-2 py-0">
                              Won {winning.position} · ₹{winning.amount}
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="text-[10px] px-2 py-0">
                              Completed
                            </Badge>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#718096] group-hover:text-primary shrink-0" />
                    </Link>
                  );
                })
              ) : (
                <div className="py-12 text-center flex flex-col items-center gap-2">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0A1220] border border-border text-muted-foreground">
                    <History className="h-5 w-5" />
                  </span>
                  <p className="text-sm font-semibold text-foreground">No past battles yet</p>
                  <p className="text-xs text-muted-foreground">
                    Matches you join will appear here once completed.
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function MyRegistrationsPage() {
  return (
    <Suspense fallback={<BattlesGridSkeleton />}>
      <MyRegistrationsContent />
    </Suspense>
  );
}
