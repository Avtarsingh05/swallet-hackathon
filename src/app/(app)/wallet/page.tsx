'use client';

import { useDoc, useFirebase, useUser, useMemoFirebase, useCollection } from '@/firebase';
import { collection, doc, query, orderBy } from 'firebase/firestore';
import type { AppUser, WalletTopupRequest } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wallet, Zap, Smartphone, Download } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { WithdrawDialog } from '@/components/winnings/withdraw-dialog';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePaymentManager } from '@/lib/use-payment-manager';
import { useHUDSettings } from '@/hooks/use-hud-settings';

const topupSchema = z.object({
  amount: z.coerce.number().min(10, 'Min ₹10.'),
});
type TopupFormValues = z.infer<typeof topupSchema>;

declare global {
  interface Window {
    Cashfree: any;
    Razorpay: any;
  }
}

export default function WalletPage() {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const { isWithdrawalEnabled } = useHUDSettings();

  // ── Active gateway from Firestore (live) ──────────────────────────────────
  const { activeGateway, isLoading: gatewayLoading } = usePaymentManager(firestore);

  const [isProcessing, setIsProcessing] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [cashfreeInstance, setCashfreeInstance] = useState<any>(null);
  const [razorpayReady, setRazorpayReady] = useState(false);

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: appUser, isLoading: userLoading } = useDoc<AppUser>(userDocRef);

  const topupsRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/walletTopups`) : null, [firestore, user]);
  const topupsQuery = useMemoFirebase(() => topupsRef ? query(topupsRef, orderBy('requestedAt', 'desc')) : null, [topupsRef]);
  const { data: topups, isLoading: topupsLoading } = useCollection<WalletTopupRequest>(topupsQuery);

  const { register, handleSubmit, setValue, watch } = useForm<TopupFormValues>({
    resolver: zodResolver(topupSchema),
    defaultValues: { amount: 100 }
  });
  const watchAmount = Number(watch('amount')) || 0;

  // ── Load Cashfree SDK ─────────────────────────────────────────────────────
  const initializeCashfree = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const win = window as any;
    if (win.Cashfree) {
      const env = (process.env.NEXT_PUBLIC_CASHFREE_ENV || 'SANDBOX').toUpperCase();
      const mode = env === 'PRODUCTION' ? 'production' : 'sandbox';
      try {
        const instance = win.Cashfree({ mode });
        if (instance && typeof instance.checkout === 'function') {
          setCashfreeInstance(instance);
          return instance;
        }
      } catch (e) {
        console.error('[Cashfree] SDK init error:', e);
      }
    }
    return null;
  }, []);

  useEffect(() => {
    if (activeGateway !== 'cashfree') return;
    if (typeof window === 'undefined') return;
    const win = window as any;
    if (win.Cashfree) { initializeCashfree(); return; }
    const interval = setInterval(() => {
      if (win.Cashfree) { initializeCashfree(); clearInterval(interval); }
    }, 300);
    return () => clearInterval(interval);
  }, [activeGateway, initializeCashfree]);

  // ── Load Razorpay SDK ─────────────────────────────────────────────────────
  useEffect(() => {
    if (activeGateway !== 'razorpay') return;
    if (typeof window === 'undefined') return;
    if (window.Razorpay) { setRazorpayReady(true); return; }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => setRazorpayReady(true);
    script.onerror = () => console.error('[Razorpay] SDK failed to load');
    document.body.appendChild(script);

    return () => {
      // Don't remove — may be reused
    };
  }, [activeGateway]);

  // ── Verify Cashfree payment ───────────────────────────────────────────────
  const verifyCashfreePayment = async (orderId: string) => {
    if (!user) return;
    setVerifyingId(orderId);
    try {
      const token = await user.getIdToken();
      const response = await fetch('/api/cashfree/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ order_id: orderId }),
      });
      const data = await response.json();
      if (data.status === 'success') {
        toast({ title: 'Success!', description: 'Credits added to your wallet.' });
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Verification failed. Contact support.', variant: 'destructive' });
    } finally {
      setVerifyingId(null);
    }
  };

  // ── Handle Cashfree checkout ──────────────────────────────────────────────
  const handleCashfreePayment = async (values: TopupFormValues) => {
    let activeCashfree = cashfreeInstance || initializeCashfree();
    if (!activeCashfree) {
      toast({ title: 'Gateway Error', description: 'Cashfree is loading. Please refresh and try again.', variant: 'destructive' });
      return;
    }

    const token = await user!.getIdToken();
    const response = await fetch('/api/cashfree/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ uid: user!.uid, amount: values.amount, email: appUser?.email, phone: appUser?.phone, name: appUser?.name }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    await activeCashfree.checkout({
      paymentSessionId: data.payment_session_id,
      redirectTarget: '_modal',
    });

    // Verify after modal closes
    await new Promise(res => setTimeout(res, 3000));
    await verifyCashfreePayment(data.order_id);
  };

  // ── Handle Razorpay checkout ──────────────────────────────────────────────
  const handleRazorpayPayment = async (values: TopupFormValues) => {
    if (!razorpayReady) {
      toast({ title: 'Gateway Loading', description: 'Razorpay is still loading. Please wait a moment.', variant: 'destructive' });
      return;
    }

    const token = await user!.getIdToken();
    const response = await fetch('/api/razorpay/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ uid: user!.uid, amount: values.amount, email: appUser?.email, phone: appUser?.phone, name: appUser?.name }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    return new Promise<void>((resolve, reject) => {
      const rzp = new window.Razorpay({
        key: data.key_id,
        amount: data.amount,
        currency: data.currency,
        order_id: data.order_id,
        name: 'SkillEra',
        description: 'Wallet Top-Up',
        prefill: {
          name: appUser?.name || 'User',
          email: appUser?.email || '',
          contact: appUser?.phone || '',
        },
        theme: { color: '#6366f1' },
        handler: async (rzpResponse: any) => {
          // Verify with our server
          try {
            const verifyToken = await user!.getIdToken();
            const verifyRes = await fetch('/api/razorpay/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${verifyToken}` },
              body: JSON.stringify({
                razorpay_order_id: rzpResponse.razorpay_order_id,
                razorpay_payment_id: rzpResponse.razorpay_payment_id,
                razorpay_signature: rzpResponse.razorpay_signature,
                internal_order_id: data.receipt,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyData.status === 'success') {
              toast({ title: '✅ Payment Successful', description: 'Credits added to your wallet!' });
            } else {
              toast({ title: 'Verification Failed', description: 'Payment recorded but verification failed. Contact support.', variant: 'destructive' });
            }
          } catch (e) {
            toast({ title: 'Error', description: 'Verification failed. Contact support.', variant: 'destructive' });
          }
          resolve();
        },
        modal: {
          ondismiss: () => resolve(),
        },
      });
      rzp.on('payment.failed', (err: any) => {
        toast({ title: 'Payment Failed', description: err.error?.description || 'Payment was declined.', variant: 'destructive' });
        resolve();
      });
      rzp.open();
    });
  };

  // ── Main submit handler — routes to the active gateway ───────────────────
  const onSubmit = async (values: TopupFormValues) => {
    if (!user || !appUser) return;
    if (!activeGateway) {
      toast({ title: 'Payments Disabled', description: 'Payments are currently unavailable. Please contact the administrator.', variant: 'destructive' });
      return;
    }

    setIsProcessing(true);
    try {
      if (activeGateway === 'cashfree') {
        await handleCashfreePayment(values);
      } else if (activeGateway === 'razorpay') {
        await handleRazorpayPayment(values);
      }
    } catch (error: any) {
      toast({ title: 'Payment Error', description: error.message || 'Something went wrong.', variant: 'destructive' });
    } finally {
      setIsProcessing(false);
    }
  };

  // ── Button label logic ────────────────────────────────────────────────────
  const getButtonLabel = () => {
    if (isProcessing) return null;
    if (gatewayLoading) return 'Loading Gateway...';
    if (!activeGateway) return 'Payments Unavailable';
    if (activeGateway === 'cashfree' && !cashfreeInstance) return 'Loading Gateway...';
    if (activeGateway === 'razorpay' && !razorpayReady) return 'Loading Gateway...';
    return `Pay ₹${watchAmount.toLocaleString()}`;
  };

  const isButtonReady = !gatewayLoading && activeGateway && (
    (activeGateway === 'cashfree' && !!cashfreeInstance) ||
    (activeGateway === 'razorpay' && razorpayReady)
  );

  return (
    <div className="space-y-4 max-w-5xl md:max-w-full mx-auto pb-10 px-1">
      <div className="space-y-0.5 px-1">
        <h1 className="text-2xl font-bold tracking-tight text-white">Wallet</h1>
        <p className="text-xs text-muted-foreground/50">Manage your balance</p>
      </div>

      {/* SWallet Download Banner */}
      <Link href="/wallet/get-swallet" className="block mx-1">
        <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-r from-primary/15 via-emerald-900/20 to-primary/5 border border-primary/25 hover:border-primary/40 transition-colors active:scale-[0.98] transition-transform">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
              <Smartphone className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs font-black text-white uppercase tracking-wide leading-tight">Get SWallet App</p>
              <p className="text-[10px] text-muted-foreground/60 font-medium">Withdrawals processed via SWallet</p>
            </div>
          </div>
          <div className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-black text-[10px] font-black uppercase tracking-widest">
            <Download className="h-3 w-3" />
            Download
          </div>
        </div>
      </Link>

      <Card className="border-primary/20 bg-primary/5 rounded-2xl overflow-hidden">
        <CardContent className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-primary/20 p-2.5 rounded-xl border border-primary/20">
              <Wallet className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground/50 font-medium">Available Balance</p>
              {userLoading ? <Skeleton className="h-7 w-24" /> : <p className="text-3xl font-bold text-primary">₹{(appUser?.walletBalance || 0).toLocaleString()}</p>}
            </div>
          </div>
          {/* Withdraw option removed from SkillEra client */}
        </CardContent>
      </Card>

      <div className="grid gap-4">
        <Card className="border-white/5 bg-card/40 rounded-2xl overflow-hidden shadow-lg">
          <CardHeader className="p-5 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold text-white">Add Credits</CardTitle>
            {!gatewayLoading && activeGateway && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground/50 border border-white/8 rounded-full px-2.5 py-0.5">
                <Zap className="h-3 w-3 text-primary" />
                {activeGateway === 'cashfree' ? 'Cashfree' : 'Razorpay'}
              </span>
            )}
          </CardHeader>
          <CardContent className="p-5 pt-2">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-1.5">
                    {[100, 200, 500, 1000, 2000, 5000].map(amt => (
                      <button
                        key={amt}
                        type="button"
                        className={cn(
                          "h-10 rounded-lg border transition-all font-black text-xs",
                          watchAmount === amt ? "bg-primary text-primary-foreground border-primary" : "bg-white/5 border-white/10 text-muted-foreground"
                        )}
                        onClick={() => setValue('amount', amt)}
                      >
                        ₹{amt}
                      </button>
                    ))}
                  </div>
                  <div className="relative mt-2">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary font-black text-xl">₹</span>
                    <Input
                      type="number"
                      {...register('amount')}
                      className="h-12 font-black text-xl pl-10 rounded-xl bg-white/5 border-white/10"
                    />
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-sm font-black uppercase rounded-xl"
                disabled={isProcessing || !isButtonReady}
              >
                {isProcessing && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                {getButtonLabel()}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-white/5 bg-card/40 rounded-2xl overflow-hidden">
          <CardHeader className="p-5 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold text-white">Recent Transactions</CardTitle>
            <Link href="/wallet/history" className="text-xs font-medium text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="p-5 pt-2">
            <div className="grid grid-cols-2 gap-2">
              {topups?.slice(0, 4).map((req) => (
                <div key={req.id} className="p-3 border border-white/5 rounded-xl bg-white/[0.02] flex flex-col justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-white">₹{req.amount}</p>
                    <p className="text-xs text-muted-foreground/50">{req.requestedAt ? format(req.requestedAt.toDate(), 'MMM d, yyyy') : 'Just now'}</p>
                  </div>
                  <Badge variant={req.status === 'success' ? 'default' : 'secondary'} className="text-[10px] h-5 w-fit">
                    {req.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

