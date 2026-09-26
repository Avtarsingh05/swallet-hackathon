'use client';

import { useCollection, useDoc, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection, doc, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore';
import type { UserNotification, AppUser } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Bell, Loader2, Megaphone, Inbox } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ScrollArea } from '../ui/scroll-area';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

export function UserNotifications() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const [unreadCount, setUnreadCount] = useState(0);

  const notificationsRef = useMemoFirebase(() => collection(firestore, 'userNotifications'), [firestore]);
  const notificationsQuery = useMemoFirebase(() => query(notificationsRef, orderBy('createdAt', 'desc')), [notificationsRef]);
  const { data: notifications, isLoading: notificationsLoading } = useCollection<UserNotification>(notificationsQuery);
  
  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
  const { data: appUser, isLoading: userLoading } = useDoc<AppUser>(userDocRef);

  useEffect(() => {
    if (notifications && appUser) {
      const lastRead = appUser.lastNotificationReadTimestamp?.toMillis() || 0;
      const newCount = notifications.filter(n => n.createdAt.toMillis() > lastRead).length;
      setUnreadCount(newCount);
    }
  }, [notifications, appUser]);

  const handleOpenChange = async (open: boolean) => {
    if (open && unreadCount > 0 && user) {
        const userRef = doc(firestore, 'users', user.uid);
        try {
            await updateDoc(userRef, { lastNotificationReadTimestamp: serverTimestamp() });
            setUnreadCount(0);
        } catch (error) {
            console.error("Failed to update last read timestamp", error);
        }
    }
  };

  const isLoading = notificationsLoading || userLoading;

  return (
    <Popover onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-full hover:bg-white/10 transition-colors">
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          ) : (
            <>
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[9px] font-black text-destructive-foreground animate-in zoom-in ring-2 ring-background">
                  {unreadCount}
                </span>
              )}
            </>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[calc(100vw-2rem)] sm:w-96 p-0 bg-background/60 backdrop-blur-xl border-white/10 shadow-2xl overflow-hidden rounded-2xl" align="end" sideOffset={12}>
        <div className="p-5 border-b border-white/5 bg-white/5">
            <h4 className="font-headline font-black uppercase tracking-widest text-sm text-primary flex items-center gap-2">
                <Megaphone className="h-4 w-4" /> Inbox
            </h4>
            <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-tighter">Broadcasts and updates from Admin</p>
        </div>
        <ScrollArea className="h-[60vh] sm:h-96">
            <div className="p-4 space-y-3">
                {notifications && notifications.length > 0 ? (
                    notifications.map(n => {
                        const isNew = appUser?.lastNotificationReadTimestamp 
                            ? n.createdAt.toMillis() > appUser.lastNotificationReadTimestamp.toMillis()
                            : true;

                        return (
                            <div key={n.id} className={cn(
                                "p-4 rounded-xl border transition-all duration-300",
                                isNew ? "bg-primary/5 border-primary/20 shadow-lg shadow-primary/5" : "bg-card/40 border-white/5"
                            )}>
                                <div className="flex justify-between items-start gap-2 mb-1">
                                    <p className="font-bold text-sm leading-tight">{n.title}</p>
                                    {isNew && <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0 mt-1 animate-pulse" />}
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed italic">{n.message}</p>
                                <p className="text-[9px] text-muted-foreground/40 font-black uppercase tracking-tighter mt-3 flex items-center gap-1">
                                    {formatDistanceToNow(n.createdAt.toDate(), { addSuffix: true })}
                                </p>
                            </div>
                        )
                    })
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                        <div className="bg-muted/20 p-4 rounded-full">
                            <Inbox className="h-8 w-8 text-muted-foreground/20" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-bold">Nothing here yet</p>
                            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">We'll notify you when battle calls</p>
                        </div>
                    </div>
                )}
            </div>
        </ScrollArea>
        <div className="p-3 bg-white/5 border-t border-white/5 text-center">
            <p className="text-[8px] text-muted-foreground/30 font-black uppercase tracking-widest">Skill Era Platform Notifications</p>
        </div>
      </PopoverContent>
    </Popover>
  );
}
