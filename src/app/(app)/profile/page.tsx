'use client';

import { ProfileForm } from '@/components/profile/profile-form';
import { useDoc, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { AppUser } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { User } from 'lucide-react';

export default function ProfilePage() {
  const { firestore } = useFirebase();
  const { user } = useUser();

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: appUser, isLoading } = useDoc<AppUser>(userDocRef);

  return (
    <div className="space-y-5 max-w-3xl mx-auto w-full animate-in fade-in duration-500">
      <div className="space-y-1">
        <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Profile
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your account info, verification status, and payout details
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      ) : appUser ? (
        <ProfileForm appUser={appUser} />
      ) : (
        <div className="py-20 rounded-2xl border border-dashed border-border bg-card/50 flex flex-col items-center justify-center text-center gap-2">
          <User className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm font-medium text-muted-foreground">Profile data is unavailable</p>
        </div>
      )}
    </div>
  );
}
