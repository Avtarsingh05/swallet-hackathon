'use client';
import { useCollection, useFirebase, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import type { Winning, AppUser } from '@/lib/types';
import { collection, doc } from 'firebase/firestore';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { WithdrawDialog } from '@/components/winnings/withdraw-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, Zap, Trophy, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useHUDSettings } from '@/hooks/use-hud-settings';

export default function MyWinningsPage() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const { isWithdrawalEnabled } = useHUDSettings();

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: appUser, isLoading: appUserLoading } = useDoc<AppUser>(userDocRef);

  const winningsRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/winnings`) : null, [firestore, user]);
  const { data: winnings, isLoading: winningsLoading } = useCollection<Winning>(winningsRef);
  
  const isLoading = winningsLoading || appUserLoading;

  const grossWinnings = winnings?.reduce((acc, win) => acc + win.amount, 0) || 0;
  const walletBalance = appUser?.walletBalance || 0;

  return (
    <div className="space-y-6 max-w-5xl md:max-w-full mx-auto px-1.5 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="space-y-1 px-1.5 pt-2">
        <h1 className="text-2xl sm:text-3xl font-headline font-black uppercase italic tracking-tight text-primary">Rewards</h1>
        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest opacity-60">Manage Earnings & Payouts</p>
      </div>

      <div className="mx-1.5 p-3.5 rounded-xl bg-primary/10 border border-primary/20 text-xs font-bold text-primary text-center">
        Note: Withdrawals are processed exclusively through the Swallet app.
      </div>

       <div className="grid gap-3 px-1">
            <Card className="border-2 border-primary/20 bg-primary/10 rounded-[2rem] overflow-hidden relative shadow-2xl shadow-primary/5">
                <div className="absolute top-0 right-0 p-6 opacity-5">
                    <Trophy className="h-32 w-32 text-primary" />
                </div>
                <CardHeader className="p-6 pb-1">
                    <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60">Available Credits</CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-2">
                    {isLoading ? (
                        <Skeleton className="h-12 w-32 rounded-xl" />
                    ) : (
                        <p className="text-5xl sm:text-7xl font-black text-primary italic drop-shadow-lg">₹{walletBalance.toLocaleString()}</p>
                    )}
                </CardContent>
                {/* Withdraw option removed from SkillEra client */}
            </Card>

            <div className="grid grid-cols-2 gap-2">
                <Card className="border-white/5 bg-card/40 backdrop-blur-xl rounded-2xl p-4 flex items-center gap-3 shadow-lg">
                    <div className="p-2 rounded-xl bg-accent/10">
                        <TrendingUp className="h-4 w-4 text-accent" />
                    </div>
                    <div>
                        <p className="text-[8px] font-black uppercase text-muted-foreground/60 tracking-wider">Total Won</p>
                        <p className="text-sm font-black text-white italic">₹{grossWinnings.toLocaleString()}</p>
                    </div>
                </Card>
                <Card className="border-white/5 bg-card/40 backdrop-blur-xl rounded-2xl p-4 flex items-center gap-3 shadow-lg">
                    <div className="p-2 rounded-xl bg-primary/10">
                        <Zap className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                        <p className="text-[8px] font-black uppercase text-muted-foreground/60 tracking-wider">Battle Logs</p>
                        <p className="text-sm font-black text-white italic">{winnings?.length || 0}</p>
                    </div>
                </Card>
            </div>
       </div>

      <section className="space-y-3 px-1">
        <div className="flex items-center gap-2 px-1">
            <div className="h-1 w-1 rounded-full bg-primary" />
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Historical Records</h2>
        </div>

        {isLoading ? (
            <div className="grid grid-cols-2 gap-2 px-0.5">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-2xl bg-white/5" />)}
            </div>
        ) : winnings && winnings.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 px-0.5">
                {winnings.sort((a,b) => b.declaredAt.toMillis() - a.declaredAt.toMillis()).map((win) => (
                    <Card key={win.id} className="border-white/5 bg-card/40 backdrop-blur-xl rounded-2xl overflow-hidden group hover:border-primary/30 transition-all duration-500 shadow-xl">
                        <div className="h-1 bg-gradient-to-r from-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <CardContent className="p-4 flex flex-col justify-between gap-3 h-full">
                            <div className="min-w-0 space-y-1">
                                <p className="font-black text-xs uppercase tracking-tight truncate text-white/90 group-hover:text-primary transition-colors">{win.contestName}</p>
                                <div className="flex items-center gap-1.5 text-[8px] font-bold text-muted-foreground/40 uppercase tracking-tighter">
                                    <Calendar className="h-2 w-2" />
                                    {format(win.declaredAt.toDate(), 'MMM d, yyyy')}
                                </div>
                            </div>
                            
                            <div className="flex justify-between items-center bg-black/40 p-2 rounded-xl border border-white/5 shadow-inner group-hover:bg-black/60 transition-colors">
                                <Badge variant="outline" className="text-[8px] font-black h-5 px-2 border-primary/20 text-primary bg-primary/5 uppercase leading-none">
                                    {win.position}
                                </Badge>
                                <p className="text-sm font-black text-primary italic drop-shadow-sm">₹{win.amount}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        ) : (
            !isLoading && (
                <div className="py-24 rounded-[2.5rem] border-2 border-dashed border-white/5 bg-card/20 text-center px-8">
                    <Trophy className="h-10 w-10 text-muted-foreground/10 mx-auto mb-4" />
                    <p className="text-xs font-black text-muted-foreground/40 uppercase tracking-widest italic">No Battle Records Found</p>
                </div>
            )
        )}
      </section>
    </div>
  );
}
