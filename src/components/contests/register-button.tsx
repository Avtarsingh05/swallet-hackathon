'use client';

import { useState } from 'react';
import { useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { Contest, AppUser, Registration } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { doc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

type RegisterButtonProps = {
  contest: Contest;
  isRegistered: boolean;
  registrationStatus?: Registration['status'];
};

export function RegisterButton({ contest, isRegistered, registrationStatus }: RegisterButtonProps) {
  const { user } = useUser();
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
  const { data: appUser, isLoading: isAppUserLoading } = useDoc<AppUser>(userDocRef);
  
  const handleRegistration = () => {
    if (isAppUserLoading || !appUser || !user) {
      toast({ title: 'Please wait', description: 'User data is still loading.' });
      return;
    }

    // Lock registration only for ongoing, completed or cancelled statuses
    const lockedStatuses = ['ongoing', 'completed', 'cancelled'];
    if (lockedStatuses.includes(contest.status)) {
        toast({ title: 'Entry Denied', description: 'Registration for this battle is closed.', variant: 'destructive' });
        return;
    }

    // Enforce mandatory profile details for registration
    if (!appUser?.upiId || appUser.upiId.trim() === '') {
      toast({
        title: 'UPI ID Required',
        description: 'Please add your UPI ID to your profile for payout verification before registering.',
        variant: 'destructive',
      });
      router.push('/profile');
      return;
    }

    if (!appUser?.phone || appUser.phone.trim() === '') {
      toast({
        title: 'WhatsApp Required',
        description: 'Please add your WhatsApp number to your profile for match coordination before registering.',
        variant: 'destructive',
      });
      router.push('/profile');
      return;
    }
    
    router.push(`/contests/${contest.id}/register-team`);
  };

  const isFull = contest.slotsFilled >= contest.totalSlots;
  const isLocked = ['ongoing', 'completed', 'cancelled'].includes(contest.status);

  if (isLocked) {
    if (isRegistered && registrationStatus === 'Registered') {
        return (
            <Button asChild size="sm" className="w-full h-7 text-[10px] font-bold">
                <Link href="/my-registrations">Enter Arena</Link>
            </Button>
        );
    }
    return <Button disabled size="sm" className="w-full h-7 text-[10px] font-bold">Entry Closed</Button>;
  }

  if (isRegistered) {
     switch (registrationStatus) {
      case 'Registered':
      case 'Pending Approval':
      case 'Pending Payment':
        return (
            <Button asChild size="sm" className="w-full h-7 text-[10px] font-bold">
                <Link href="/my-registrations">
                    {registrationStatus === 'Registered' ? 'View' : 'Status'}
                </Link>
            </Button>
        );
      case 'Rejected':
      case 'Cancelled':
        // Allow re-registration if previously rejected or cancelled
        break; 
      default:
        return (
            <Button asChild size="sm" className="w-full h-7 text-[10px] font-bold">
                <Link href="/my-registrations">
                    Status
                </Link>
            </Button>
        );
    }
  }

  if (isFull) {
    return <Button disabled size="sm" className="w-full h-7 text-[10px] font-bold">Full</Button>;
  }

  const buttonLoading = isAppUserLoading || isLoading;

  return (
      <Button
        onClick={handleRegistration}
        disabled={buttonLoading}
        size="sm"
        className="w-full h-7 text-[10px] font-black uppercase tracking-tighter bg-accent text-accent-foreground hover:bg-accent/90"
      >
        {buttonLoading && <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />}
        Join Battle
      </Button>
  );
}
