'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useUser, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { collection, doc, query, orderBy, limit, updateDoc } from 'firebase/firestore';
import type { AppUser, WalletTopupRequest } from '@/lib/types';
import { 
  executeTransfer, createWithdrawalRequest, type LedgerEntry 
} from '@/lib/swallet-service';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { usePaymentManager } from '@/lib/use-payment-manager';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import QRCode from 'react-qr-code';
import { Scanner } from '@yudiel/react-qr-scanner';
import { 
  Loader2, Wallet, ArrowUpRight, ArrowDownLeft, Send, 
  QrCode, LogOut, ArrowRightLeft, ShieldCheck,
  CheckCircle2, Clock, Download, Plus, History, Home, CreditCard, ChevronRight
} from 'lucide-react';

declare global {
  interface Window {
    Cashfree: any;
    Razorpay: any;
  }
}

type TabName = 'home' | 'add' | 'history' | 'withdrawals';

export default function SWalletDashboardPage() {
  const { firestore, auth, user, loading: authLoading } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<TabName>('home');

  const { activeGateway, isLoading: gatewayLoading } = usePaymentManager(firestore);

  const [isProcessing, setIsProcessing] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [cashfreeInstance, setCashfreeInstance] = useState<any>(null);
  const [razorpayReady, setRazorpayReady] = useState(false);
  const [depositAmount, setDepositAmount] = useState(100);

  // Transfer
  const [recipientEmail, setRecipientEmail] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferDesc, setTransferDesc] = useState('');
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  // Withdrawal
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawUpiId, setWithdrawUpiId] = useState('');
  const [withdrawConfirmEmail, setWithdrawConfirmEmail] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  // QR
  const [qrOpen, setQrOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);

  const handleScan = (result: any) => {
    if (result && result.length > 0 && result[0]?.rawValue) {
      const value = result[0].rawValue;
      if (value.startsWith('swallet:')) {
        const email = value.replace('swallet:', '');
        setRecipientEmail(email);
        setScannerOpen(false);
        if (!appUser?.swalletPin) { setSetPinOpen(true); } 
        else { setPin(''); setTransferOpen(true); }
      } else {
        toast({ title: 'Invalid QR', description: 'Not a valid SWallet QR code.', variant: 'destructive' });
      }
    }
  };

  // PIN
  const [pin, setPin] = useState('');
  const [setPinOpen, setSetPinOpen] = useState(false);
  const [pinPromptOpen, setPinPromptOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ type: 'transfer' | 'withdraw' } | null>(null);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isSettingPin, setIsSettingPin] = useState(false);

  // Firestore
  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: appUser, isLoading: userLoading } = useDoc<AppUser>(userDocRef);

  const ledgerRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/ledger`) : null, [firestore, user]);
  const ledgerQuery = useMemoFirebase(() => ledgerRef ? query(ledgerRef, orderBy('timestamp', 'desc'), limit(20)) : null, [ledgerRef]);
  const { data: ledgerEntries, isLoading: ledgerLoading } = useCollection<LedgerEntry>(ledgerQuery);

  const topupsRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/walletTopups`) : null, [firestore, user]);
  const topupsQuery = useMemoFirebase(() => topupsRef ? query(topupsRef, orderBy('requestedAt', 'desc'), limit(15)) : null, [topupsRef]);
  const { data: topups, isLoading: topupsLoading } = useCollection<WalletTopupRequest>(topupsQuery);

  const withdrawalsRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/withdrawalRequests`) : null, [firestore, user]);
  const withdrawalsQuery = useMemoFirebase(() => withdrawalsRef ? query(withdrawalsRef, orderBy('requestedAt', 'desc'), limit(10)) : null, [withdrawalsRef]);
  const { data: withdrawals, isLoading: withdrawalsLoading } = useCollection<any>(withdrawalsQuery);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/swallet/login');
  }, [user, authLoading, router]);

  // ── Cashfree SDK ─────────────────────────────────────────────────────────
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
      } catch (e) { console.error('[Cashfree] SDK init error:', e); }
    }
    return null;
  }, []);

  useEffect(() => {
    if (activeGateway !== 'cashfree') return;
    const win = window as any;
    if (win.Cashfree) { initializeCashfree(); return; }
    const interval = setInterval(() => { if (win.Cashfree) { initializeCashfree(); clearInterval(interval); } }, 300);
    return () => clearInterval(interval);
  }, [activeGateway, initializeCashfree]);

  // ── Razorpay SDK ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (activeGateway !== 'razorpay' || typeof window === 'undefined') return;
    if (window.Razorpay) { setRazorpayReady(true); return; }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => setRazorpayReady(true);
    document.body.appendChild(script);
  }, [activeGateway]);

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
      if (data.status === 'success') toast({ title: 'Success!', description: 'Credits added to your wallet.' });
    } catch (e) {
      toast({ title: 'Error', description: 'Verification failed. Contact support.', variant: 'destructive' });
    } finally { setVerifyingId(null); }
  };

  const handleCashfreePayment = async (amount: number) => {
    let activeCashfree = cashfreeInstance || initializeCashfree();
    if (!activeCashfree) {
      toast({ title: 'Gateway Error', description: 'Cashfree is loading. Please refresh and try again.', variant: 'destructive' });
      return;
    }
    const token = await user!.getIdToken();
    const response = await fetch('/api/cashfree/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ uid: user!.uid, amount, email: appUser?.email, phone: appUser?.phone, name: appUser?.name }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    await activeCashfree.checkout({ paymentSessionId: data.payment_session_id, redirectTarget: '_modal' });
    await new Promise(res => setTimeout(res, 3000));
    await verifyCashfreePayment(data.order_id);
  };

  const handleRazorpayPayment = async (amount: number) => {
    if (!razorpayReady) {
      toast({ title: 'Gateway Loading', description: 'Razorpay is still loading. Please wait.', variant: 'destructive' });
      return;
    }
    const token = await user!.getIdToken();
    const response = await fetch('/api/razorpay/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ uid: user!.uid, amount, email: appUser?.email, phone: appUser?.phone, name: appUser?.name }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    return new Promise<void>((resolve) => {
      const rzp = new window.Razorpay({
        key: data.key_id, amount: data.amount, currency: data.currency,
        order_id: data.order_id, name: 'SWallet', description: 'Wallet Credit Top-Up',
        prefill: { name: appUser?.name || 'User', email: appUser?.email || '', contact: appUser?.phone || '' },
        theme: { color: '#22c55e' },
        handler: async (rzpResponse: any) => {
          try {
            const verifyToken = await user!.getIdToken();
            const verifyRes = await fetch('/api/razorpay/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${verifyToken}` },
              body: JSON.stringify({ razorpay_order_id: rzpResponse.razorpay_order_id, razorpay_payment_id: rzpResponse.razorpay_payment_id, razorpay_signature: rzpResponse.razorpay_signature, internal_order_id: data.receipt }),
            });
            const verifyData = await verifyRes.json();
            if (verifyData.status === 'success') toast({ title: 'Payment Successful', description: 'Credits added to your wallet!' });
            else toast({ title: 'Verification Failed', description: 'Contact support.', variant: 'destructive' });
          } catch { toast({ title: 'Error', description: 'Verification failed.', variant: 'destructive' }); }
          resolve();
        },
        modal: { ondismiss: () => resolve() },
      });
      rzp.on('payment.failed', (err: any) => { toast({ title: 'Payment Failed', description: err.error?.description || 'Payment was declined.', variant: 'destructive' }); resolve(); });
      rzp.open();
    });
  };

  const handleOpenTransfer = () => {
    if (!appUser?.swalletPin) { setSetPinOpen(true); return; }
    setPin(''); setTransferOpen(true);
  };

  const handleOpenWithdraw = () => {
    if (!appUser?.swalletPin) { setSetPinOpen(true); return; }
    setPin(''); setWithdrawOpen(true);
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !appUser) return;
    if (depositAmount < 10) { toast({ title: 'Invalid Amount', description: 'Minimum deposit is ₹10.', variant: 'destructive' }); return; }
    if (!activeGateway) { toast({ title: 'Payments Disabled', description: 'Payments are currently unavailable.', variant: 'destructive' }); return; }
    setIsProcessing(true);
    try {
      if (activeGateway === 'cashfree') await handleCashfreePayment(depositAmount);
      else if (activeGateway === 'razorpay') await handleRazorpayPayment(depositAmount);
    } catch (error: any) {
      toast({ title: 'Payment Error', description: error.message || 'Something went wrong.', variant: 'destructive' });
    } finally { setIsProcessing(false); }
  };

  const handleSetPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (newPin.length !== 4 || confirmPin.length !== 4) { toast({ title: 'Invalid PIN', description: 'PIN must be 4 digits.', variant: 'destructive' }); return; }
    if (newPin !== confirmPin) { toast({ title: 'PIN Mismatch', description: 'Pins do not match.', variant: 'destructive' }); return; }
    setIsSettingPin(true);
    try {
      await updateDoc(doc(firestore, 'users', user.uid), { swalletPin: newPin });
      toast({ title: 'PIN Set Successfully!', description: 'You can now perform transactions.' });
      setSetPinOpen(false);
      setNewPin(''); setConfirmPin('');
    } catch (e: any) {
      toast({ title: 'Error', description: 'Failed to set PIN.', variant: 'destructive' });
    } finally { setIsSettingPin(false); }
  };

  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !appUser) return;
    const amountNum = parseFloat(transferAmount);
    if (!recipientEmail.trim() || isNaN(amountNum) || amountNum <= 0) { toast({ title: 'Input Error', description: 'Please fill in a valid email and amount.', variant: 'destructive' }); return; }
    if (amountNum > (appUser.walletBalance || 0)) { toast({ title: 'Insufficient Balance', description: 'You do not have enough credits.', variant: 'destructive' }); return; }
    setPendingAction({ type: 'transfer' });
    setPinPromptOpen(true);
  };

  const handleWithdrawalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !appUser) return;
    const amountNum = parseFloat(withdrawAmount);
    if (isNaN(amountNum) || amountNum <= 0 || !withdrawUpiId.trim() || !withdrawConfirmEmail.trim()) { toast({ title: 'Input Error', description: 'Please fill in all fields.', variant: 'destructive' }); return; }
    if (amountNum > (appUser.walletBalance || 0)) { toast({ title: 'Insufficient Balance', description: 'You cannot withdraw more than your balance.', variant: 'destructive' }); return; }
    if (withdrawConfirmEmail.trim().toLowerCase() !== appUser.email.toLowerCase()) { toast({ title: 'Email Mismatch', description: 'Confirmation email must match your account email.', variant: 'destructive' }); return; }
    setPendingAction({ type: 'withdraw' });
    setPinPromptOpen(true);
  };

  const handlePinConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin || pin.length !== 4) { toast({ title: 'Invalid PIN', description: 'Please enter your 4-digit PIN.', variant: 'destructive' }); return; }
    
    if (pendingAction?.type === 'transfer') {
      const amountNum = parseFloat(transferAmount);
      setIsTransferring(true);
      try {
        const result = await executeTransfer(firestore, user!.uid, recipientEmail, amountNum, pin, transferDesc);
        if (result.success) {
          toast({ title: 'Transfer Complete!', description: `Sent ₹${amountNum} to ${recipientEmail}.` });
          setTransferOpen(false); setRecipientEmail(''); setTransferAmount(''); setTransferDesc('');
        } else { toast({ title: 'Transfer Failed', description: result.error || 'Check details and try again.', variant: 'destructive' }); }
      } catch (e: any) { toast({ title: 'Error', description: e.message || 'Something went wrong.', variant: 'destructive' }); }
      finally { setIsTransferring(false); setPinPromptOpen(false); setPin(''); setPendingAction(null); }
    } else if (pendingAction?.type === 'withdraw') {
      const amountNum = parseFloat(withdrawAmount);
      setIsWithdrawing(true);
      try {
        const result = await createWithdrawalRequest(firestore, user!.uid, amountNum, withdrawUpiId, withdrawConfirmEmail, pin);
        if (result.success) {
          toast({ title: 'Request Logged!', description: `Withdrawal of ₹${amountNum} is pending admin review.` });
          setWithdrawOpen(false); setWithdrawAmount(''); setWithdrawUpiId(''); setWithdrawConfirmEmail('');
        } else { toast({ title: 'Request Failed', description: result.error || 'Check input details.', variant: 'destructive' }); }
      } catch (e: any) { toast({ title: 'Error', description: e.message || 'Something went wrong.', variant: 'destructive' }); }
      finally { setIsWithdrawing(false); setPinPromptOpen(false); setPin(''); setPendingAction(null); }
    }
  };

  const allHistory = (() => {
    const list: { id: string; date: Date; amount: number; label: string; details: string; isCredit: boolean }[] = [];
    ledgerEntries?.forEach(entry => {
      list.push({
        id: entry.id || Math.random().toString(),
        date: entry.timestamp?.toDate() || new Date(),
        amount: Math.abs(entry.amount),
        label: entry.type === 'transfer_send' ? 'Debit Transfer' : entry.type === 'transfer_receive' ? 'Credit Transfer' : entry.type.replace('_', ' '),
        details: entry.description,
        isCredit: entry.amount > 0
      });
    });
    topups?.forEach(topup => {
      const alreadyInLedger = ledgerEntries?.some(l => l.referenceId === topup.id || l.description.includes(topup.id));
      if (!alreadyInLedger) {
        list.push({ id: topup.id, date: topup.requestedAt?.toDate() || new Date(), amount: topup.amount, label: 'Deposit Credit', details: `Via ${topup.gateway || 'payment portal'} — ${topup.status}`, isCredit: topup.status === 'success' });
      }
    });
    return list.sort((a, b) => b.date.getTime() - a.date.getTime());
  })();

  const isButtonReady = !gatewayLoading && activeGateway && (
    (activeGateway === 'cashfree' && !!cashfreeInstance) ||
    (activeGateway === 'razorpay' && razorpayReady)
  );

  if (authLoading || userLoading) {
    return (
      <div className="min-h-screen bg-[#020817] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Wallet className="h-8 w-8 text-primary animate-pulse" />
          </div>
          <Loader2 className="h-6 w-6 animate-spin text-primary/60" />
        </div>
      </div>
    );
  }

  // ── Tab Content Renderers ─────────────────────────────────────────────────

  const HomeTab = () => (
    <div className="space-y-4 md:space-y-8 max-w-4xl mx-auto w-full">
      {/* Hero Balance Card */}
      <div className="relative rounded-3xl md:rounded-[2.5rem] overflow-hidden" style={{ background: 'linear-gradient(135deg, #0f1f3d 0%, #0a2a1a 50%, #061a2a 100%)' }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-48 h-48 md:w-96 md:h-96 rounded-full bg-primary/15 blur-[60px] md:blur-[100px]" />
          <div className="absolute bottom-0 left-0 w-32 h-32 md:w-80 md:h-80 rounded-full bg-blue-500/10 blur-[40px] md:blur-[80px]" />
        </div>
        <div className="relative p-6 pb-4 md:p-10 md:pb-8">
          <div className="flex items-center justify-between mb-6 md:mb-10">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="w-8 h-8 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center">
                <Wallet className="h-4 w-4 md:h-6 md:w-6 text-primary" />
              </div>
              <span className="text-[10px] md:text-sm font-black uppercase tracking-widest text-primary/70">SWallet</span>
            </div>
            <span className="text-[9px] md:text-xs font-bold text-white/40 uppercase tracking-widest border border-white/10 rounded-full px-2.5 py-1 md:px-4 md:py-1.5">Shared Wallet</span>
          </div>
          <div className="mb-6 md:mb-10">
            <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-white/40 mb-1 md:mb-2">Available Balance</p>
            <p className="text-5xl md:text-7xl font-black text-white tracking-tight">
              ₹<span className="text-primary">{(appUser?.walletBalance || 0).toLocaleString()}</span>
            </p>
          </div>
          <div className="flex items-center justify-between pt-4 md:pt-6 border-t border-white/5">
            <div>
              <p className="text-[9px] md:text-xs text-white/40 uppercase tracking-widest font-bold">{appUser?.name}</p>
              <p className="text-[10px] md:text-sm font-mono text-white/60">{appUser?.email}</p>
            </div>
            <span className="text-[9px] md:text-xs font-bold text-primary bg-primary/10 border border-primary/20 rounded-full px-3 py-1 md:px-4 md:py-2 uppercase tracking-wider">ID: {appUser?.displayId || 'SK-UNKNOWN'}</span>
          </div>
        </div>
      </div>

      {/* Quick Action Buttons — 4 across */}
      <div className="grid grid-cols-4 gap-2 md:gap-4">
        {[
          { icon: Plus, label: 'Add', color: 'text-primary', bg: 'bg-primary/10 border-primary/20', hover: 'hover:bg-primary/20' },
          { icon: Send, label: 'Send', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20', hover: 'hover:bg-blue-500/20' },
          { icon: Download, label: 'Withdraw', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', hover: 'hover:bg-amber-500/20' },
          { icon: QrCode, label: 'QR', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20', hover: 'hover:bg-purple-500/20' },
        ].map(({ icon: Icon, label, color, bg, hover, action }: any) => (
          <button key={label} onClick={action} className={cn("flex flex-col items-center justify-center gap-2 md:gap-3 p-3 md:py-6 md:px-4 rounded-2xl md:rounded-3xl border transition-all active:scale-95", bg, hover)}>
            <Icon className={cn("h-5 w-5 md:h-8 md:w-8", color)} />
            <span className={cn("text-[9px] md:text-xs font-black uppercase tracking-wider", color)}>{label}</span>
          </button>
        ))}
      </div>

      {/* Info banner */}
      <div className="flex gap-2.5 md:gap-4 p-3 md:p-5 md:px-6 rounded-2xl md:rounded-3xl bg-white/[0.02] border border-white/5 items-center">
        <ShieldCheck className="h-4 w-4 md:h-6 md:w-6 text-primary shrink-0 mt-0.5 md:mt-0" />
        <p className="text-[10px] md:text-sm text-muted-foreground leading-relaxed">Balance syncs across <strong className="text-white">SkillEra</strong> and all connected apps instantly.</p>
      </div>

      {/* Recent Transactions */}
      <div>
        <div className="flex items-center justify-between mb-3 md:mb-5">
          <p className="text-xs md:text-sm font-black uppercase tracking-widest text-white">Recent Activity</p>
          <button onClick={() => setActiveTab('history')} className="text-[10px] md:text-xs font-bold text-primary flex items-center gap-1 hover:underline">View All <ChevronRight className="h-3 w-3 md:h-4 md:w-4" /></button>
        </div>
        {ledgerLoading || topupsLoading ? (
          <div className="flex items-center justify-center py-8 md:py-16">
            <Loader2 className="h-5 w-5 md:h-8 md:w-8 animate-spin text-primary/50" />
          </div>
        ) : allHistory.slice(0, 4).length > 0 ? (
          <div className="space-y-2 md:space-y-3">
            {allHistory.slice(0, 4).map((item) => (
              <div key={item.id} className="p-3 md:p-5 md:px-6 rounded-2xl md:rounded-3xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-3 hover:bg-white/[0.05] transition-colors">
                <div className="flex items-center gap-3 md:gap-5 min-w-0">
                  <div className={cn("w-9 h-9 md:w-12 md:h-12 rounded-xl md:rounded-2xl border flex items-center justify-center shrink-0", item.isCredit ? "bg-primary/10 border-primary/20" : "bg-destructive/10 border-destructive/20")}>
                    {item.isCredit ? <ArrowDownLeft className={cn("h-4 w-4 md:h-5 md:w-5", "text-primary")} /> : <ArrowUpRight className="h-4 w-4 md:h-5 md:w-5 text-destructive" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] md:text-sm font-black uppercase tracking-wide text-white truncate">{item.label}</p>
                    <p className="text-[9px] md:text-xs text-muted-foreground/60 truncate max-w-[150px] md:max-w-none">{format(item.date, 'MMM dd · h:mm a')}</p>
                  </div>
                </div>
                <span className={cn("text-sm md:text-lg font-black italic shrink-0", item.isCredit ? "text-primary" : "text-white")}>
                  {item.isCredit ? '+' : '-'}₹{item.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-10 md:py-16 rounded-2xl md:rounded-3xl border-2 border-dashed border-white/5 flex flex-col items-center gap-2 opacity-40">
            <ArrowRightLeft className="h-7 w-7 md:h-10 md:w-10 text-muted-foreground" />
            <p className="text-[10px] md:text-sm font-black uppercase tracking-widest text-muted-foreground/60">No transactions yet</p>
          </div>
        )}
      </div>
    </div>
  );

  const AddCreditsTab = () => (
    <div className="space-y-4 md:space-y-8 max-w-xl mx-auto w-full">
      <div className="text-center md:text-left">
        <h2 className="text-base md:text-xl font-black uppercase tracking-wider text-white mb-1">Add Credits</h2>
        <p className="text-[10px] md:text-sm text-muted-foreground/60">Top up your shared wallet balance.</p>
      </div>
      <div className="p-5 md:p-8 rounded-3xl md:rounded-[2rem] bg-white/[0.03] border border-white/5 space-y-4 md:space-y-6">
        {!gatewayLoading && activeGateway && (
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-[10px] md:text-xs font-bold text-primary uppercase tracking-widest">{activeGateway === 'cashfree' ? 'Cashfree' : 'Razorpay'} Active</span>
          </div>
        )}
        <form onSubmit={handleDepositSubmit} className="space-y-4 md:space-y-6">
          <div className="grid grid-cols-3 gap-2 md:gap-4">
            {[100, 200, 500, 1000, 2000, 5000].map(amt => (
              <button
                key={amt} type="button"
                className={cn("h-11 md:h-14 rounded-xl md:rounded-2xl border transition-all font-black text-xs md:text-sm active:scale-95 hover:bg-white/10",
                  depositAmount === amt ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20" : "bg-white/5 border-white/10 text-muted-foreground"
                )}
                onClick={() => setDepositAmount(amt)}
              >₹{amt}</button>
            ))}
          </div>
          <div className="relative">
            <span className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 text-primary font-black text-2xl md:text-3xl">₹</span>
            <Input
              type="number" value={depositAmount}
              onChange={(e) => setDepositAmount(Number(e.target.value))}
              className="h-14 md:h-20 font-black text-2xl md:text-4xl pl-10 md:pl-14 rounded-2xl md:rounded-3xl bg-white/5 border-white/10 text-white"
            />
          </div>
          <Button type="submit" className="w-full h-14 md:h-16 text-sm md:text-base font-black uppercase rounded-2xl md:rounded-3xl tracking-widest" disabled={isProcessing || !isButtonReady}>
            {isProcessing ? <Loader2 className="h-5 w-5 md:h-6 md:w-6 animate-spin" /> : `Pay ₹${depositAmount.toLocaleString()}`}
          </Button>
        </form>
      </div>
    </div>
  );

  const HistoryTab = () => (
    <div className="space-y-4 md:space-y-8 max-w-3xl mx-auto w-full">
      <div className="text-center md:text-left">
        <h2 className="text-base md:text-xl font-black uppercase tracking-wider text-white mb-1">Transaction History</h2>
        <p className="text-[10px] md:text-sm text-muted-foreground/60">Immutable ledger of all your wallet activity.</p>
      </div>
      {ledgerLoading || topupsLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : allHistory.length > 0 ? (
        <div className="space-y-2 md:space-y-3">
          {allHistory.map((item) => (
            <div key={item.id} className="p-3.5 md:p-5 md:px-6 rounded-2xl md:rounded-3xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-3 hover:bg-white/[0.05] transition-colors">
              <div className="flex items-center gap-3 md:gap-5 min-w-0">
                <div className={cn("w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl border flex items-center justify-center shrink-0", item.isCredit ? "bg-primary/10 border-primary/20" : "bg-destructive/10 border-destructive/20")}>
                  {item.isCredit ? <ArrowDownLeft className="h-4 w-4 md:h-6 md:w-6 text-primary" /> : <ArrowUpRight className="h-4 w-4 md:h-6 md:w-6 text-destructive" />}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] md:text-sm font-black uppercase tracking-wide text-white">{item.label}</p>
                  <p className="text-[9px] md:text-xs text-muted-foreground/60 truncate max-w-[170px] md:max-w-none">{item.details}</p>
                  <p className="text-[8px] md:text-[10px] font-mono text-muted-foreground/40 mt-0.5 md:mt-1">{format(item.date, 'MMM dd, yyyy · h:mm a')}</p>
                </div>
              </div>
              <span className={cn("text-sm md:text-lg font-black italic shrink-0", item.isCredit ? "text-primary" : "text-white")}>
                {item.isCredit ? '+' : '-'}₹{item.amount.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-16 rounded-3xl border-2 border-dashed border-white/5 flex flex-col items-center gap-3 opacity-40">
          <ArrowRightLeft className="h-8 w-8 text-muted-foreground" />
          <p className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">No Transactions Recorded</p>
        </div>
      )}
    </div>
  );

  const WithdrawalsTab = () => (
    <div className="space-y-4 md:space-y-8 max-w-4xl mx-auto w-full">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base md:text-xl font-black uppercase tracking-wider text-white mb-1">Withdrawals</h2>
          <p className="text-[10px] md:text-sm text-muted-foreground/60">Track your payout request status.</p>
        </div>
        <button onClick={handleOpenWithdraw} className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest px-3 py-2 rounded-xl active:scale-95 transition-all">
          <Download className="h-3.5 w-3.5" /> Request
        </button>
      </div>

      {withdrawalsLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : withdrawals && withdrawals.length > 0 ? (
        <div className="space-y-3">
          {withdrawals.map((req) => {
            const steps = [
              { label: 'Request Sent', desc: 'Your withdrawal request was received.', done: true },
              { label: 'Confirmed by Admin', desc: 'Admin has reviewed and approved.', done: req.status === 'approved' || req.status === 'completed' },
              { label: 'Payment Sent', desc: (req.status === 'completed' && (req.txnNumber || req.transactionId)) ? `Funds transferred to your UPI. UTR: ${req.txnNumber || req.transactionId}` : 'Funds transferred to your UPI.', done: req.status === 'completed' },
            ];
            const isRejected = req.status === 'rejected';
            return (
              <div key={req.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-lg font-black text-white">₹{req.amount?.toLocaleString()}</p>
                    <p className="text-[10px] font-mono text-muted-foreground/50">UPI: {req.upiId}</p>
                  </div>
                  <div className="text-right">
                    <span className={cn("text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border",
                      isRejected ? "text-destructive bg-destructive/10 border-destructive/20" :
                      req.status === 'completed' ? "text-primary bg-primary/10 border-primary/20" :
                      "text-amber-400 bg-amber-500/10 border-amber-500/20"
                    )}>
                      {isRejected ? 'Rejected' : req.status === 'completed' ? 'Paid' : req.status === 'approved' ? 'Approved' : 'Pending'}
                    </span>
                    <p className="text-[9px] font-mono text-muted-foreground/40 mt-1">{req.requestedAt?.toDate() ? format(req.requestedAt.toDate(), 'MMM dd, yyyy') : ''}</p>
                  </div>
                </div>

                {isRejected ? (
                  <div className="py-2 px-3 rounded-xl bg-destructive/10 border border-destructive/20">
                    <p className="text-[10px] text-destructive font-bold text-center uppercase tracking-wider">This request was rejected by Admin</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {steps.map((step, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className={cn("w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all",
                          step.done ? "bg-primary border-primary" : "bg-card border-white/20"
                        )}>
                          {step.done ? <CheckCircle2 className="h-3.5 w-3.5 text-primary-foreground" /> : <Clock className="h-3 w-3 text-muted-foreground/40" />}
                        </div>
                        <div>
                          <p className={cn("text-[11px] font-black uppercase tracking-wide", step.done ? "text-white" : "text-muted-foreground/40")}>{step.label}</p>
                          <p className={cn("text-[9px]", step.done ? "text-muted-foreground/60" : "text-muted-foreground/30")}>{step.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-16 rounded-3xl border-2 border-dashed border-white/5 flex flex-col items-center gap-3 opacity-40">
          <Download className="h-8 w-8 text-muted-foreground" />
          <p className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">No Withdrawal Requests</p>
        </div>
      )}
    </div>
  );

  const tabs: { id: TabName; label: string; icon: React.FC<any> }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'add', label: 'Add', icon: CreditCard },
    { id: 'history', label: 'History', icon: History },
    { id: 'withdrawals', label: 'Payouts', icon: Download },
  ];

  return (
    <>
      {/* ════════════════════════════════════════════════════════
          MOBILE LAYOUT  (< lg: 1024px) — UNTOUCHED
          ════════════════════════════════════════════════════════ */}
      <div className="lg:hidden min-h-screen bg-[#020817] text-white" style={{ fontFamily: 'Inter, sans-serif' }}>
        {/* Fixed background */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-primary/8 blur-[80px]" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-blue-600/6 blur-[80px]" />
        </div>

        {/* Mobile Header */}
        <header className="sticky top-0 z-30 bg-[#020817]/90 backdrop-blur-xl border-b border-white/5 px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Wallet style={{ width: '18px', height: '18px' }} className="text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black uppercase tracking-tight text-white italic">SWallet</span>
                <span className="text-[8px] bg-primary/20 text-primary border border-primary/20 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Shared</span>
              </div>
              <p className="text-[9px] text-muted-foreground/50 uppercase tracking-widest font-bold">Secure Ledger</p>
            </div>
          </div>
          <button onClick={() => auth.signOut()} className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all active:scale-90">
            <LogOut className="h-4 w-4" />
          </button>
        </header>

        {/* Mobile Content */}
        <main className="relative z-10 max-w-lg mx-auto px-4 pt-5 pb-28">
          {activeTab === 'home' && (
            <div className="space-y-4">
              <div className="relative rounded-3xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #0f1f3d 0%, #0a2a1a 50%, #061a2a 100%)' }}>
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-primary/15 blur-[60px]" />
                  <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-blue-500/10 blur-[40px]" />
                </div>
                <div className="relative p-6 pb-4">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center"><Wallet className="h-4 w-4 text-primary" /></div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-primary/70">SWallet</span>
                    </div>
                    <span className="text-[9px] font-bold text-white/40 uppercase tracking-widest border border-white/10 rounded-full px-2.5 py-1">Shared Wallet</span>
                  </div>
                  <div className="mb-6">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1">Available Balance</p>
                    <p className="text-5xl font-black text-white tracking-tight">₹<span className="text-primary">{(appUser?.walletBalance || 0).toLocaleString()}</span></p>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <div>
                      <p className="text-[9px] text-white/40 uppercase tracking-widest font-bold">{appUser?.name}</p>
                      <p className="text-[10px] font-mono text-white/60">{appUser?.email}</p>
                    </div>
                    <span className="text-[9px] font-bold text-primary bg-primary/10 border border-primary/20 rounded-full px-3 py-1 uppercase tracking-wider">ID: {appUser?.displayId || 'SK-UNKNOWN'}</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { icon: Plus, label: 'Add', color: 'text-primary', bg: 'bg-primary/10 border-primary/20', action: () => setActiveTab('add') },
                  { icon: Send, label: 'Send', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20', action: handleOpenTransfer },
                  { icon: Download, label: 'Withdraw', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', action: handleOpenWithdraw },
                  { icon: QrCode, label: 'QR', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20', action: () => setQrOpen(true) },
                ].map(({ icon: Icon, label, color, bg, action }) => (
                  <button key={label} onClick={action} className={cn("flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border transition-all active:scale-95", bg)}>
                    <Icon className={cn("h-5 w-5", color)} />
                    <span className={cn("text-[9px] font-black uppercase tracking-wider", color)}>{label}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-2.5 p-3 rounded-2xl bg-white/[0.02] border border-white/5">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <p className="text-[10px] text-muted-foreground leading-relaxed">Balance syncs across <strong className="text-white">SkillEra</strong> and all connected apps instantly.</p>
              </div>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-black uppercase tracking-widest text-white">Recent Activity</p>
                  <button onClick={() => setActiveTab('history')} className="text-[10px] font-bold text-primary flex items-center gap-1">View All <ChevronRight className="h-3 w-3" /></button>
                </div>
                {ledgerLoading || topupsLoading ? (
                  <div className="flex items-center justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary/50" /></div>
                ) : allHistory.slice(0, 4).length > 0 ? (
                  <div className="space-y-2">
                    {allHistory.slice(0, 4).map((item) => (
                      <div key={item.id} className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={cn("w-9 h-9 rounded-xl border flex items-center justify-center shrink-0", item.isCredit ? "bg-primary/10 border-primary/20" : "bg-destructive/10 border-destructive/20")}>
                            {item.isCredit ? <ArrowDownLeft className="h-4 w-4 text-primary" /> : <ArrowUpRight className="h-4 w-4 text-destructive" />}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-black uppercase tracking-wide text-white truncate">{item.label}</p>
                            <p className="text-[9px] text-muted-foreground/60 truncate max-w-[150px]">{format(item.date, 'MMM dd · h:mm a')}</p>
                          </div>
                        </div>
                        <span className={cn("text-sm font-black italic shrink-0", item.isCredit ? "text-primary" : "text-white")}>{item.isCredit ? '+' : '-'}₹{item.amount.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-10 rounded-2xl border-2 border-dashed border-white/5 flex flex-col items-center gap-2 opacity-40">
                    <ArrowRightLeft className="h-7 w-7 text-muted-foreground" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">No transactions yet</p>
                  </div>
                )}
              </div>
            </div>
          )}
          {activeTab === 'add' && (
            <div className="space-y-4">
              <div><h2 className="text-base font-black uppercase tracking-wider text-white mb-1">Add Credits</h2><p className="text-[10px] text-muted-foreground/60">Top up your shared wallet balance.</p></div>
              <div className="p-5 rounded-3xl bg-white/[0.03] border border-white/5 space-y-4">
                {!gatewayLoading && activeGateway && (<div className="flex items-center gap-2 mb-2"><div className="w-2 h-2 rounded-full bg-primary animate-pulse" /><span className="text-[10px] font-bold text-primary uppercase tracking-widest">{activeGateway === 'cashfree' ? 'Cashfree' : 'Razorpay'} Active</span></div>)}
                <form onSubmit={handleDepositSubmit} className="space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    {[100, 200, 500, 1000, 2000, 5000].map(amt => (
                      <button key={amt} type="button" className={cn("h-11 rounded-xl border transition-all font-black text-xs active:scale-95", depositAmount === amt ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20" : "bg-white/5 border-white/10 text-muted-foreground")} onClick={() => setDepositAmount(amt)}>₹{amt}</button>
                    ))}
                  </div>
                  <div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary font-black text-2xl">₹</span><Input type="number" value={depositAmount} onChange={(e) => setDepositAmount(Number(e.target.value))} className="h-14 font-black text-2xl pl-10 rounded-2xl bg-white/5 border-white/10 text-white" /></div>
                  <Button type="submit" className="w-full h-14 text-sm font-black uppercase rounded-2xl tracking-widest" disabled={isProcessing || !isButtonReady}>{isProcessing ? <Loader2 className="h-5 w-5 animate-spin" /> : `Pay ₹${depositAmount.toLocaleString()}`}</Button>
                </form>
              </div>
            </div>
          )}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <div><h2 className="text-base font-black uppercase tracking-wider text-white mb-1">Transaction History</h2><p className="text-[10px] text-muted-foreground/60">Immutable ledger of all your wallet activity.</p></div>
              {ledgerLoading || topupsLoading ? (<div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>) : allHistory.length > 0 ? (
                <div className="space-y-2">{allHistory.map((item) => (
                  <div key={item.id} className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0"><div className={cn("w-10 h-10 rounded-xl border flex items-center justify-center shrink-0", item.isCredit ? "bg-primary/10 border-primary/20" : "bg-destructive/10 border-destructive/20")}>{item.isCredit ? <ArrowDownLeft className="h-4 w-4 text-primary" /> : <ArrowUpRight className="h-4 w-4 text-destructive" />}</div><div className="min-w-0"><p className="text-[11px] font-black uppercase tracking-wide text-white">{item.label}</p><p className="text-[9px] text-muted-foreground/60 truncate max-w-[170px]">{item.details}</p><p className="text-[8px] font-mono text-muted-foreground/40 mt-0.5">{format(item.date, 'MMM dd, yyyy · h:mm a')}</p></div></div>
                    <span className={cn("text-sm font-black italic shrink-0", item.isCredit ? "text-primary" : "text-white")}>{item.isCredit ? '+' : '-'}₹{item.amount.toLocaleString()}</span>
                  </div>
                ))}</div>
              ) : (<div className="py-16 rounded-3xl border-2 border-dashed border-white/5 flex flex-col items-center gap-3 opacity-40"><ArrowRightLeft className="h-8 w-8 text-muted-foreground" /><p className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">No Transactions Recorded</p></div>)}
            </div>
          )}
          {activeTab === 'withdrawals' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div><h2 className="text-base font-black uppercase tracking-wider text-white mb-1">Withdrawals</h2><p className="text-[10px] text-muted-foreground/60">Track your payout request status.</p></div>
                <button onClick={handleOpenWithdraw} className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest px-3 py-2 rounded-xl active:scale-95 transition-all"><Download className="h-3.5 w-3.5" /> Request</button>
              </div>
              {withdrawalsLoading ? (<div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>) : withdrawals && withdrawals.length > 0 ? (
                <div className="space-y-3">{withdrawals.map((req: any) => {
                  const steps = [{ label: 'Request Sent', desc: 'Your withdrawal request was received.', done: true }, { label: 'Confirmed by Admin', desc: 'Admin has reviewed and approved.', done: req.status === 'approved' || req.status === 'completed' }, { label: 'Payment Sent', desc: req.status === 'completed' && (req.txnNumber || req.transactionId) ? `Funds transferred. UTR: ${req.txnNumber || req.transactionId}` : 'Funds transferred to your UPI.', done: req.status === 'completed' }];
                  const isRejected = req.status === 'rejected';
                  return (
                    <div key={req.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-4">
                      <div className="flex justify-between items-start"><div><p className="text-lg font-black text-white">₹{req.amount?.toLocaleString()}</p><p className="text-[10px] font-mono text-muted-foreground/50">UPI: {req.upiId}</p></div><div className="text-right"><span className={cn("text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border", isRejected ? "text-destructive bg-destructive/10 border-destructive/20" : req.status === 'completed' ? "text-primary bg-primary/10 border-primary/20" : "text-amber-400 bg-amber-500/10 border-amber-500/20")}>{isRejected ? 'Rejected' : req.status === 'completed' ? 'Paid' : req.status === 'approved' ? 'Approved' : 'Pending'}</span><p className="text-[9px] font-mono text-muted-foreground/40 mt-1">{req.requestedAt?.toDate() ? format(req.requestedAt.toDate(), 'MMM dd, yyyy') : ''}</p></div></div>
                      {isRejected ? (<div className="py-2 px-3 rounded-xl bg-destructive/10 border border-destructive/20"><p className="text-[10px] text-destructive font-bold text-center uppercase tracking-wider">This request was rejected by Admin</p></div>) : (
                        <div className="space-y-2.5">{steps.map((step, i) => (<div key={i} className="flex items-start gap-3"><div className={cn("w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5", step.done ? "bg-primary border-primary" : "bg-card border-white/20")}>{step.done ? <CheckCircle2 className="h-3.5 w-3.5 text-primary-foreground" /> : <Clock className="h-3 w-3 text-muted-foreground/40" />}</div><div><p className={cn("text-[11px] font-black uppercase tracking-wide", step.done ? "text-white" : "text-muted-foreground/40")}>{step.label}</p><p className={cn("text-[9px]", step.done ? "text-muted-foreground/60" : "text-muted-foreground/30")}>{step.desc}</p></div></div>))}</div>
                      )}
                    </div>
                  );
                })}</div>
              ) : (<div className="py-16 rounded-3xl border-2 border-dashed border-white/5 flex flex-col items-center gap-3 opacity-40"><Download className="h-8 w-8 text-muted-foreground" /><p className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">No Withdrawal Requests</p></div>)}
            </div>
          )}
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#020817]/95 backdrop-blur-2xl border-t border-white/5 px-2 py-2 safe-area-pb">
          <div className="max-w-lg mx-auto flex items-center justify-around">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setActiveTab(id)} className={cn("flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-2xl transition-all active:scale-90 min-w-0 flex-1", activeTab === id ? "bg-primary/15 text-primary" : "text-muted-foreground/50 hover:text-white")}>
                <Icon className={cn("h-5 w-5 transition-all", activeTab === id ? "text-primary" : "")} />
                <span className={cn("text-[9px] font-black uppercase tracking-wider", activeTab === id ? "text-primary" : "text-muted-foreground/50")}>{label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>

      {/* ════════════════════════════════════════════════════════
          DESKTOP LAYOUT  (>= lg: 1024px)
          Professional sidebar + full-width dashboard
          ════════════════════════════════════════════════════════ */}
      <div className="hidden lg:flex min-h-screen bg-[#020817] text-white" style={{ fontFamily: 'Inter, sans-serif' }}>
        {/* Background */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[150px]" />
          <div className="absolute bottom-0 left-64 w-[500px] h-[500px] rounded-full bg-blue-600/5 blur-[150px]" />
        </div>

        {/* ── Left Sidebar ── */}
        <aside className="w-64 xl:w-72 flex-shrink-0 h-screen sticky top-0 bg-[#020817] border-r border-white/5 flex flex-col z-20">
          {/* Logo */}
          <div className="px-6 py-6 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/15 border border-primary/20 flex items-center justify-center shadow-lg shadow-primary/10">
                <Wallet className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-black uppercase tracking-tight text-white italic">SWallet</span>
                  <span className="text-[9px] bg-primary/20 text-primary border border-primary/30 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider">Shared</span>
                </div>
                <p className="text-[9px] text-muted-foreground/40 uppercase tracking-widest font-bold mt-0.5">Secure Ledger System</p>
              </div>
            </div>
          </div>

          {/* Balance pill in sidebar */}
          <div className="px-4 py-4 border-b border-white/5">
            <div className="rounded-2xl bg-gradient-to-br from-primary/10 to-blue-600/5 border border-primary/10 p-4">
              <p className="text-[9px] font-bold uppercase tracking-widest text-white/40 mb-1">Your Balance</p>
              <p className="text-2xl font-black text-white">₹<span className="text-primary">{(appUser?.walletBalance || 0).toLocaleString()}</span></p>
              <p className="text-[9px] font-mono text-white/30 mt-2 truncate">{appUser?.email}</p>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="flex-1 px-3 py-4 space-y-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all",
                  activeTab === id
                    ? "bg-primary/15 text-primary border border-primary/20 shadow-sm shadow-primary/10"
                    : "text-white/40 hover:text-white hover:bg-white/5 border border-transparent"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </button>
            ))}
          </nav>

          {/* User + Logout */}
          <div className="px-4 py-4 border-t border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/15 border border-primary/20 flex items-center justify-center text-sm font-black text-primary uppercase">
                {appUser?.name?.[0] || 'U'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{appUser?.name}</p>
                <p className="text-[9px] font-mono text-white/30 truncate">{appUser?.displayId || 'SK-????'}</p>
              </div>
            </div>
            <button
              onClick={() => auth.signOut()}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/50 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all text-xs font-bold uppercase tracking-wider"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        </aside>

        {/* ── Main Content ── */}
        <div className="flex-1 flex flex-col min-h-screen overflow-y-auto relative z-10">
          {/* Top bar */}
          <header className="sticky top-0 z-20 bg-[#020817]/80 backdrop-blur-xl border-b border-white/5 px-8 xl:px-12 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-lg font-black uppercase tracking-wide text-white">
                {activeTab === 'home' ? 'Dashboard' : activeTab === 'add' ? 'Add Credits' : activeTab === 'history' ? 'Transaction History' : 'Withdrawals'}
              </h1>
              <p className="text-xs text-white/30 mt-0.5">Welcome back, {appUser?.name?.split(' ')[0]}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-bold text-white">{appUser?.name}</p>
                <p className="text-[10px] font-mono text-white/30">{appUser?.email}</p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger className="outline-none">
                  <div className="w-9 h-9 rounded-full bg-primary/15 border border-primary/20 flex items-center justify-center text-sm font-black text-primary uppercase cursor-pointer hover:bg-primary/20 transition-all">
                    {appUser?.name?.[0] || 'U'}
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-[#0f1f3d] border-white/10 text-white rounded-xl shadow-xl min-w-[200px] z-50">
                  <DropdownMenuLabel className="font-bold text-xs uppercase tracking-wider text-white/60">My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem className="text-sm font-bold cursor-pointer hover:bg-white/5" onClick={() => router.push('/profile')}>
                    Profile Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-sm font-bold cursor-pointer hover:bg-white/5" onClick={() => setSetPinOpen(true)}>
                    Change PIN
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem className="text-sm font-bold text-red-400 cursor-pointer hover:bg-red-500/10 focus:text-red-400 focus:bg-red-500/10" onClick={() => auth.signOut()}>
                    <LogOut className="h-4 w-4 mr-2" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 px-8 xl:px-12 py-8">

            {/* ── HOME TAB ── */}
            {activeTab === 'home' && (
              <div className="space-y-6">
                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-5">
                  {/* Balance Card */}
                  <div className="col-span-2 relative rounded-2xl overflow-hidden border border-white/5 p-8" style={{ background: 'linear-gradient(135deg, #0f1f3d 0%, #0a2a1a 40%, #061a2a 100%)' }}>
                    <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-primary/10 blur-[80px] pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-blue-500/8 blur-[60px] pointer-events-none" />
                    <div className="relative">
                      <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center"><Wallet className="h-5 w-5 text-primary" /></div>
                          <div>
                            <span className="text-xs font-black uppercase tracking-widest text-primary/70">SWallet</span>
                            <p className="text-[9px] text-white/30 uppercase tracking-widest">Shared Wallet</p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest border border-white/10 rounded-full px-3 py-1">Shared Wallet</span>
                      </div>
                      <p className="text-sm font-bold uppercase tracking-widest text-white/40 mb-2">Available Balance</p>
                      <p className="text-6xl font-black text-white tracking-tight mb-8">₹<span className="text-primary">{(appUser?.walletBalance || 0).toLocaleString()}</span></p>
                      <div className="flex items-center justify-between pt-5 border-t border-white/5">
                        <div><p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">{appUser?.name}</p><p className="text-xs font-mono text-white/50 mt-0.5">{appUser?.email}</p></div>
                        <span className="text-[10px] font-bold text-primary bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 uppercase tracking-wider">ID: {appUser?.displayId || 'SK-UNKNOWN'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Quick actions vertical */}
                  <div className="flex flex-col gap-3">
                    {[
                      { icon: Plus, label: 'Add Credits', sub: 'Top up wallet', color: 'text-primary', border: 'border-primary/20', bg: 'bg-primary/5 hover:bg-primary/10', action: () => setActiveTab('add') },
                      { icon: Send, label: 'Send Money', sub: 'Peer transfer', color: 'text-blue-400', border: 'border-blue-500/20', bg: 'bg-blue-500/5 hover:bg-blue-500/10', action: handleOpenTransfer },
                      { icon: Download, label: 'Withdraw', sub: 'Request payout', color: 'text-amber-400', border: 'border-amber-500/20', bg: 'bg-amber-500/5 hover:bg-amber-500/10', action: handleOpenWithdraw },
                      { icon: QrCode, label: 'My QR Code', sub: 'Share & receive', color: 'text-purple-400', border: 'border-purple-500/20', bg: 'bg-purple-500/5 hover:bg-purple-500/10', action: () => setQrOpen(true) },
                    ].map(({ icon: Icon, label, sub, color, border, bg, action }) => (
                      <button key={label} onClick={action} className={cn("flex items-center gap-4 p-4 rounded-xl border transition-all active:scale-95 text-left", bg, border)}>
                        <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-white/5", border, 'border')}>
                          <Icon className={cn("h-4 w-4", color)} />
                        </div>
                        <div>
                          <p className={cn("text-xs font-black uppercase tracking-wider", color)}>{label}</p>
                          <p className="text-[9px] text-white/30 mt-0.5">{sub}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sync Banner */}
                <div className="flex items-center gap-4 px-6 py-4 rounded-xl bg-white/[0.02] border border-white/5">
                  <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
                  <p className="text-sm text-white/50">Balance syncs across <strong className="text-white">SkillEra</strong> and all connected apps instantly.</p>
                </div>

                {/* Recent Activity */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-black uppercase tracking-widest text-white">Recent Activity</h2>
                    <button onClick={() => setActiveTab('history')} className="text-xs font-bold text-primary flex items-center gap-1 hover:underline">View All <ChevronRight className="h-4 w-4" /></button>
                  </div>
                  {ledgerLoading || topupsLoading ? (
                    <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary/40" /></div>
                  ) : allHistory.slice(0, 5).length > 0 ? (
                    <div className="rounded-2xl border border-white/5 overflow-hidden divide-y divide-white/5">
                      {allHistory.slice(0, 5).map((item) => (
                        <div key={item.id} className="flex items-center justify-between gap-4 px-6 py-4 bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                          <div className="flex items-center gap-4 min-w-0">
                            <div className={cn("w-10 h-10 rounded-xl border flex items-center justify-center shrink-0", item.isCredit ? "bg-primary/10 border-primary/20" : "bg-red-500/10 border-red-500/20")}>
                              {item.isCredit ? <ArrowDownLeft className="h-5 w-5 text-primary" /> : <ArrowUpRight className="h-5 w-5 text-red-400" />}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-white">{item.label}</p>
                              <p className="text-xs text-white/30 mt-0.5">{format(item.date, 'MMM dd, yyyy · h:mm a')}</p>
                            </div>
                          </div>
                          <span className={cn("text-base font-black shrink-0", item.isCredit ? "text-primary" : "text-white")}>{item.isCredit ? '+' : '-'}₹{item.amount.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-16 rounded-2xl border border-dashed border-white/10 flex flex-col items-center gap-3 text-white/20">
                      <ArrowRightLeft className="h-10 w-10" />
                      <p className="text-sm font-bold uppercase tracking-widest">No transactions yet</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── ADD CREDITS TAB ── */}
            {activeTab === 'add' && (
              <div className="max-w-2xl">
                <div className="mb-8">
                  <h2 className="text-2xl font-black uppercase tracking-wider text-white mb-2">Add Credits</h2>
                  <p className="text-sm text-white/40">Top up your shared wallet balance securely.</p>
                </div>
                <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-8">
                  {!gatewayLoading && activeGateway && (
                    <div className="flex items-center gap-2 mb-6 px-4 py-2.5 rounded-xl bg-primary/5 border border-primary/10 w-fit">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      <span className="text-xs font-bold text-primary uppercase tracking-widest">{activeGateway === 'cashfree' ? 'Cashfree' : 'Razorpay'} Active</span>
                    </div>
                  )}
                  <form onSubmit={handleDepositSubmit} className="space-y-6">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-white/40 mb-3">Quick Select Amount</p>
                      <div className="grid grid-cols-3 gap-3">
                        {[100, 200, 500, 1000, 2000, 5000].map(amt => (
                          <button key={amt} type="button"
                            className={cn("h-14 rounded-xl border transition-all font-black text-sm active:scale-95 hover:bg-white/10",
                              depositAmount === amt ? "bg-primary text-black border-primary shadow-lg shadow-primary/20" : "bg-white/5 border-white/10 text-white/60"
                            )}
                            onClick={() => setDepositAmount(amt)}>₹{amt.toLocaleString()}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-white/40 mb-3">Custom Amount</p>
                      <div className="relative">
                        <span className="absolute left-5 top-1/2 -translate-y-1/2 text-primary font-black text-3xl">₹</span>
                        <Input type="number" value={depositAmount} onChange={(e) => setDepositAmount(Number(e.target.value))} className="h-16 font-black text-3xl pl-12 rounded-xl bg-white/5 border-white/10 text-white focus:border-primary/40" />
                      </div>
                    </div>
                    <Button type="submit" className="w-full h-14 text-base font-black uppercase rounded-xl tracking-widest" disabled={isProcessing || !isButtonReady}>
                      {isProcessing ? <Loader2 className="h-6 w-6 animate-spin" /> : `Pay ₹${depositAmount.toLocaleString()}`}
                    </Button>
                  </form>
                </div>
              </div>
            )}

            {/* ── HISTORY TAB ── */}
            {activeTab === 'history' && (
              <div>
                <div className="mb-8">
                  <h2 className="text-2xl font-black uppercase tracking-wider text-white mb-2">Transaction History</h2>
                  <p className="text-sm text-white/40">Complete immutable ledger of all wallet activity.</p>
                </div>
                {ledgerLoading || topupsLoading ? (
                  <div className="flex justify-center py-24"><Loader2 className="h-10 w-10 animate-spin text-primary/40" /></div>
                ) : allHistory.length > 0 ? (
                  <div className="rounded-2xl border border-white/5 overflow-hidden divide-y divide-white/5">
                    <div className="grid grid-cols-[auto_1fr_auto] gap-4 px-6 py-3 bg-white/[0.01] text-[10px] font-black uppercase tracking-widest text-white/25">
                      <span>Type</span><span>Details</span><span>Amount</span>
                    </div>
                    {allHistory.map((item) => (
                      <div key={item.id} className="flex items-center gap-5 px-6 py-4 bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                        <div className={cn("w-11 h-11 rounded-xl border flex items-center justify-center shrink-0", item.isCredit ? "bg-primary/10 border-primary/20" : "bg-red-500/10 border-red-500/20")}>
                          {item.isCredit ? <ArrowDownLeft className="h-5 w-5 text-primary" /> : <ArrowUpRight className="h-5 w-5 text-red-400" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-white">{item.label}</p>
                          <p className="text-xs text-white/30 mt-0.5 truncate">{item.details}</p>
                          <p className="text-[10px] font-mono text-white/20 mt-0.5">{format(item.date, 'MMM dd, yyyy · h:mm a')}</p>
                        </div>
                        <span className={cn("text-base font-black shrink-0", item.isCredit ? "text-primary" : "text-white")}>{item.isCredit ? '+' : '-'}₹{item.amount.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-24 rounded-2xl border border-dashed border-white/10 flex flex-col items-center gap-4 text-white/20">
                    <ArrowRightLeft className="h-12 w-12" />
                    <p className="text-sm font-bold uppercase tracking-widest">No Transactions Recorded</p>
                  </div>
                )}
              </div>
            )}

            {/* ── WITHDRAWALS TAB ── */}
            {activeTab === 'withdrawals' && (
              <div>
                <div className="mb-8 flex items-start justify-between">
                  <div>
                    <h2 className="text-2xl font-black uppercase tracking-wider text-white mb-2">Withdrawals</h2>
                    <p className="text-sm text-white/40">Track your payout request status.</p>
                  </div>
                  <button onClick={handleOpenWithdraw} className="flex items-center gap-2 bg-primary text-black text-xs font-black uppercase tracking-widest px-5 py-3 rounded-xl hover:bg-primary/90 transition-all active:scale-95">
                    <Download className="h-4 w-4" /> Request Payout
                  </button>
                </div>
                {withdrawalsLoading ? (<div className="flex justify-center py-24"><Loader2 className="h-10 w-10 animate-spin text-primary/40" /></div>) : withdrawals && withdrawals.length > 0 ? (
                  <div className="space-y-4">
                    {withdrawals.map((req: any) => {
                      const steps = [{ label: 'Request Sent', desc: 'Your withdrawal request was received.', done: true }, { label: 'Confirmed by Admin', desc: 'Admin has reviewed and approved.', done: req.status === 'approved' || req.status === 'completed' }, { label: 'Payment Sent', desc: req.status === 'completed' && (req.txnNumber || req.transactionId) ? `Funds transferred. UTR: ${req.txnNumber || req.transactionId}` : 'Funds transferred to your UPI.', done: req.status === 'completed' }];
                      const isRejected = req.status === 'rejected';
                      return (
                        <div key={req.id} className="rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden">
                          <div className="px-6 py-5 flex items-center justify-between border-b border-white/5">
                            <div>
                              <p className="text-2xl font-black text-white">₹{req.amount?.toLocaleString()}</p>
                              <p className="text-xs font-mono text-white/30 mt-1">UPI: {req.upiId}</p>
                            </div>
                            <div className="text-right">
                              <span className={cn("text-xs font-black uppercase tracking-widest px-4 py-2 rounded-full border", isRejected ? "text-red-400 bg-red-500/10 border-red-500/20" : req.status === 'completed' ? "text-primary bg-primary/10 border-primary/20" : "text-amber-400 bg-amber-500/10 border-amber-500/20")}>{isRejected ? 'Rejected' : req.status === 'completed' ? 'Paid' : req.status === 'approved' ? 'Approved' : 'Pending'}</span>
                              <p className="text-xs font-mono text-white/20 mt-2">{req.requestedAt?.toDate() ? format(req.requestedAt.toDate(), 'MMM dd, yyyy') : ''}</p>
                            </div>
                          </div>
                          <div className="px-6 py-5">
                            {isRejected ? (
                              <div className="py-3 px-4 rounded-xl bg-red-500/10 border border-red-500/20"><p className="text-sm text-red-400 font-bold text-center uppercase tracking-wider">This request was rejected by Admin</p></div>
                            ) : (
                              <div className="flex items-center gap-0">
                                {steps.map((step, i) => (
                                  <div key={i} className="flex-1 flex flex-col items-center gap-2">
                                    <div className="flex items-center w-full">
                                      {i > 0 && <div className={cn("flex-1 h-0.5", steps[i-1].done ? "bg-primary/30" : "bg-white/10")} />}
                                      <div className={cn("w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0", step.done ? "bg-primary border-primary" : "bg-card border-white/20")}>
                                        {step.done ? <CheckCircle2 className="h-4 w-4 text-black" /> : <Clock className="h-3.5 w-3.5 text-white/30" />}
                                      </div>
                                      {i < steps.length - 1 && <div className={cn("flex-1 h-0.5", step.done ? "bg-primary/30" : "bg-white/10")} />}
                                    </div>
                                    <div className="text-center px-2">
                                      <p className={cn("text-[10px] font-black uppercase tracking-wide", step.done ? "text-white" : "text-white/25")}>{step.label}</p>
                                      <p className={cn("text-[9px] mt-0.5", step.done ? "text-white/40" : "text-white/15")}>{step.desc}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-24 rounded-2xl border border-dashed border-white/10 flex flex-col items-center gap-4 text-white/20">
                    <Download className="h-12 w-12" />
                    <p className="text-sm font-bold uppercase tracking-widest">No Withdrawal Requests</p>
                    <button onClick={handleOpenWithdraw} className="mt-2 flex items-center gap-2 bg-white/5 border border-white/10 text-white/50 text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-xl hover:bg-white/10 transition-all">
                      <Download className="h-4 w-4" /> Create First Request
                    </button>
                  </div>
                )}
              </div>
            )}

          </main>
        </div>
      </div>

      {/* ── Global Dialogs (shared by both mobile and desktop) ── */}

      {/* Send Money Dialog */}
      <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
        <DialogContent className="border-white/5 bg-[#0a1628]/95 backdrop-blur-2xl rounded-3xl max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="text-base font-black uppercase tracking-tight flex items-center gap-2"><Send className="h-4 w-4 text-primary" /> Peer Transfer</DialogTitle>
            <DialogDescription className="text-xs">Send credits instantly to another user.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleTransferSubmit} className="space-y-3 pt-2">
            <div className="space-y-1.5">
              <div className="flex justify-between items-end">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Recipient Email</label>
                <button type="button" onClick={() => { setTransferOpen(false); setScannerOpen(true); }} className="text-[10px] text-primary font-black uppercase tracking-widest flex items-center gap-1 hover:text-primary/80 transition-colors"><QrCode className="h-3 w-3" /> Scan QR</button>
              </div>
              <Input type="email" placeholder="recipient@example.com" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} className="h-11 bg-black/30 border-white/10 rounded-xl text-sm text-white" required />
            </div>
            <div className="space-y-1.5"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Amount (₹)</label><Input type="number" placeholder="0.00" value={transferAmount} onChange={(e) => setTransferAmount(e.target.value)} className="h-11 bg-black/30 border-white/10 rounded-xl text-sm text-white font-bold" required /></div>
            <div className="space-y-1.5"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Remarks (optional)</label><Input type="text" placeholder="Reason for transfer" value={transferDesc} onChange={(e) => setTransferDesc(e.target.value)} className="h-11 bg-black/30 border-white/10 rounded-xl text-sm text-white" /></div>
            <Button type="submit" disabled={isTransferring} className="w-full h-12 font-black uppercase tracking-widest text-xs rounded-2xl mt-2">{isTransferring ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Send'}</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Withdrawal Dialog */}
      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent className="border-white/5 bg-[#0a1628]/95 backdrop-blur-2xl rounded-3xl max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="text-base font-black uppercase tracking-tight flex items-center gap-2"><Download className="h-4 w-4 text-primary" /> Request Payout</DialogTitle>
            <DialogDescription className="text-xs">Withdraw funds to your UPI. Admin processes manually.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleWithdrawalSubmit} className="space-y-3 pt-2">
            <div className="space-y-1.5"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Withdrawal Amount (₹)</label><Input type="number" placeholder="0.00" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)} className="h-11 bg-black/30 border-white/10 rounded-xl text-sm text-white font-bold" required /></div>
            <div className="space-y-1.5"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">UPI ID</label><Input type="text" placeholder="name@okhdfcbank" value={withdrawUpiId} onChange={(e) => setWithdrawUpiId(e.target.value)} className="h-11 bg-black/30 border-white/10 rounded-xl text-sm text-white" required /></div>
            <div className="space-y-1.5"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Confirm Account Email</label><Input type="email" placeholder="Your registered email" value={withdrawConfirmEmail} onChange={(e) => setWithdrawConfirmEmail(e.target.value)} className="h-11 bg-black/30 border-white/10 rounded-xl text-sm text-white" required /></div>
            <Button type="submit" disabled={isWithdrawing} className="w-full h-12 font-black uppercase tracking-widest text-xs rounded-2xl mt-2">{isWithdrawing ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Request Payout'}</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Set PIN Dialog */}
      <Dialog open={setPinOpen} onOpenChange={setSetPinOpen}>
        <DialogContent className="border-white/5 bg-[#0a1628]/95 backdrop-blur-2xl rounded-3xl max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="text-base font-black uppercase tracking-tight flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Setup Security PIN</DialogTitle>
            <DialogDescription className="text-xs">Create a 4-digit PIN to secure your transactions.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSetPinSubmit} className="space-y-3 pt-2">
            <div className="space-y-1.5"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">New PIN</label><Input type="password" placeholder="••••" maxLength={4} value={newPin} onChange={(e) => setNewPin(e.target.value)} className="h-11 bg-black/30 border-white/10 rounded-xl text-sm text-center tracking-[1em] text-white font-black" required /></div>
            <div className="space-y-1.5"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Confirm PIN</label><Input type="password" placeholder="••••" maxLength={4} value={confirmPin} onChange={(e) => setConfirmPin(e.target.value)} className="h-11 bg-black/30 border-white/10 rounded-xl text-sm text-center tracking-[1em] text-white font-black" required /></div>
            <Button type="submit" disabled={isSettingPin} className="w-full h-12 font-black uppercase tracking-widest text-xs rounded-2xl mt-2">{isSettingPin ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Set PIN'}</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Enter PIN Prompt Dialog */}
      <Dialog open={pinPromptOpen} onOpenChange={(open) => { setPinPromptOpen(open); if (!open) setPendingAction(null); }}>
        <DialogContent className="border-white/5 bg-[#0a1628]/95 backdrop-blur-2xl rounded-3xl max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="text-base font-black uppercase tracking-tight flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Enter PIN to Confirm</DialogTitle>
            <DialogDescription className="text-xs">Please enter your 4-digit security PIN.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePinConfirm} className="space-y-3 pt-2">
            <div className="space-y-1.5"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">4-Digit PIN</label><Input type="password" placeholder="••••" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value)} className="h-11 bg-black/30 border-white/10 rounded-xl text-sm text-center tracking-[1em] text-white font-black" required autoFocus /></div>
            <Button type="submit" disabled={isTransferring || isWithdrawing} className="w-full h-12 font-black uppercase tracking-widest text-xs rounded-2xl mt-2">{(isTransferring || isWithdrawing) ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Transaction'}</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* QR Code Dialog */}
      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogContent className="border-white/5 bg-[#0a1628]/95 backdrop-blur-2xl rounded-3xl max-w-xs mx-4 flex flex-col items-center text-center">
          <DialogHeader className="w-full text-center">
            <DialogTitle className="text-base font-black uppercase tracking-tight">Receive Funds</DialogTitle>
            <DialogDescription className="text-xs">Share your QR or email to receive credits.</DialogDescription>
          </DialogHeader>
          <div className="bg-white p-5 rounded-2xl my-4 shadow-inner flex flex-col items-center justify-center">
            {appUser?.email ? (
              <QRCode value={`swallet:${appUser.email}`} size={160} level="M" />
            ) : (
              <Loader2 className="h-8 w-8 animate-spin text-black/50" />
            )}
          </div>
          <div className="space-y-0.5 mb-2">
            <p className="text-sm font-black text-white uppercase tracking-wide">{appUser?.name}</p>
            <p className="text-[10px] font-mono text-muted-foreground/60">{appUser?.email}</p>
          </div>
          <p className="text-[9px] text-muted-foreground/40 uppercase tracking-widest">Others can scan to send funds</p>
        </DialogContent>
      </Dialog>
      {/* Scanner Dialog */}
      <Dialog open={scannerOpen} onOpenChange={setScannerOpen}>
        <DialogContent className="border-white/5 bg-[#0a1628]/95 backdrop-blur-2xl rounded-3xl max-w-sm mx-4 flex flex-col items-center">
          <DialogHeader className="w-full text-center">
            <DialogTitle className="text-base font-black uppercase tracking-tight">Scan QR</DialogTitle>
            <DialogDescription className="text-xs">Scan another user's SWallet QR code to send funds.</DialogDescription>
          </DialogHeader>
          <div className="w-full h-64 overflow-hidden rounded-2xl border-2 border-primary/20 my-2 relative bg-black flex items-center justify-center">
            {scannerOpen ? (
              <Scanner 
                onScan={handleScan}
                onError={(err) => console.log('Scanner error:', err)}
                components={{ audio: false, finder: true }}
                styles={{ container: { width: '100%', height: '100%' } }}
              />
            ) : (
              <Loader2 className="h-8 w-8 animate-spin text-white/20" />
            )}
          </div>
          <p className="text-[9px] text-muted-foreground/40 uppercase tracking-widest text-center">Please grant camera permissions if prompted</p>
        </DialogContent>
      </Dialog>
    </>
  );
}
