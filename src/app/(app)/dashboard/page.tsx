'use client';

import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import {
  Trophy,
  Flame,
  History,
  ListChecks,
  Wallet,
  ShoppingBag,
  Clock,
  ShieldCheck,
  ChevronRight,
  BadgeCheck,
  AlertCircle,
  Swords,
} from 'lucide-react';
import { DashboardContentSkeleton } from '@/components/layout/loading-skeletons';
import { useDoc, useFirebase, useUser, useMemoFirebase, useCollection } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import type { AppUser, Registration, HUDSettings, Winning } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdmin } from '@/hooks/use-admin';
import { NotificationStrip } from '@/components/dashboard/notification-strip';
import { MediaBanner } from '@/components/dashboard/media-banner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useMemo, Suspense } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';

// Unified SkillEra Quick Access — Wallet & Shop only
const PRIMARY_ACTIONS = [
  {
    title: 'Wallet',
    subtitle: 'Balance & credits',
    href: '/wallet',
    icon: Wallet,
    featured: true,
  },
  {
    title: 'Shop',
    subtitle: 'Redeem rewards',
    href: '/shop',
    icon: ShoppingBag,
    featured: false,
  },
];

function DashboardContent() {
  const { firestore } = useFirebase();
  const { user, isUserLoading } = useUser();
  const { isAdmin, isAdminLoading } = useAdmin();

  const canFetch = !!(user && !isUserLoading && firestore);

  const userDocRef = useMemoFirebase(
    () => (canFetch ? doc(firestore, 'users', user.uid) : null),
    [firestore, user, canFetch]
  );
  const { data: appUser, isLoading: isAppUserLoading } = useDoc<AppUser>(userDocRef);

  const contestsRef = useMemoFirebase(
    () => (canFetch ? collection(firestore, 'contests') : null),
    [firestore, canFetch]
  );
  const { data: allContests, isLoading: contestsLoading } = useCollection<any>(contestsRef);

  const hudSettingsRef = useMemoFirebase(
    () => (canFetch ? doc(firestore, 'settings', 'hud') : null),
    [firestore, canFetch]
  );
  const { data: hudSettings } = useDoc<HUDSettings>(hudSettingsRef);

  const registrationsRef = useMemoFirebase(
    () => (canFetch ? collection(firestore, `users/${user.uid}/registrations`) : null),
    [firestore, user, canFetch]
  );
  const { data: registrations, isLoading: registrationsLoading } =
    useCollection<Registration>(registrationsRef);

  const winningsRef = useMemoFirebase(
    () => (canFetch ? collection(firestore, `users/${user.uid}/winnings`) : null),
    [firestore, user, canFetch]
  );
  const { data: winnings, isLoading: winningsLoading } = useCollection<Winning>(winningsRef);

  const isLoading =
    isUserLoading ||
    isAppUserLoading ||
    isAdminLoading ||
    registrationsLoading ||
    contestsLoading ||
    winningsLoading;

  const walletBalance = appUser?.walletBalance ?? 0;
  const isVerified = !!user?.emailVerified;

  const { totalBattles, completedBattles } = useMemo(() => {
    if (!registrations || !allContests) return { totalBattles: 0, completedBattles: 0 };
    const contestMap = new Map(allContests.map((c: any) => [c.id, c]));
    let total = 0;
    let completed = 0;
    for (const r of registrations) {
      const c = contestMap.get(r.contestId);
      if (c) {
        total += 1;
        if (c.status === 'completed') completed += 1;
      }
    }
    return { totalBattles: total, completedBattles: completed };
  }, [registrations, allContests]);

  const winsCount = winnings?.length ?? 0;

  const nextMatchAlert = useMemo(() => {
    if (hudSettings?.isBattleAlertEnabled === false) return null;
    if (!registrations || !allContests) return null;
    const registeredIds = new Set(registrations.map((r) => r.contestId));
    const userContests = allContests.filter(
      (c: any) =>
        registeredIds.has(c.id) &&
        (c.status === 'upcoming' || c.status === 'ongoing' || c.status === 'live')
    );
    if (userContests.length === 0) return null;
    const sorted = userContests.sort(
      (a: any, b: any) => a.startTime.toMillis() - b.startTime.toMillis()
    );
    const target = sorted[0];
    const startTime = target.startTime.toDate();
    const now = new Date();
    const diffHours = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (target.status !== 'live' && (diffHours < -2 || diffHours > 24)) return null;
    return {
      id: target.id,
      name: target.name,
      time: startTime,
      status: target.status,
      isVerySoon: diffHours < 1,
    };
  }, [registrations, allContests, hudSettings]);

  const firstName = appUser?.name?.split(' ')[0] || 'Player';

  return (
    <div className="space-y-4 md:space-y-6 w-full pb-6 sm:pb-8 animate-in fade-in slide-in-from-bottom-3 duration-500">
      {/* Welcome Header */}
      <section className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          {isLoading ? (
            <Skeleton className="h-7 w-40 rounded-lg" />
          ) : (
            <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-foreground truncate">
              Welcome back, <span className="text-primary">{firstName}</span>
            </h1>
          )}
          {!isLoading && (
            isVerified ? (
              <Badge variant="success" className="text-[11px] font-semibold">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified
              </Badge>
            ) : (
              <Link href="/profile">
                <Badge variant="warning" className="text-[11px] font-semibold hover:bg-warning/25 transition-colors">
                  <AlertCircle className="h-3.5 w-3.5" /> Verify Email
                </Badge>
              </Link>
            )
          )}
        </div>
      </section>

      {/* Main Hero: Full-width Banner on mobile/tablet, crisp balanced desktop view */}
      <section className="space-y-3">
        <div className="max-h-[360px] overflow-hidden rounded-2xl">
          <MediaBanner />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-stretch">
          <div className="lg:col-span-2 flex flex-col justify-center">
            <NotificationStrip />
          </div>

          <div className={cn('flex flex-col justify-center', !nextMatchAlert && 'lg:col-start-3')}>
            {/* Compact Upcoming Match / Empty State */}
            {nextMatchAlert ? (
              <Link href="/my-registrations" className="block group">
                <Card
                  className={cn(
                    'relative overflow-hidden border transition-all duration-200 rounded-xl',
                    nextMatchAlert.isVerySoon
                      ? 'bg-destructive/10 border-destructive/35 hover:border-destructive/60'
                      : 'bg-card border-primary/30 hover:border-primary/60'
                  )}
                >
                  <CardContent className="p-3.5 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant={nextMatchAlert.isVerySoon ? 'destructive' : 'success'}
                        className="text-[10px] px-2 py-0 uppercase tracking-wider"
                      >
                        {nextMatchAlert.status === 'live' ? 'Live Now' : 'Upcoming Match'}
                      </Badge>
                      <Clock
                        className={cn(
                          'h-3.5 w-3.5',
                          nextMatchAlert.isVerySoon ? 'text-[#FCA5A5] animate-pulse' : 'text-primary'
                        )}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="font-headline text-sm sm:text-base font-bold text-foreground truncate group-hover:text-primary transition-colors">
                          {nextMatchAlert.name}
                        </h2>
                        <span
                          className={cn(
                            'text-[11px] font-semibold',
                            nextMatchAlert.isVerySoon ? 'text-[#FCA5A5]' : 'text-primary'
                          )}
                        >
                          {nextMatchAlert.status === 'live'
                            ? 'Lobby is open now'
                            : formatDistanceToNow(nextMatchAlert.time, { addSuffix: true })}
                        </span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ) : (
              <Card className="border-border bg-card rounded-xl flex items-center justify-between gap-3 p-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary">
                    <Swords className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-foreground leading-tight">No upcoming matches</h2>
                    <p className="text-[11px] text-muted-foreground truncate">
                      Join a match in Live Arena
                    </p>
                  </div>
                </div>
                <Button asChild size="sm" variant="outline" className="h-8 rounded-lg px-2.5 text-xs shrink-0">
                  <Link href="/live-contests">
                    Explore
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* Player Stats — Real Data Only */}
      <section aria-label="Player statistics" className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Your Stats
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Link href="/wallet" className="block group">
            <Card className="h-full border-primary/25 bg-gradient-to-br from-primary/10 via-card to-card hover:border-primary/50 transition-colors rounded-2xl">
              <CardContent className="p-4 flex flex-col gap-1.5">
                <span className="flex items-center gap-1.5 text-xs font-medium text-primary">
                  <Wallet className="h-3.5 w-3.5" /> Wallet Balance
                </span>
                {isLoading ? (
                  <Skeleton className="h-7 w-24" />
                ) : (
                  <span className="font-headline text-2xl font-bold text-foreground tabular-nums">
                    ₹{walletBalance.toLocaleString()}
                  </span>
                )}
              </CardContent>
            </Card>
          </Link>

          <Card className="h-full border-border bg-card rounded-2xl">
            <CardContent className="p-4 flex flex-col gap-1.5">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <ListChecks className="h-3.5 w-3.5 text-primary" /> Battles Joined
              </span>
              {isLoading ? (
                <Skeleton className="h-7 w-12" />
              ) : (
                <span className="font-headline text-2xl font-bold text-foreground tabular-nums">
                  {totalBattles}
                </span>
              )}
            </CardContent>
          </Card>

          <Card className="h-full border-border bg-card rounded-2xl">
            <CardContent className="p-4 flex flex-col gap-1.5">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <History className="h-3.5 w-3.5 text-accent" /> Completed
              </span>
              {isLoading ? (
                <Skeleton className="h-7 w-12" />
              ) : (
                <span className="font-headline text-2xl font-bold text-foreground tabular-nums">
                  {completedBattles}
                </span>
              )}
            </CardContent>
          </Card>

          <Link href="/my-winnings" className="block group">
            <Card className="h-full border-border bg-card hover:border-warning/40 transition-colors rounded-2xl">
              <CardContent className="p-4 flex flex-col gap-1.5">
                <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Trophy className="h-3.5 w-3.5 text-warning" /> Wins
                </span>
                {isLoading ? (
                  <Skeleton className="h-7 w-12" />
                ) : (
                  <span className="font-headline text-2xl font-bold text-foreground tabular-nums">
                    {winsCount}
                  </span>
                )}
              </CardContent>
            </Card>
          </Link>
        </div>
      </section>

      {/* Quick Access Navigation */}
      <section aria-label="Quick access features" className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Quick Access
        </h2>
        <div className="grid grid-cols-2 gap-3.5">
          {PRIMARY_ACTIONS.map((action) => (
            <Link href={action.href} key={action.href} className="block group">
              <Card
                className={cn(
                  'h-full rounded-2xl transition-all duration-200 active:scale-[0.98]',
                  action.featured
                    ? 'border-primary/30 bg-primary/10 hover:border-primary/60 hover:bg-primary/15'
                    : 'border-border bg-card hover:border-primary/40 hover:bg-[#121F30]'
                )}
              >
                <CardContent className="p-4 flex flex-col items-start gap-3">
                  <span
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105',
                      action.featured
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-[#0A1220] border border-border text-primary'
                    )}
                  >
                    <action.icon className="h-5 w-5" />
                  </span>
                  <div className="space-y-0.5 min-w-0">
                    <h3 className="text-sm font-bold text-foreground leading-tight group-hover:text-primary transition-colors">
                      {action.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-tight truncate">
                      {action.subtitle}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardContentSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
