'use client';

import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { WalletTopupRequest } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format, isBefore, subHours } from 'date-fns';
import { History, ArrowDownToLine, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function WalletHistoryPage() {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const topupsRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/walletTopups`) : null, [firestore, user]);
  const topupsQuery = useMemoFirebase(() => topupsRef ? query(topupsRef, orderBy('requestedAt', 'desc')) : null, [topupsRef]);
  const { data: topups, isLoading } = useCollection<WalletTopupRequest>(topupsQuery);

  const verifyPayment = async (orderId: string) => {
    if (!user) return;
    setVerifyingId(orderId);
    try {
      const token = await user.getIdToken();
      const response = await fetch('/api/cashfree/verify-payment', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ order_id: orderId }),
      });
      const data = await response.json();
      if (data.status === 'success') {
        toast({ title: 'Payment confirmed', description: 'Your wallet has been credited.' });
      } else {
        toast({ title: 'Payment status', description: data.message || 'Still processing.' });
      }
    } catch (e) {
      toast({ title: 'Verification failed', description: 'Check your internet connection.', variant: 'destructive' });
    } finally {
      setVerifyingId(null);
    }
  };

  const statusVariant = (status: string) => {
    if (status === 'success') return 'default';
    if (status === 'failed' || status === 'rejected') return 'destructive';
    return 'secondary';
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto w-full pb-8">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Transaction History</h1>
        <p className="text-sm text-muted-foreground">All your wallet top-ups and payment records</p>
      </div>

      <Card className="border-border bg-card rounded-2xl overflow-hidden">
        <CardHeader className="p-5 pb-3 flex flex-row items-center gap-2 border-b border-border bg-[#0A1220]">
          <History className="h-4 w-4 text-primary" />
          <CardTitle className="text-sm font-bold text-foreground">All Top-ups</CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          {isLoading ? (
            <div className="space-y-2.5">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
            </div>
          ) : (
            <div className="space-y-2.5">
              {topups?.map((req) => {
                const requestTime = req.requestedAt?.toDate() || new Date();
                const isExpired = req.status === 'pending' && isBefore(requestTime, subHours(new Date(), 24));
                const displayStatus = isExpired ? 'rejected' : req.status;

                return (
                  <div key={req.id} className="flex items-center justify-between p-4 border border-border rounded-xl bg-[#0A1220] hover:border-primary/40 transition-colors">
                    <div className="min-w-0 space-y-1">
                      <p className="font-bold text-base text-foreground leading-none tabular-nums">₹{req.amount.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">
                        {req.requestedAt ? format(requestTime, 'MMM d, yyyy · h:mm a') : 'Just now'}
                      </p>
                      {req.cf_order_id && (
                        <code className="text-[11px] font-mono text-[#718096] truncate block max-w-[200px] sm:max-w-xs">
                          {req.cf_order_id}
                        </code>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {req.status === 'pending' && !isExpired && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 rounded-lg hover:bg-primary/10 text-primary border border-primary/10" 
                          onClick={() => verifyPayment(req.cf_order_id)}
                          disabled={verifyingId === req.cf_order_id}
                          title="Verify payment"
                        >
                          {verifyingId === req.cf_order_id 
                            ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> 
                            : <RefreshCw className="h-3.5 w-3.5" />
                          }
                        </Button>
                      )}
                      <Badge 
                        variant={statusVariant(displayStatus)}
                        className="text-[10px] font-medium px-2.5 h-5 rounded-md capitalize"
                      >
                        {displayStatus}
                      </Badge>
                    </div>
                  </div>
                );
              })}
              {(!topups || topups.length === 0) && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <ArrowDownToLine className="h-8 w-8 text-muted-foreground/15 mb-3" />
                  <p className="text-sm font-medium text-muted-foreground/40">No transactions yet</p>
                  <p className="text-xs text-muted-foreground/25 mt-1">Your top-up history will appear here</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
