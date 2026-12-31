'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Contest, Registration } from '@/lib/types';
import { Clock, Gamepad2, Zap, Trophy } from 'lucide-react';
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
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const distance = targetDate.getTime() - currentTime.getTime();

  if (distance <= 0) {
    return (
      <span className="inline-flex items-center gap-1 text-primary font-semibold text-[11px] sm:text-xs">
        <Zap className="h-3 w-3 fill-current shrink-0" /> Live now
      </span>
    );
  }

  const hoursLeftTotal = distance / (1000 * 60 * 60);
  if (hoursLeftTotal > 24) {
    return (
      <span className="inline-flex items-center gap-1 text-muted-foreground text-[11px] sm:text-xs truncate">
        <Clock className="h-3 w-3 shrink-0" />
        <span className="truncate">{format(targetDate, 'MMM d · h:mm a')}</span>
      </span>
    );
  }

  const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-medium tabular-nums text-[11px] sm:text-xs truncate',
        h === 0 && m < 60 ? 'text-[#FCD34D]' : 'text-muted-foreground'
      )}
    >
      <Clock className="h-3 w-3 shrink-0" />
      <span>{h > 0 ? `${h}h ` : ''}{m}m left</span>
    </span>
  );
}

export function ContestCard({ contest, isRegistered, registrationStatus }: ContestCardProps) {
  const startTime = new Date(contest.startTime.seconds * 1000);
  const isStarted = isAfter(new Date(), startTime);
  const [imgFailed, setImgFailed] = useState(false);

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
    <Card className="flex flex-col overflow-hidden h-full border-border bg-card hover:border-primary/40 transition-all duration-200 rounded-xl sm:rounded-2xl group min-w-0">
      <Link
        href={`/contests/${contest.id}`}
        className="block relative aspect-[16/10] w-full overflow-hidden bg-[#0A1220]"
      >
        {isValidUrl(contest.image) && !imgFailed ? (
          <Image
            src={contest.image}
            alt={contest.name}
            fill
            sizes="(max-width: 1024px) 50vw, 25vw"
            onError={() => setImgFailed(true)}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#0E1928] to-[#050914]">
            <Gamepad2 className="h-6 w-6 sm:h-8 sm:w-8 text-primary/60" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#0E1928] via-transparent to-[#050914]/25" />

        <div className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 p-1 sm:p-1.5 bg-[#050914]/80 backdrop-blur-md rounded-md sm:rounded-lg border border-white/10 scale-75 sm:scale-100 origin-top-right">
          <Icons.GameType type={contest.type} />
        </div>

        <div className="absolute bottom-1.5 left-1.5 sm:bottom-2.5 sm:left-2.5 flex items-center gap-1">
          {isStarted ? (
            <Badge variant="destructive" className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 uppercase tracking-wider leading-none">
              Live
            </Badge>
          ) : contest.matchType === 'premium' ? (
            <Badge variant="info" className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 uppercase tracking-wider leading-none">
              PRM
            </Badge>
          ) : (
            <Badge variant="success" className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 uppercase tracking-wider leading-none">
              STD
            </Badge>
          )}
        </div>
      </Link>

      <CardHeader className="p-2.5 sm:p-3.5 pb-1.5 sm:pb-2 space-y-1 min-w-0">
        <Link href={`/contests/${contest.id}`} className="block min-w-0">
          <CardTitle className="text-xs sm:text-sm md:text-base font-bold leading-snug line-clamp-1 text-foreground group-hover:text-primary transition-colors">
            {contest.name}
          </CardTitle>
        </Link>
        <CountdownTimer targetDate={startTime} />
      </CardHeader>

      <CardContent className="flex-grow p-2.5 sm:p-3.5 pt-0.5 sm:pt-1">
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
          <div className="rounded-lg sm:rounded-xl bg-[#0A1220] border border-border px-2 py-1.5 sm:px-2.5 sm:py-2 min-w-0">
            <span className="flex items-center gap-0.5 sm:gap-1 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              <Trophy className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-primary shrink-0" /> Prize
            </span>
            <span className="block text-xs sm:text-sm font-bold text-primary tabular-nums truncate mt-0.5">
              ₹{contest.prize}
            </span>
          </div>
          <div className="rounded-lg sm:rounded-xl bg-[#0A1220] border border-border px-2 py-1.5 sm:px-2.5 sm:py-2 min-w-0">
            <span className="block text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Fee
            </span>
            <span className="block text-xs sm:text-sm font-bold text-foreground tabular-nums truncate mt-0.5">
              {contest.entryFee > 0 ? `₹${contest.entryFee}` : 'Free'}
            </span>
          </div>
        </div>
      </CardContent>

      <div className="p-2.5 sm:p-3.5 pt-0">
        <RegisterButton
          contest={contest}
          isRegistered={isRegistered}
          registrationStatus={registrationStatus}
        />
      </div>
    </Card>
  );
}
