'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Contest, Registration } from '@/lib/types';
import { Clock, Gamepad2, Zap, ArrowRight } from 'lucide-react';
import { format, isAfter } from 'date-fns';
import { Icons } from '@/components/icons';
import { RegisterButton } from './register-button';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

type ContestCardProps = {
    contest: Contest;
    isRegistered: boolean;
    registrationStatus?: Registration['status'];
};

function CountdownTimer({ targetDate }: { targetDate: Date }) {
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const distance = targetDate.getTime() - currentTime.getTime();

    if (distance <= 0) {
        return <span className="text-primary animate-pulse flex items-center gap-1 font-black text-[7px] uppercase tracking-widest"><Zap className="h-1.5 w-1.5 fill-current" /> LIVE</span>;
    }

    const hoursLeftTotal = distance / (1000 * 60 * 60);

    if (hoursLeftTotal > 24) {
        return (
            <div className="flex items-center gap-1 text-muted-foreground/80 font-bold uppercase tracking-tight">
                <span className="text-[7px]">{format(targetDate, 'MMM d')}</span>
            </div>
        );
    }

    const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

    return (
        <div className={cn(
            "flex items-center gap-0.5 font-mono font-black tabular-nums text-[8px]",
            h === 0 && m < 60 ? "text-red-500" : "text-muted-foreground"
        )}>
            <span>{h > 0 && `${h}h `}{m}m</span>
        </div>
    );
}

export function ContestCard({ contest, isRegistered, registrationStatus }: ContestCardProps) {
  const startTime = new Date(contest.startTime.seconds * 1000);
  const now = new Date();
  const isStarted = isAfter(now, startTime);
  
  const isValidUrl = (url: string | null | undefined): boolean => {
    if (!url) return false;
    try {
      new URL(url);
      return true;
    } catch {
      return url.startsWith('/') || url.startsWith('data:');
    }
  };

  return (
    <Card className="flex flex-col overflow-hidden h-full border-white/5 bg-card/40 backdrop-blur-xl transition-all duration-500 hover:border-primary/30 rounded-xl group">
      <Link href={`/contests/${contest.id}`} className="block relative aspect-[16/10] w-full overflow-hidden bg-muted/20">
          {isValidUrl(contest.image) ? (
            <Image
                src={contest.image}
                alt={contest.name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-80"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
                <Gamepad2 className="h-4 w-4 text-muted-foreground/20" />
            </div>
          )}
          
          <div className="absolute top-1 right-1 p-0.5 bg-black/60 backdrop-blur-md rounded border border-white/10 scale-50 origin-top-right">
              <Icons.GameType type={contest.type} />
          </div>
          
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80" />
          
          <div className="absolute bottom-1 left-1 flex gap-1">
              <Badge className={cn(
                  "text-[6px] font-black uppercase px-1 py-0 rounded border border-white/10",
                  isStarted ? "bg-destructive text-white" : (contest.matchType === 'premium' ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground")
              )}>
                  {isStarted ? 'LIVE' : (contest.matchType === 'premium' ? 'PRM' : 'STD')}
              </Badge>
          </div>
      </Link>
      
      <CardHeader className="p-1.5 pb-1 space-y-0">
        <Link href={`/contests/${contest.id}`}>
            <CardTitle className="text-[10px] leading-tight line-clamp-1 uppercase tracking-tight font-black group-hover:text-primary transition-colors">{contest.name}</CardTitle>
        </Link>
        <CountdownTimer targetDate={startTime} />
      </CardHeader>

      <CardContent className="flex-grow p-1.5 pt-0.5 space-y-1">
        <div className="grid gap-0.5">
            <div className="flex justify-between items-center px-1 rounded bg-white/[0.03] border border-white/5">
                <span className="text-[6px] text-muted-foreground font-black uppercase">Prize</span>
                <span className="text-[9px] font-black text-primary italic">₹{contest.prize}</span>
            </div>
            <div className="flex justify-between items-center px-1 rounded bg-white/[0.03] border border-white/5">
                <span className="text-[6px] text-muted-foreground font-black uppercase">Fee</span>
                <span className="text-[9px] font-black text-white">₹{contest.entryFee}</span>
            </div>
        </div>
      </CardContent>

      <div className="p-1.5 pt-0">
        <RegisterButton contest={contest} isRegistered={isRegistered} registrationStatus={registrationStatus} />
      </div>
    </Card>
  );
}
