'use client';

import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Contest } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Play, Clock, Users, Target, Search, Eye, Loader2 } from 'lucide-react';
import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import Link from 'next/link';

/**
 * Admin Spectator Dashboard - Overview
 * Optimized with simplified queries to prevent mandatory composite index failures.
 */
export default function AdminSpectatorPage() {
  const { firestore } = useFirebase();
  const [searchQuery, setSearchQuery] = useState("");

  const contestsRef = useMemoFirebase(() => collection(firestore, 'contests'), [firestore]);
  
  // Simplified query: Removed 'where' filter to prevent mandatory composite index requirement.
  // We handle status filtering client-side for absolute reliability in the Admin Panel.
  const q = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(contestsRef, orderBy('startTime', 'desc'));
  }, [firestore, contestsRef]);

  const { data: allContests, isLoading } = useCollection<Contest>(q);

  const filteredContests = useMemo(() => {
    if (!allContests) return [];
    const qText = searchQuery.toLowerCase().trim();
    
    return allContests.filter(c => {
        // Core status filter - only show active or upcoming battles
        const isActive = ['upcoming', 'live', 'ongoing'].includes(c.status);
        
        // Search filter
        const matchesSearch = !qText || (
            c.name.toLowerCase().includes(qText) || 
            c.displayId?.toLowerCase().includes(qText) ||
            c.type.toLowerCase().includes(qText)
        );
        
        return isActive && matchesSearch;
    });
  }, [allContests, searchQuery]);

  if (isLoading && !allContests) {
    return (
        <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40 text-primary">Scanning Active Sectors...</p>
        </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl sm:text-4xl font-headline font-black italic uppercase tracking-tight text-primary flex items-center gap-3">
            <Eye className="h-8 w-8" /> Spectator Node
          </h1>
          <p className="text-muted-foreground text-sm font-medium">Real-time combat monitoring and kill verification center.</p>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground opacity-40" />
        <Input 
            placeholder="Search Active Battle ID or Name..." 
            className="pl-10 h-12 bg-card/40 backdrop-blur-xl rounded-2xl border-white/5 focus:ring-primary/20"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredContests.map((contest) => (
            <Card key={contest.id} className="border-white/5 bg-card/40 backdrop-blur-xl rounded-[2rem] overflow-hidden group hover:border-primary/30 transition-all duration-500 shadow-xl flex flex-col">
                <CardHeader className="p-6 pb-2 space-y-3">
                    <div className="flex justify-between items-start">
                        <Badge variant="outline" className="font-mono text-[10px] text-primary border-primary/20 bg-primary/5 px-2 py-1">
                            {contest.displayId || 'MT-XXXX'}
                        </Badge>
                        <Badge variant={contest.status === 'live' ? 'destructive' : 'secondary'} className="uppercase font-black text-[8px] px-2 h-5 animate-in fade-in">
                            {contest.status}
                        </Badge>
                    </div>
                    <CardTitle className="text-lg font-black uppercase italic tracking-tight line-clamp-1 group-hover:text-primary transition-colors">
                        {contest.name}
                    </CardTitle>
                </CardHeader>
                
                <CardContent className="px-6 flex-grow space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                        <div className="p-3 rounded-2xl bg-white/5 border border-white/5 space-y-1">
                            <p className="text-[8px] font-black uppercase text-muted-foreground/60 tracking-widest">Entry Fee</p>
                            <p className="text-sm font-black text-white italic">₹{contest.entryFee}</p>
                        </div>
                        <div className="p-3 rounded-2xl bg-primary/5 border border-primary/10 space-y-1">
                            <p className="text-[8px] font-black uppercase text-primary/60 tracking-widest">Per Kill</p>
                            <p className="text-sm font-black text-primary italic">₹{contest.perKillPrize || 0}</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">
                            <div className="flex items-center gap-1.5"><Users className="h-3 w-3" /> Warriors</div>
                            <span>{contest.slotsFilled} / {contest.totalSlots}</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-primary shadow-[0_0_10px_rgba(34,197,94,0.5)] transition-all duration-1000" 
                                style={{ width: `${(contest.slotsFilled / contest.totalSlots) * 100}%` }} 
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 italic">
                        <Clock className="h-3 w-3" /> 
                        {contest.startTime?.toDate ? format(contest.startTime.toDate(), 'MMM d, h:mm a') : 'Scheduled'}
                    </div>
                </CardContent>

                <div className="p-6 pt-0">
                    <Button asChild className="w-full h-12 rounded-xl font-black uppercase tracking-widest text-[10px] group shadow-lg shadow-primary/10">
                        <Link href={`/admin/spectator/${contest.id}`}>
                            Initialize Spectator Link <Play className="ml-2 h-3 w-3 transition-transform group-hover:scale-110 group-hover:translate-x-1" />
                        </Link>
                    </Button>
                </div>
            </Card>
        ))}

        {filteredContests.length === 0 && !isLoading && (
            <div className="col-span-full py-32 text-center rounded-[3rem] border-2 border-dashed border-white/5 bg-card/20 flex flex-col items-center gap-4 opacity-40">
                <Target className="h-12 w-12 text-muted-foreground" />
                <p className="text-xs font-black uppercase tracking-[0.3em]">No Active Missions Found</p>
            </div>
        )}
      </div>
    </div>
  );
}