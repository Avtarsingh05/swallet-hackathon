
'use client';

import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Trophy, Flame, History, 
  ListChecks, Wallet, ShoppingBag, 
  Clock, Loader2, Heart, ShieldCheck, ChevronRight
} from 'lucide-react';
import { useDoc, useFirebase, useUser, useMemoFirebase, useCollection } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import type { AppUser, Registration, HUDSettings } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdmin } from '@/hooks/use-admin';
import { NotificationStrip } from '@/components/dashboard/notification-strip';
import { MediaBanner } from '@/components/dashboard/media-banner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useMemo, Suspense } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';

const esportsActions = [
  { title: 'Arena', description: 'Live', href: '/live-contests', icon: Flame, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  { title: 'Battles', description: 'Active', href: '/my-registrations', icon: ListChecks, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { title: 'History', description: 'Glory', href: '/completed-contests', icon: History, color: 'text-slate-400', bg: 'bg-slate-400/10' },
  { title: 'Shop', description: 'Trade', href: '/shop', icon: ShoppingBag, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  { title: 'Rewards', description: 'Wins', href: '/my-winnings', icon: Trophy, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  { title: 'Wallet', description: 'Credits', href: '/wallet', icon: Wallet, color: 'text-green-500', bg: 'bg-green-500/10' },
];

function DashboardContent() {
  const { firestore } = useFirebase();
  const { user, isUserLoading } = useUser();
  const { isAdmin, isAdminLoading } = useAdmin();

  const canFetch = !!(user && !isUserLoading && firestore);

  const userDocRef = useMemoFirebase(() => canFetch ? doc(firestore, 'users', user.uid) : null, [firestore, user, canFetch]);
  const { data: appUser, isLoading: isAppUserLoading } = useDoc<AppUser>(userDocRef);

  const contestsRef = useMemoFirebase(() => canFetch ? collection(firestore, 'contests') : null, [firestore, canFetch]);
  const { data: allContests, isLoading: contestsLoading } = useCollection<any>(contestsRef);

  const hudSettingsRef = useMemoFirebase(() => canFetch ? doc(firestore, 'settings', 'hud') : null, [firestore, canFetch]);
  const { data: hudSettings } = useDoc<HUDSettings>(hudSettingsRef);

  const registrationsRef = useMemoFirebase(() => canFetch ? collection(firestore, `users/${user.uid}/registrations`) : null, [firestore, user, canFetch]);
  const { data: registrations, isLoading: registrationsLoading } = useCollection<Registration>(registrationsRef);

  const isLoading = isUserLoading || isAppUserLoading || isAdminLoading || registrationsLoading || contestsLoading;
  
  const walletBalance = appUser?.walletBalance ?? 0;

  const totalRegistrations = useMemo(() => {
    if (!registrations || !allContests) return 0;
    const existingContestIds = new Set(allContests.map((c: any) => c.id));
    return registrations.filter(r => existingContestIds.has(r.contestId)).length;
  }, [registrations, allContests]);

  const nextMatchAlert = useMemo(() => {
    if (hudSettings?.isBattleAlertEnabled === false) return null;
    if (!registrations || !allContests) return null;
    const registeredIds = new Set(registrations.map(r => r.contestId));
    const userContests = allContests.filter((c: any) => 
        registeredIds.has(c.id) && 
        (c.status === 'upcoming' || c.status === 'ongoing' || c.status === 'live')
    );
    if (userContests.length === 0) return null;
    const sorted = userContests.sort((a: any, b: any) => a.startTime.toMillis() - b.startTime.toMillis());
    const target = sorted[0];
    const startTime = target.startTime.toDate();
    const now = new Date();
    const diffHours = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (diffHours > 24) return null;
    return { id: target.id, name: target.name, time: startTime, status: target.status, isVerySoon: diffHours < 1 };
  }, [registrations, allContests, hudSettings]);

  return (
    <div className="space-y-3 flex flex-col min-h-full max-w-5xl md:max-w-full mx-auto pb-6 px-2 overflow-x-hidden relative animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-center px-1 pt-3 pb-1">
        <div className="flex flex-col gap-0">
            {isLoading ? <Skeleton className="h-6 w-28" /> : (
                <h1 className="text-xl font-bold tracking-tight text-white">
                    Hi, <span className="text-primary font-bold">{appUser?.name?.split(' ')[0] || 'Warrior'}</span>
                </h1>
            )}
            <p className="text-xs text-muted-foreground/50">Ready to compete?</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
            {isAdmin && (
                <Button asChild size="icon" variant="ghost" className="rounded-full bg-white/5 border border-white/10 text-primary h-7 w-7">
                    <Link href="/yo-admin-avtar"><ShieldCheck className="h-3.5 w-3.5" /></Link>
                </Button>
            )}
            <Link href="/wallet">
              <div className="flex items-center gap-1.5 bg-white/5 border border-white/8 px-3 py-1.5 rounded-xl hover:bg-white/8 transition-colors">
                  <Wallet className="h-3 w-3 text-primary" />
                  <span className="text-sm font-semibold text-white">₹{walletBalance.toLocaleString()}</span>
              </div>
            </Link>
        </div>
      </div>

      <div className="grid gap-2 px-0.5">
          <div className="grid lg:grid-cols-3 gap-2">
              <div className="lg:col-span-2 space-y-2">
                  <div className="rounded-xl overflow-hidden border border-white/10 shadow-lg">
                    <MediaBanner />
                  </div>
                  <NotificationStrip />
              </div>

              <div className="flex flex-col gap-2">
                  {nextMatchAlert ? (
                    <Link href="/my-registrations" className="block group">
                        <Card className={cn(
                            "relative overflow-hidden h-full border transition-all duration-500 rounded-xl shadow-lg min-h-[75px]",
                            nextMatchAlert.isVerySoon ? "bg-destructive/10 border-destructive/30" : "bg-primary/10 border-primary/30"
                        )}>
                            <CardContent className="p-2 flex flex-col justify-between h-full">
                                <div className="space-y-0.5">
                                    <div className="flex justify-between items-center">
                                        <Badge className="bg-black/40 text-[9px] font-semibold border border-white/10 h-4 px-1.5">Upcoming</Badge>
                                        <Clock className={cn("h-3.5 w-3.5", nextMatchAlert.isVerySoon ? "text-destructive animate-pulse" : "text-primary")} />
                                    </div>
                                    <h3 className="text-sm font-bold tracking-tight truncate">{nextMatchAlert.name}</h3>
                                </div>
                                <div className="pt-0.5 flex items-end justify-between">
                                    <p className={cn("text-[10px] font-black italic", nextMatchAlert.isVerySoon ? "text-destructive" : "text-primary")}>
                                        {nextMatchAlert.status === 'live' ? 'LIVE NOW' : formatDistanceToNow(nextMatchAlert.time, { addSuffix: true })}
                                    </p>
                                    <ChevronRight className="h-3 w-3 opacity-40 group-hover:translate-x-1 transition-all" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                  ) : (
                    <Card className="relative overflow-hidden h-full border border-white/5 bg-white/[0.02] rounded-xl flex flex-col justify-center items-center text-center p-3 group min-h-[70px]">
                        <p className="text-xs text-muted-foreground/30 font-medium">No upcoming matches</p>
                    </Card>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                      <Link href="/wallet" className="block">
                        <div className="bg-primary/5 border border-primary/10 rounded-xl p-3 flex flex-col gap-1 hover:bg-primary/8 transition-colors">
                            <span className="text-[10px] font-medium uppercase tracking-wider text-primary/60">Balance</span>
                            {isLoading ? <Skeleton className="h-5 w-16" /> : <span className="text-base font-bold text-white">₹{walletBalance.toLocaleString()}</span>}
                        </div>
                      </Link>
                      <div className="bg-white/[0.03] border border-white/5 rounded-xl p-3 flex flex-col gap-1">
                          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground/50">Battles</span>
                          {isLoading ? <Skeleton className="h-5 w-8" /> : <span className="text-base font-bold text-white">{totalRegistrations}</span>}
                      </div>
                  </div>
              </div>
          </div>
      </div>

      <div className="w-full">
          <div className="grid grid-cols-3 gap-2 mt-1">
              {esportsActions.map((action) => (
                  <Link href={action.href} key={action.href} className="no-underline block group">
                      <Card className="h-full border border-white/5 bg-white/[0.02] rounded-xl transition-all duration-200 hover:border-white/15 hover:bg-white/[0.04] active:scale-95 overflow-hidden">
                          <CardContent className="p-2.5 flex flex-col items-center text-center gap-2 min-h-[90px] justify-center">
                              <div className={cn("p-2 rounded-xl shrink-0 transition-transform group-hover:scale-105", action.bg)}>
                                  <action.icon className={cn("h-5 w-5", action.color)} />
                              </div>
                              <h3 className="text-[11px] font-semibold tracking-wide leading-tight truncate text-white/80 group-hover:text-white transition-colors">{action.title}</h3>
                          </CardContent>
                      </Card>
                  </Link>
              ))}
          </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
