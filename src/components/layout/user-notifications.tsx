'use client';

import { useCollection, useDoc, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection, doc, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore';
import type { UserNotification, AppUser } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Bell, Megaphone, Inbox } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ScrollArea } from '../ui/scroll-area';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

export function UserNotifications() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const [unreadCount, setUnreadCount] = useState(0);

  const notificationsRef = useMemoFirebase(() => collection(firestore, 'userNotifications'), [firestore]);
  const notificationsQuery = useMemoFirebase(
    () => query(notificationsRef, orderBy('createdAt', 'desc')),
    [notificationsRef]
  );
  const { data: notifications, isLoading: notificationsLoading } =
    useCollection<UserNotification>(notificationsQuery);

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: appUser, isLoading: userLoading } = useDoc<AppUser>(userDocRef);

  useEffect(() => {
    if (notifications && appUser) {
      const lastRead = appUser.lastNotificationReadTimestamp?.toMillis() || 0;
      const newCount = notifications.filter((n) => n.createdAt?.toMillis() > lastRead).length;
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
        console.error('Failed to update last read timestamp', error);
      }
    }
  };

  const isLoading = notificationsLoading || userLoading;

  return (
    <Popover onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9 rounded-xl hover:bg-white/[0.06] transition-colors shrink-0"
          aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : 'Notifications'}
        >
          {isLoading ? (
            <Bell className="h-4 w-4 text-muted-foreground animate-pulse" />
          ) : (
            <>
              <Bell className="h-4 w-4 text-foreground" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white ring-2 ring-[#0A1220]">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[calc(100vw-1.5rem)] max-w-sm p-0 bg-[#121F30] border-border shadow-2xl overflow-hidden rounded-2xl"
        align="end"
        sideOffset={10}
      >
        <div className="px-4 py-3.5 border-b border-border bg-[#0A1220]">
          <h4 className="font-headline font-bold text-sm text-foreground flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-primary" /> Notifications
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">Match alerts and platform updates</p>
        </div>
        <ScrollArea className="h-[55vh] sm:h-80">
          <div className="p-3 space-y-2.5">
            {notifications && notifications.length > 0 ? (
              notifications.map((n) => {
                const isNew = appUser?.lastNotificationReadTimestamp
                  ? n.createdAt?.toMillis() > appUser.lastNotificationReadTimestamp.toMillis()
                  : true;

                return (
                  <div
                    key={n.id}
                    className={cn(
                      'p-3.5 rounded-xl border transition-colors',
                      isNew
                        ? 'bg-primary/10 border-primary/25'
                        : 'bg-[#0E1928] border-border'
                    )}
                  >
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <p className="font-semibold text-sm text-foreground leading-snug">{n.title}</p>
                      {isNew && (
                        <span className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1.5" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{n.message}</p>
                    {n.createdAt && (
                      <p className="text-[11px] text-[#718096] mt-2">
                        {formatDistanceToNow(n.createdAt.toDate(), { addSuffix: true })}
                      </p>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center py-14 text-center space-y-3">
                <div className="bg-[#0A1220] border border-border p-3.5 rounded-2xl">
                  <Inbox className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-foreground">All caught up</p>
                  <p className="text-xs text-muted-foreground">
                    We will notify you when matches or updates arrive.
                  </p>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
