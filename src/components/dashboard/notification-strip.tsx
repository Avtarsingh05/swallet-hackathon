'use client';

import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { SiteAnnouncement } from '@/lib/types';
import { Megaphone } from 'lucide-react';
import { cn } from '@/lib/utils';

export function NotificationStrip() {
    const { firestore } = useFirebase();
    
    const announcementsRef = useMemoFirebase(() => collection(firestore, 'notifications'), [firestore]);
    const { data: announcements, isLoading } = useCollection<SiteAnnouncement>(announcementsRef);

    const activeAnnouncement = useMemoFirebase(() => {
        if (!announcements) return null;
        const active = announcements.find(n => n.isActive);
        return active || null;
    }, [announcements]);

    if (isLoading || !activeAnnouncement) {
        return null;
    }

    return (
        <div className={cn(
            'flex items-center px-3 py-1.5 rounded-lg border border-white/5 shadow-sm transition-all duration-500 animate-in fade-in slide-in-from-top-1',
            activeAnnouncement.priority === 'important' ? 'bg-accent/10 border-accent/20 text-accent' : 'bg-white/5 text-muted-foreground'
        )}>
            <Megaphone className={cn("h-3 w-3 mr-2 shrink-0", activeAnnouncement.priority === 'important' ? 'text-accent' : 'text-primary')} />
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-tight truncate">
                {activeAnnouncement.message}
            </p>
        </div>
    );
}
