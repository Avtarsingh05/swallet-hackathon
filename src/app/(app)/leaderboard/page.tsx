'use client';

import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { OverallLeaderboardEntry } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy, Crosshair, Star } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export default function LeaderboardPage() {
  const { firestore } = useFirebase();

  const leaderboardRef = useMemoFirebase(() => collection(firestore, 'leaderboard'), [firestore]);
  const leaderboardQuery = useMemoFirebase(
    () => query(leaderboardRef, orderBy('rank', 'asc')),
    [leaderboardRef]
  );

  const { data: leaderboard, isLoading } =
    useCollection<OverallLeaderboardEntry>(leaderboardQuery);

  const getInitials = (name: string) => {
    if (!name) return 'P';
    const names = name.trim().split(/\s+/);
    if (names.length > 1) return `${names[0][0]}${names[names.length - 1][0]}`;
    return names[0].substring(0, 2);
  };

  return (
    <div className="space-y-5 w-full animate-in fade-in slide-in-from-bottom-3 duration-500">
      <div className="space-y-1">
        <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Leaderboard
        </h1>
        <p className="text-sm text-muted-foreground">Top ranked players across SkillEra tournaments</p>
      </div>

      {isLoading && (
        <Card className="p-4 space-y-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl" />
          ))}
        </Card>
      )}

      {!isLoading && leaderboard && leaderboard.length > 0 ? (
        <Card className="overflow-hidden border-border bg-card rounded-2xl">
          <CardContent className="p-0 overflow-x-auto">
            <Table className="min-w-[440px]">
              <TableHeader className="bg-[#0A1220]">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="w-[72px] text-muted-foreground">Rank</TableHead>
                  <TableHead className="text-muted-foreground">Player</TableHead>
                  <TableHead className="text-muted-foreground">Kills</TableHead>
                  <TableHead className="text-right text-muted-foreground">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leaderboard.map((entry) => (
                  <TableRow
                    key={entry.id}
                    className={cn(
                      'border-border transition-colors hover:bg-[#121F30]',
                      entry.rank === 1 && 'bg-primary/[0.06]',
                      entry.rank === 2 && 'bg-white/[0.02]',
                      entry.rank === 3 && 'bg-white/[0.02]'
                    )}
                  >
                    <TableCell className="font-bold">
                      <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-[#0A1220] border border-border">
                        {entry.rank === 1 && <Trophy className="h-4 w-4 text-warning" />}
                        {entry.rank === 2 && <Trophy className="h-4 w-4 text-slate-300" />}
                        {entry.rank === 3 && <Trophy className="h-4 w-4 text-amber-600" />}
                        {entry.rank > 3 && (
                          <span className="text-sm font-bold text-muted-foreground tabular-nums">
                            {entry.rank}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar className="h-9 w-9 border border-border shrink-0">
                          <AvatarImage src={entry.avatarUrl} alt={entry.playerName} />
                          <AvatarFallback className="bg-primary/15 text-primary text-xs font-bold uppercase">
                            {getInitials(entry.playerName)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate">{entry.playerName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="tabular-nums text-foreground">
                      <div className="flex items-center gap-1.5">
                        <Crosshair className="h-3.5 w-3.5 text-primary" />
                        {entry.kills}
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      <div className="inline-flex items-center justify-end gap-1.5 font-bold text-primary">
                        <Star className="h-3.5 w-3.5 text-warning" />
                        {entry.score.toLocaleString()}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        !isLoading && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 py-20 px-6 text-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-warning/10 border border-warning/20">
              <Trophy className="h-6 w-6 text-warning" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-foreground">No rankings yet</h2>
              <p className="text-sm text-muted-foreground max-w-sm">
                Global player standings will appear here once tournament results are published.
              </p>
            </div>
          </div>
        )
      )}
    </div>
  );
}
