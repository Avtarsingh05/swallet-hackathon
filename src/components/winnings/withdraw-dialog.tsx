
'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { AppUser, WithdrawalRequest } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { collection, addDoc, serverTimestamp, query, where } from 'firebase/firestore';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const withdrawalSchema = z.object({
  upiId: z.string().min(3, 'Please enter a valid UPI ID.'),
  amount: z.coerce.number().min(10, 'Minimum withdrawal is ₹10.'),
});

type WithdrawalFormValues = z.infer<typeof withdrawalSchema>;

interface WithdrawDialogProps {
  totalWinnings: number;
  appUser: AppUser;
}

export function WithdrawDialog({ totalWinnings, appUser }: WithdrawDialogProps) {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const withdrawalsRef = useMemoFirebase(() => appUser ? collection(firestore, `users/${appUser.uid}/withdrawalRequests`) : null, [firestore, appUser]);
  const pendingQuery = useMemoFirebase(() => withdrawalsRef ? query(withdrawalsRef, where('status', '==', 'pending')) : null, [withdrawalsRef]);
  const { data: pendingRequests, isLoading: pendingLoading } = useCollection<WithdrawalRequest>(pendingQuery);

  const hasPendingRequest = useMemo(() => (pendingRequests ? pendingRequests.length > 0 : false), [pendingRequests]);

  const { register, handleSubmit, formState: { errors }, watch } = useForm<WithdrawalFormValues>({
    resolver: zodResolver(withdrawalSchema),
    defaultValues: {
      upiId: appUser.upiId || '',
      amount: totalWinnings,
    },
  });

  const watchAmount = watch('amount');

  const handleWithdrawal = async (data: WithdrawalFormValues) => {
    if (data.amount > totalWinnings) {
        toast({ title: 'Insufficient Funds', description: 'You cannot withdraw more than your balance.', variant: 'destructive' });
        return;
    }
    setIsSubmitting(true);
    try {
      await addDoc(collection(firestore, `users/${appUser.uid}/withdrawalRequests`), {
        uid: appUser.uid,
        userName: appUser.name,
        userEmail: appUser.email,
        amount: data.amount,
        upiId: data.upiId,
        status: 'pending',
        requestedAt: serverTimestamp(),
      });
      
      toast({
        title: 'Request Submitted',
        description: `Your request to withdraw ₹${data.amount} has been sent. Funds will be deducted upon approval.`,
      });
      setOpen(false);
    } catch (error) {
      toast({ title: 'Request Failed', description: 'Could not submit your request.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const disabledReason = hasPendingRequest 
    ? "You already have a pending withdrawal request." 
    : totalWinnings <= 0 
    ? "No balance to withdraw."
    : "";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
             <div tabIndex={0} className={disabledReason ? 'cursor-not-allowed' : ''}>
              <Button disabled={totalWinnings < 10 || hasPendingRequest || pendingLoading} onClick={() => setOpen(true)}>
                  {pendingLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Withdraw Funds
              </Button>
            </div>
          </TooltipTrigger>
          {disabledReason && <TooltipContent><p>{disabledReason}</p></TooltipContent>}
        </Tooltip>
      </TooltipProvider>

      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit(handleWithdrawal)}>
          <DialogHeader>
            <DialogTitle>Request Withdrawal</DialogTitle>
            <DialogDescription>Withdraw your winnings to your UPI ID.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label>Maximum Withdrawable</Label>
                <p className="text-2xl font-bold text-primary">₹{totalWinnings.toLocaleString()}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Amount to Withdraw (₹)</Label>
              <Input id="amount" type="number" {...register('amount')} />
              {errors.amount && <p className="text-xs text-destructive">{errors.amount.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="upiId">Confirm UPI ID</Label>
              <Input id="upiId" {...register('upiId')} />
              {errors.upiId && <p className="text-xs text-destructive">{errors.upiId.message}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting || (watchAmount || 0) > totalWinnings}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Request
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
