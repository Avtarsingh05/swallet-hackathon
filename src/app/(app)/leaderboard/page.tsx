'use client';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { OverallLeaderboardEntry } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy, Shield, Star } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export default function LeaderboardPage() {
  const { firestore } = useFirebase();

  const leaderboardRef = useMemoFirebase(() => collection(firestore, 'leaderboard'), [firestore]);
  const leaderboardQuery = useMemoFirebase(() => 
    query(
      leaderboardRef, 
      orderBy('rank', 'asc')
    )
  , [leaderboardRef]);
  
  const { data: leaderboard, isLoading } = useCollection<OverallLeaderboardEntry>(leaderboardQuery);
  
  const getInitials = (name: string) => {
    if (!name) return 'P';
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`;
    }
    return names[0].substring(0, 2);
  };


  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-headline font-bold tracking-tight">Overall Leaderboard</h1>
        <p className="text-muted-foreground">The top players across all contests.</p>
      </div>

      {isLoading && (
        <Card>
          <CardHeader>
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      )}

      {!isLoading && leaderboard && leaderboard.length > 0 ? (
        <Card>
            <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">Rank</TableHead>
                      <TableHead>Player</TableHead>
                      <TableHead>Kills</TableHead>
                      <TableHead className="text-right">Score</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leaderboard.map((entry, index) => (
                      <TableRow key={entry.id} className={cn(
                        index < 3 && 'bg-muted/50'
                      )}>
                        <TableCell className="font-bold text-lg">
                           <div className="flex items-center justify-center h-10 w-10">
                             {entry.rank === 1 && <Trophy className="h-6 w-6 text-yellow-500" />}
                             {entry.rank === 2 && <Trophy className="h-6 w-6 text-gray-400" />}
                             {entry.rank === 3 && <Trophy className="h-6 w-6 text-yellow-700" />}
                             {entry.rank > 3 && entry.rank}
                           </div>
                        </TableCell>
                        <TableCell className="font-medium">
                            <div className="flex items-center gap-3">
                                <Avatar className="h-10 w-10">
                                    <AvatarImage src={entry.avatarUrl} alt={entry.playerName} />
                                    <AvatarFallback>{getInitials(entry.playerName)}</AvatarFallback>
                                </Avatar>
                                <span>{entry.playerName}</span>
                            </div>
                        </TableCell>
                        <TableCell>
                            <div className="flex items-center gap-2">
                                <Shield className="h-4 w-4 text-primary" />
                                {entry.kills}
                            </div>
                        </TableCell>
                        <TableCell className="text-right">
                           <div className="flex items-center justify-end gap-2 font-semibold">
                                <Star className="h-4 w-4 text-accent" />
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
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
                <Trophy className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-xl font-semibold">No Leaderboard Yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">Top player rankings will appear here once they are published.</p>
            </div>
         )
      )}
    </div>
  );
}