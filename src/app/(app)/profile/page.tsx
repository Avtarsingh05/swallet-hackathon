'use client';
import { ProfileForm } from '@/components/profile/profile-form';
import { useDoc, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { AppUser } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { User, Settings } from 'lucide-react';

export default function ProfilePage() {
  const { firestore } = useFirebase();
  const { user } = useUser();

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: appUser, isLoading } = useDoc<AppUser>(userDocRef);

  return (
    <div className="space-y-4 max-w-2xl md:max-w-full mx-auto w-full pb-6 px-1">
      <div className="space-y-0.5 px-1 pt-1">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Profile</h1>
        <p className="text-xs text-muted-foreground/50">Manage your personal info and payout details</p>
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          {isLoading ? (
            <div className="space-y-4">
                <Skeleton className="h-48 w-full rounded-[2rem]" />
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : appUser ? (
            <ProfileForm appUser={appUser} />
          ) : (
            <div className="py-20 rounded-2xl border-2 border-dashed border-white/5 flex flex-col items-center justify-center text-center gap-2">
              <User className="h-8 w-8 text-muted-foreground/20" />
              <p className="text-xs font-black uppercase tracking-widest text-muted-foreground/40">Profile data unavailable</p>
            </div>
          )}
      </div>
    </div>
  );
}

