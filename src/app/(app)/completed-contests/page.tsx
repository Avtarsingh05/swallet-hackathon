'use client';
import { useCollection, useFirebase, useMemoFirebase, useDoc, useUser } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, History, ExternalLink, Gamepad2, Trophy, Clock, XCircle } from 'lucide-react';
import { Icons } from '@/components/icons';
import { collection, query, where, getDocs, doc } from 'firebase/firestore';
import type { Contest, Registration, Team } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useMemo, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

function CompletedContestCard({ contest, userRegistered }: { contest: Contest; userRegistered: boolean }) {
    const { firestore, user } = useFirebase();
    const [isOpen, setIsOpen] = useState(false);

    const registrationsRef = useMemoFirebase(() => user && userRegistered ? collection(firestore, `users/${user.uid}/registrations`) : null, [firestore, user, userRegistered]);
    const { data: userRegs } = useCollection<Registration>(registrationsRef);
    
    const userReg = useMemo(() => userRegs?.find(r => r.contestId === contest.id), [userRegs, contest.id]);
    
    const isCancelled = contest.status === 'cancelled';

    const isValidUrl = (url: string | null | undefined): boolean => {
        if (!url) return false;
        try { new URL(url); return true; } catch { return url?.startsWith('/') || url?.startsWith('data:') || false; }
    };

    return (
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
            <Card className={cn(
                "flex flex-col overflow-hidden h-full border-white/5 bg-card/40 backdrop-blur-xl transition-all duration-500 rounded-2xl group shadow-xl",
                isOpen && "border-primary/40 ring-1 ring-primary/20",
                isCancelled && "border-destructive/20 opacity-80"
            )}>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted/20">
                    {isValidUrl(contest.image) ? (
                        <Image
                            src={contest.image}
                            alt={contest.name}
                            fill
                            className={cn(
                                "object-cover transition-all duration-700 group-hover:scale-110",
                                isOpen ? "opacity-30 blur-[2px]" : "opacity-40 grayscale group-hover:grayscale-0"
                            )}
                        />
                    ) : (
                        <div className="absolute inset-0 bg-muted/20 flex items-center justify-center">
                            <Gamepad2 className="h-6 w-6 text-muted-foreground/20" />
                        </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-90" />
                    
                    <div className="absolute top-2 right-2 p-1 bg-black/60 backdrop-blur-md rounded-lg border border-white/10 scale-75 origin-top-right">
                      <Icons.GameType type={contest.type} />
                    </div>

                    <div className="absolute bottom-2 left-2">
                        <span className={cn(
                            "bg-black/60 backdrop-blur-md border border-white/10 text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded",
                            isCancelled ? "text-destructive" : "text-muted-foreground/80"
                        )}>
                            {isCancelled ? 'Battle Aborted' : 'Closed Match'}
                        </span>
                    </div>
                </div>
                
                <CardHeader className="p-3 pb-1 flex flex-row items-center justify-between space-y-0">
                  <CardTitle className="text-sm font-black uppercase italic tracking-tight line-clamp-1 flex-grow pr-1 group-hover:text-primary transition-colors">{contest.name}</CardTitle>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full shrink-0 transition-all hover:bg-white/10">
                        <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
                    </Button>
                  </CollapsibleTrigger>
                </CardHeader>

                <CardContent className="flex-grow p-3 pt-0.5 space-y-2">
                    <div className="flex justify-between items-center bg-black/40 p-2 rounded-xl border border-white/5 shadow-inner">
                        <div className="flex flex-col">
                            <span className="text-[7px] text-muted-foreground font-black uppercase tracking-widest opacity-60">Pool</span>
                            <span className="text-xs font-black text-primary italic">₹{contest.prize}</span>
                        </div>
                         <div className="text-right flex flex-col">
                            <span className="text-[7px] text-muted-foreground font-black uppercase tracking-widest opacity-60">Status</span>
                            <span className={cn(
                                "text-[8px] font-black italic uppercase",
                                isCancelled ? "text-destructive" : "text-white/40"
                            )}>
                                {isCancelled ? 'Refunded' : 'Archived'}
                            </span>
                        </div>
                    </div>
                </CardContent>

                <CollapsibleContent className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <CardContent className="p-3 pt-1 border-t border-white/5 space-y-3 bg-white/[0.02]">
                        {isCancelled ? (
                            <div className="p-2 rounded-lg bg-destructive/10 border border-destructive/20 flex items-center gap-2">
                                <XCircle className="h-3 w-3 text-destructive" />
                                <span className="text-[8px] font-black uppercase tracking-widest text-destructive">Match Cancelled: Entry Fee Refunded</span>
                            </div>
                        ) : userRegistered ? (
                            <div className="space-y-2">
                                <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 flex items-center gap-2">
                                    <Trophy className="h-3 w-3 text-primary" />
                                    <span className="text-[8px] font-black uppercase tracking-widest text-primary">Participation Logged</span>
                                </div>
                                <Button asChild className="w-full h-9 text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg active:scale-95 transition-all">
                                    <Link href="/my-winnings" className="flex items-center justify-center gap-2">
                                        View Rewards <ExternalLink className="h-3.5 w-3.5" />
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            <div className="py-4 flex flex-col items-center justify-center text-center">
                                <History className="h-6 w-6 text-muted-foreground/10 mb-2" />
                                <p className="text-[8px] font-black uppercase text-muted-foreground/30 italic tracking-widest">Deployment: Not Recorded</p>
                            </div>
                        )}
                    </CardContent>
                </CollapsibleContent>
            </Card>
        </Collapsible>
    )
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
        // Now fetching both completed and cancelled matches for history
        const q = query(contestsRef, where('status', 'in', ['completed', 'cancelled']));
        const querySnapshot = await getDocs(q);
        const contestsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Contest[];
        
        const sortedContests = contestsData.sort((a, b) => {
            const timeA = a.startTime?.toMillis() || 0;
            const timeB = b.startTime?.toMillis() || 0;
            return timeB - timeA;
        });

        setCompletedContests(sortedContests);
      } catch (error) {
        console.error("Failed to fetch completed contests", error);
      } finally {
        setContestsLoading(false);
      }
    };

    fetchCompletedContests();
  }, [firestore]);


  const registrationsRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/registrations`) : null, [firestore, user]);
  const { data: registrations, isLoading: registrationsLoading } = useCollection<Registration>(registrationsRef);

  const registeredContestIds = useMemo(() => {
    if (!registrations) return new Set();
    return new Set(registrations.map(reg => reg.contestId));
  }, [registrations]);

  const isLoadingData = contestsLoading || registrationsLoading;

  return (
    <div className="space-y-6 max-w-5xl md:max-w-full mx-auto pb-10 px-1.5 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="space-y-1 px-1.5 pt-2">
        <h1 className="text-2xl sm:text-3xl font-headline font-black uppercase italic tracking-tight text-white">Hall of Glory</h1>
        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest opacity-60">Past Arena Records</p>
      </div>

       {isLoadingData && (
         <div className="grid grid-cols-2 gap-3 px-1.5">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-[16/10] w-full rounded-2xl bg-white/5" />)}
        </div>
      )}

      {!isLoadingData && completedContests && completedContests.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 px-1.5">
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
            <div className="mx-1.5 py-32 rounded-[3rem] border-2 border-dashed border-white/5 bg-card/20 flex flex-col items-center justify-center text-center px-8">
                <div className="bg-white/5 p-5 rounded-3xl mb-6">
                    <History className="h-12 w-12 text-muted-foreground/10" />
                </div>
                <h3 className="text-sm font-black uppercase tracking-widest text-white">Archive Empty</h3>
                <p className="mt-2 text-[9px] text-muted-foreground/40 uppercase font-bold italic">No tactical records found in history.</p>
            </div>
         )
      )}
    </div>
  );
}

