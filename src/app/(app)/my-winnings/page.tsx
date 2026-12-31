'use client';

import { useCollection, useFirebase, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import type { Winning, AppUser } from '@/lib/types';
import { collection, doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, Zap, Trophy, Calendar, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function MyWinningsPage() {
  const { firestore } = useFirebase();
  const { user } = useUser();

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: appUser, isLoading: appUserLoading } = useDoc<AppUser>(userDocRef);

  const winningsRef = useMemoFirebase(
    () => (user ? collection(firestore, `users/${user.uid}/winnings`) : null),
    [firestore, user]
  );
  const { data: winnings, isLoading: winningsLoading } = useCollection<Winning>(winningsRef);

  const isLoading = winningsLoading || appUserLoading;

  const grossWinnings = winnings?.reduce((acc, win) => acc + win.amount, 0) || 0;
  const walletBalance = appUser?.walletBalance || 0;
  const sortedWinnings = winnings
    ? [...winnings].sort((a, b) => b.declaredAt.toMillis() - a.declaredAt.toMillis())
    : [];

  return (
    <div className="space-y-5 w-full animate-in fade-in slide-in-from-bottom-3 duration-500">
      <div className="space-y-1">
        <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Rewards
        </h1>
        <p className="text-sm text-muted-foreground">Track your tournament earnings and prize history</p>
      </div>

      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-accent/10 border border-accent/25 text-xs sm:text-sm text-[#E0F2FE]">
        <Info className="h-4 w-4 text-accent shrink-0 mt-0.5" />
        <p>Withdrawals are processed exclusively through the SWallet app.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 border-primary/30 bg-gradient-to-br from-primary/15 via-card to-card rounded-2xl overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-primary">
              Available Balance
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {isLoading ? (
              <Skeleton className="h-12 w-36 rounded-xl" />
            ) : (
              <p className="font-headline text-4xl sm:text-5xl font-bold text-foreground tabular-nums">
                ₹{walletBalance.toLocaleString()}
              </p>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
          <Card className="border-border bg-card rounded-2xl">
            <CardContent className="p-4 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <TrendingUp className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Total Won</p>
                <p className="font-headline text-lg font-bold text-foreground tabular-nums truncate">
                  ₹{grossWinnings.toLocaleString()}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card rounded-2xl">
            <CardContent className="p-4 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warning/15 text-warning">
                <Zap className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Podium Finishes</p>
                <p className="font-headline text-lg font-bold text-foreground tabular-nums">
                  {sortedWinnings.length}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Reward History
          </h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-2xl" />
            ))}
          </div>
        ) : sortedWinnings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {sortedWinnings.map((win) => (
              <Card
                key={win.id}
                className="border-border bg-card hover:border-primary/40 transition-colors rounded-2xl"
              >
                <CardContent className="p-4 flex flex-col justify-between gap-3 h-full">
                  <div className="min-w-0 space-y-1">
                    <p className="font-bold text-sm text-foreground truncate">{win.contestName}</p>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5 text-primary shrink-0" />
                      {format(win.declaredAt.toDate(), 'MMM d, yyyy')}
                    </div>
                  </div>
                  <div className="flex justify-between items-center bg-[#0A1220] px-3 py-2 rounded-xl border border-border">
                    <Badge variant="warning" className="text-[11px]">
                      {win.position}
                    </Badge>
                    <p className="text-base font-bold text-primary tabular-nums">₹{win.amount}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="py-20 rounded-2xl border border-dashed border-border bg-card/50 text-center px-6 flex flex-col items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-warning/10 border border-warning/20">
              <Trophy className="h-6 w-6 text-warning" />
            </div>
            <div className="space-y-1">
              <p className="text-base font-bold text-foreground">No rewards yet</p>
              <p className="text-sm text-muted-foreground">
                Place in a tournament to see your prize records here.
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="mt-1">
              <Link href="/live-contests">Explore Arena</Link>
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
