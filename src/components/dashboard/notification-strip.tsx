'use client';

import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { SiteAnnouncement } from '@/lib/types';
import { Megaphone, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function NotificationStrip() {
  const { firestore } = useFirebase();

  const announcementsRef = useMemoFirebase(() => collection(firestore, 'notifications'), [firestore]);
  const { data: announcements, isLoading } = useCollection<SiteAnnouncement>(announcementsRef);

  const activeAnnouncement = useMemoFirebase(() => {
    if (!announcements) return null;
    return announcements.find((n) => n.isActive) || null;
  }, [announcements]);

  if (isLoading || !activeAnnouncement) {
    return null;
  }

  const isImportant = activeAnnouncement.priority === 'important';

  return (
    <div
      role="status"
      className={cn(
        'flex items-start sm:items-center gap-2.5 px-3.5 py-2.5 rounded-xl border transition-colors',
        isImportant
          ? 'bg-accent/10 border-accent/30 text-[#E0F2FE]'
          : 'bg-[#0E1928] border-border text-foreground'
      )}
    >
      <span
        className={cn(
          'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg mt-0.5 sm:mt-0',
          isImportant ? 'bg-accent/20 text-accent' : 'bg-primary/15 text-primary'
        )}
      >
        {isImportant ? <AlertTriangle className="h-3.5 w-3.5" /> : <Megaphone className="h-3.5 w-3.5" />}
      </span>
      <p className="text-xs sm:text-[13px] font-medium leading-snug text-foreground">
        {activeAnnouncement.message}
      </p>
    </div>
  );
}
