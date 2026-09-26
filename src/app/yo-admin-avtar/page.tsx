
'use client'
import { StatCards } from '@/components/admin/dashboard/stat-cards';
import { useUser, useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { AppUser } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { ShieldCheck, Sparkles, Activity, Globe, Zap, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default function AdminDashboardPage() {
  const { user } = useUser();
  const { firestore } = useFirebase();

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: appUser, isLoading } = useDoc<AppUser>(userDocRef);

  return (
    <div className="space-y-8 pb-10">
       <div className="space-y-1 relative px-1">
        <div className="flex items-center gap-2 text-primary mb-3">
            <div className="bg-primary/10 p-1.5 rounded-lg border border-primary/20">
                <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Operational Protocol: Authorized</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-headline font-black tracking-tighter flex items-center gap-4 italic uppercase">
            Command Center 
            <Activity className="h-8 w-8 text-primary animate-pulse" />
        </h1>
        {isLoading ? (
            <Skeleton className="h-4 w-48 mt-2" />
        ) : (
            <p className="text-muted-foreground text-sm font-medium mt-2">
                Active Session: <span className="text-white font-bold">{appUser?.name || 'Authorized Personnel'}</span>. Identity Verified.
            </p>
        )}
      </div>

      <div className="px-1">
        <StatCards />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8 px-1">
          <Card className="lg:col-span-2 border-white/5 bg-card/40 backdrop-blur-xl rounded-[2.5rem] overflow-hidden shadow-2xl">
              <CardHeader className="p-8 pb-2 border-b border-white/5 bg-white/[0.02]">
                  <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                      <Globe className="h-4 w-4" /> Global Arena Integrity
                  </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                  <div className="grid sm:grid-cols-2 gap-8">
                      <div className="space-y-4">
                          <div className="bg-primary/5 border border-primary/10 p-6 rounded-3xl space-y-3 hover:bg-primary/10 transition-colors">
                              <Zap className="h-6 w-6 text-primary fill-current" />
                              <h3 className="font-bold text-lg text-white">System Latency</h3>
                              <p className="text-xs text-muted-foreground leading-relaxed italic">
                                  Real-time data synchronization is currently optimized for low-latency transmission across all sectors.
                              </p>
                          </div>
                      </div>
                      <div className="space-y-4">
                          <div className="bg-blue-500/5 border border-blue-500/10 p-6 rounded-3xl space-y-3 hover:bg-blue-500/10 transition-colors">
                              <ShieldCheck className="h-6 w-6 text-blue-500" />
                              <h3 className="font-bold text-lg text-white">Anti-Fraud Link</h3>
                              <p className="text-xs text-muted-foreground leading-relaxed italic">
                                  Manual payment verification and automated identity checks are active. All transaction logs are immutable.
                              </p>
                          </div>
                      </div>
                  </div>
              </CardContent>
          </Card>

          <Card className="border-white/5 bg-primary/5 backdrop-blur-xl rounded-[2.5rem] overflow-hidden flex flex-col justify-center items-center p-10 text-center space-y-6 shadow-2xl relative group">
              <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-700">
                  <Target className="h-32 w-32" />
              </div>
              <div className="bg-primary/20 p-5 rounded-full border border-primary/30 shadow-2xl shadow-primary/20">
                  <Sparkles className="h-10 w-10 text-primary animate-float" />
              </div>
              <div>
                  <h3 className="text-xl font-black uppercase tracking-tight italic text-white">Arena Ready</h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed opacity-70">
                      The Skill Era battle engine is primed for deployment. All technical protocols are green.
                  </p>
              </div>
              <Button asChild className="rounded-2xl h-14 w-full font-black uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-95 transition-all">
                  <Link href="/yo-admin-avtar/create-contest">Deploy New Match</Link>
              </Button>
          </Card>
      </div>
    </div>
  );
}
