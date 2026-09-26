'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import type { Contest, AppUser } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Trash2, Wallet, Users } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { runTransaction, doc, collection, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const createTeamRegistrationSchema = (isGamingContest: boolean) => {
    const memberSchema = z.object({
        playerName: z.string().min(2, 'Player name must be at least 2 characters.'),
        playerId: z.string().min(3, 'Player ID must be at least 3 characters.'),
    });

    return z.object({
        teamName: z.string().min(2, 'Team name must be at least 2 characters.'),
        members: isGamingContest
            ? z.array(memberSchema).min(1, 'A team must have at least 1 member.').max(4, 'A gaming team can have at most 4 members.')
            : z.array(memberSchema).min(1, 'A hackathon team must have at least one member.'),
    });
}

type TeamRegistrationFormValues = z.infer<ReturnType<typeof createTeamRegistrationSchema>>;

export function RegisterTeamForm({ contest }: { contest: Contest }) {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: appUser } = useDoc<AppUser>(userDocRef);

  const isGamingContest = contest.type !== 'Hackathon';
  const teamRegistrationSchema = useMemo(() => createTeamRegistrationSchema(isGamingContest), [isGamingContest]);

  const { register, control, handleSubmit, formState: { errors, isSubmitting }, watch, setValue } = useForm<TeamRegistrationFormValues>({
    resolver: zodResolver(teamRegistrationSchema),
    defaultValues: {
      teamName: '',
      members: [{ playerName: '', playerId: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'members',
  });

  const members = watch('members');
  const totalAmount = members.length * contest.entryFee;
  const walletBalance = appUser?.walletBalance || 0;
  const hasEnoughWalletBalance = walletBalance >= totalAmount;
  
  useEffect(() => {
    if (user && fields.length > 0 && fields[0].playerName === '') {
        setValue('members.0.playerName', user.displayName || '');
        if (!isGamingContest) {
            setValue('members.0.playerId', user.email || '');
        }
    }
  }, [user, fields, setValue, isGamingContest]);

  const onSubmit = async (data: TeamRegistrationFormValues) => {
    if (!user || !appUser) {
      toast({ title: 'Error', description: 'User data not loaded.', variant: 'destructive' });
      return;
    }
    
    if (!hasEnoughWalletBalance) {
        toast({ title: 'Insufficient Balance', description: 'Please top up your wallet.', variant: 'destructive' });
        return;
    }

    const teamRef = doc(collection(firestore, `contests/${contest.id}/teams`));
    const registrationRef = doc(collection(firestore, `users/${user.uid}/registrations`));
    const contestRef = doc(firestore, 'contests', contest.id);
    const userRef = doc(firestore, 'users', user.uid);

    try {
        await runTransaction(firestore, async (transaction) => {
            const contestDoc = await transaction.get(contestRef);
            const userDoc = await transaction.get(userRef);

            if (!contestDoc.exists()) throw new Error("Contest does not exist!");
            if (!userDoc.exists()) throw new Error("User data not found!");
            
            const currentContest = contestDoc.data() as Contest;
            const userData = userDoc.data() as AppUser;

            // STATUS GUARD - Allow join for upcoming AND live states
            const nonJoinableStatuses = ['ongoing', 'completed', 'cancelled'];
            if (nonJoinableStatuses.includes(currentContest.status)) {
                throw new Error("Entry Denied: This match has already commenced or registration is restricted.");
            }

            const newSlotsFilled = (currentContest.slotsFilled || 0) + data.members.length;

            if (newSlotsFilled > currentContest.totalSlots) {
                throw new Error(`Not enough slots. Only ${currentContest.totalSlots - (currentContest.slotsFilled || 0)} left.`);
            }

            if ((userData.walletBalance || 0) < totalAmount) {
                throw new Error("Insufficient wallet balance.");
            }
            
            // Deduct from wallet
            transaction.update(userRef, { walletBalance: (userData.walletBalance || 0) - totalAmount });
            
            // 1. Create the Team document
            transaction.set(teamRef, {
                name: data.teamName,
                contestId: contest.id,
                leaderUid: user.uid,
                members: data.members,
                paymentAmount: totalAmount,
                createdAt: serverTimestamp(),
                status: 'Registered'
            });

            // 2. Create the user's Registration document
            transaction.set(registrationRef, {
                uid: user.uid,
                contestId: contest.id,
                teamId: teamRef.id,
                timestamp: serverTimestamp(),
                status: 'Registered',
                paymentId: teamRef.id,
                paymentMethod: 'wallet',
            });

            // 3. Update the contest's slots
            transaction.update(contestRef, { slotsFilled: newSlotsFilled });
        });
        
        toast({ title: 'Success!', description: 'Registration confirmed via wallet balance.' });
        router.push('/my-registrations');

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
        toast({ title: 'Registration Error', description: errorMessage, variant: 'destructive' });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="space-y-2">
        <Label htmlFor="teamName" className="text-base font-bold">Team Name</Label>
        <Input 
            id="teamName" 
            placeholder="Enter a cool team name" 
            {...register('teamName')} 
            className={errors.teamName ? 'border-destructive' : ''}
        />
        {errors.teamName && <p className="text-xs text-destructive font-medium">{errors.teamName.message}</p>}
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <Label className="text-base font-bold">Team Members {isGamingContest && "(1-4 players)"}</Label>
        </div>
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-end gap-2 p-4 border rounded-lg bg-card/50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow">
              <div className="space-y-2">
                <Label htmlFor={`members.${index}.playerName`}>Player Name</Label>
                <Input {...register(`members.${index}.playerName`)} placeholder="Member full name" />
                {errors.members?.[index]?.playerName && <p className="text-xs text-destructive">{errors.members[index]?.playerName?.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor={`members.${index}.playerId`}>{isGamingContest ? "Player ID" : "Player ID (Email/GitHub)"}</Label>
                <Input {...register(`members.${index}.playerId`)} placeholder={isGamingContest ? "In-game ID" : "Email or GitHub"} />
                 {errors.members?.[index]?.playerId && <p className="text-xs text-destructive">{errors.members[index]?.playerId?.message}</p>}
              </div>
            </div>
            {fields.length > 1 && (
                <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                    <Trash2 className="h-4 w-4" />
                </Button>
            )}
          </div>
        ))}
        
        <Button type="button" variant="outline" size="sm" onClick={() => append({ playerName: '', playerId: '' })} disabled={isGamingContest && fields.length >= 4}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Member
        </Button>
      </div>

      <div className="space-y-4">
          <Label className="text-base font-bold">Payment Summary</Label>
          <div className="p-4 rounded-lg border bg-muted/20 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-3">
                  <Wallet className="h-5 w-5 text-primary" />
                  <div>
                      <p className="text-sm font-bold">Wallet Payment</p>
                      <p className="text-xs text-muted-foreground">Available: ₹{walletBalance.toLocaleString()}</p>
                  </div>
              </div>
              {!hasEnoughWalletBalance && (
                  <Button asChild variant="outline" size="sm" className="border-primary/50 text-primary">
                      <Link href="/wallet">Add Money</Link>
                  </Button>
              )}
          </div>
      </div>

      <div className="p-6 rounded-lg bg-primary/5 text-center border border-primary/20">
          <Label className="text-muted-foreground uppercase tracking-wider text-[10px] font-bold">Total Entry Fee</Label>
          <p className="text-4xl font-bold text-primary">₹{totalAmount}</p>
          <p className="text-xs text-muted-foreground mt-1">{members.length} player(s) × ₹{contest.entryFee}</p>
      </div>
      
      <Button type="submit" disabled={isSubmitting || !hasEnoughWalletBalance} className="w-full h-12 text-lg font-bold">
        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Confirm & Pay from Wallet'}
      </Button>
      {!hasEnoughWalletBalance && (
          <p className="text-center text-xs text-destructive font-bold uppercase">Insufficient wallet balance to register.</p>
      )}
    </form>
  );
}
