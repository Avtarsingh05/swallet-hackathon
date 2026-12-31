'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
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
import {
  SWalletDashboardSkeleton,
  TransactionRowsSkeleton,
  WithdrawalsListSkeleton,
} from '@/components/layout/loading-skeletons';
import { format } from 'date-fns';
import QRCode from 'react-qr-code';
import { Scanner } from '@yudiel/react-qr-scanner';
import { 
  Loader2, Wallet, ArrowUpRight, ArrowDownLeft, Send, 
  QrCode, LogOut, ArrowRightLeft, ShieldCheck,
  CheckCircle2, Clock, Download, Plus, History, Home, CreditCard, ChevronRight,
  Bot, X, MessageSquare
} from 'lucide-react';

declare global {
  interface Window {
    Cashfree: any;
    Razorpay: any;
  }
}

type TabName = 'home' | 'add' | 'history' | 'withdrawals';

export default function SWalletDashboardPage() {
  const { firestore, auth, user, isUserLoading: authLoading } = useFirebase();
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

  // AI Chat
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'model', content: string}[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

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

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsChatLoading(true);
    try {
      const res = await fetch('/api/swallet/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...chatMessages, { role: 'user', content: userMsg }],
          userContext: appUser
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch AI response');
      setChatMessages(prev => [...prev, { role: 'model', content: data.text }]);
    } catch (e: any) {
      toast({ title: 'AI Error', description: e.message, variant: 'destructive' });
      setChatMessages(prev => [...prev, { role: 'model', content: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setIsChatLoading(false);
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
    return <SWalletDashboardSkeleton />;
  }

  const tabs: { id: TabName; label: string; icon: React.FC<any> }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'add', label: 'Add', icon: CreditCard },
    { id: 'history', label: 'History', icon: History },
    { id: 'withdrawals', label: 'Payouts', icon: Download },
  ];

  const tabTitles: Record<TabName, { title: string; subtitle: string }> = {
    home: {
      title: 'Dashboard',
      subtitle: `Welcome back, ${appUser?.name?.split(' ')[0] || 'Player'}`,
    },
    add: {
      title: 'Add Credits',
      subtitle: 'Top up your shared wallet balance securely',
    },
    history: {
      title: 'Transaction History',
      subtitle: 'Complete ledger of your SWallet activity',
    },
    withdrawals: {
      title: 'Withdrawals',
      subtitle: 'Track your UPI payout requests',
    },
  };

  const quickActions = [
    { icon: Plus, label: 'Add', fullLabel: 'Add Credits', sub: 'Top up wallet', action: () => setActiveTab('add'), primary: true },
    { icon: Send, label: 'Send', fullLabel: 'Send Money', sub: 'Peer transfer', action: handleOpenTransfer, primary: false },
    { icon: Download, label: 'Withdraw', fullLabel: 'Withdraw', sub: 'Request payout', action: handleOpenWithdraw, primary: false },
    { icon: QrCode, label: 'QR', fullLabel: 'My QR Code', sub: 'Share & receive', action: () => setQrOpen(true), primary: false },
  ];

  const renderBalanceCard = (large = false) => (
    <div
      className={cn(
        'relative rounded-2xl border border-primary/25 bg-gradient-to-br from-[#0E1928] via-[#0A1220] to-[#050914] overflow-hidden shadow-[0_8px_32px_rgba(2,6,18,0.45)]',
        large ? 'p-6 sm:p-8' : 'p-5 sm:p-6'
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-primary/15 blur-3xl"
      />
      <div className="relative z-10">
        <div className={cn('flex items-center justify-between gap-3', large ? 'mb-8' : 'mb-6')}>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 border border-primary/25 text-primary">
              <Wallet className="h-4 w-4" />
            </span>
            <div>
              <span className="block font-headline text-sm font-bold text-foreground leading-none">
                SWallet
              </span>
              <span className="block text-[11px] text-muted-foreground mt-0.5">
                Shared SkillEra Balance
              </span>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-primary bg-primary/10 border border-primary/25 rounded-full px-3 py-1 shrink-0">
            #{appUser?.displayId || 'SK-USER'}
          </span>
        </div>

        <div className={large ? 'mb-8' : 'mb-5'}>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
            Available Balance
          </p>
          <p className={cn('font-headline font-bold text-foreground tracking-tight tabular-nums', large ? 'text-5xl sm:text-6xl' : 'text-4xl sm:text-5xl')}>
            ₹<span className="text-primary">{(appUser?.walletBalance || 0).toLocaleString()}</span>
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{appUser?.name}</p>
            <p className="text-xs font-mono text-muted-foreground truncate">{appUser?.email}</p>
          </div>
          <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
        </div>
      </div>
    </div>
  );

  const renderTransactionRow = (item: any) => (
    <div
      key={item.id}
      className="px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3 bg-card hover:bg-[#121F30] transition-colors"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <span
          className={cn(
            'flex h-10 w-10 rounded-xl border items-center justify-center shrink-0',
            item.isCredit
              ? 'bg-primary/15 border-primary/25 text-primary'
              : 'bg-destructive/15 border-destructive/25 text-[#FCA5A5]'
          )}
        >
          {item.isCredit ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">{item.label}</p>
          <p className="text-xs text-muted-foreground truncate">{item.details || format(item.date, 'MMM d, yyyy · h:mm a')}</p>
          <p className="text-[11px] font-mono text-[#718096] mt-0.5">{format(item.date, 'MMM d, yyyy · h:mm a')}</p>
        </div>
      </div>
      <span
        className={cn(
          'text-sm sm:text-base font-bold tabular-nums shrink-0',
          item.isCredit ? 'text-primary' : 'text-foreground'
        )}
      >
        {item.isCredit ? '+' : '-'}₹{item.amount.toLocaleString()}
      </span>
    </div>
  );

  const renderWithdrawalsList = () => (
    withdrawalsLoading ? (
      <WithdrawalsListSkeleton count={2} />
    ) : withdrawals && withdrawals.length > 0 ? (
      <div className="space-y-3">
        {withdrawals.map((req: any) => {
          const steps = [
            { label: 'Request Sent', desc: 'Your withdrawal request was received.', done: true },
            { label: 'Admin Review', desc: 'Reviewed and approved by admin.', done: req.status === 'approved' || req.status === 'completed' },
            {
              label: 'Payment Sent',
              desc:
                req.status === 'completed' && (req.txnNumber || req.transactionId)
                  ? `Transferred via UPI · UTR: ${req.txnNumber || req.transactionId}`
                  : 'Funds transferred to your UPI ID.',
              done: req.status === 'completed',
            },
          ];
          const isRejected = req.status === 'rejected';
          return (
            <div key={req.id} className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="p-4 sm:p-5 flex items-start justify-between gap-3 border-b border-border bg-[#0A1220]">
                <div className="min-w-0">
                  <p className="font-headline text-2xl font-bold text-foreground tabular-nums">
                    ₹{req.amount?.toLocaleString()}
                  </p>
                  <p className="text-xs font-mono text-muted-foreground truncate mt-0.5">
                    UPI: {req.upiId}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={cn(
                      'inline-block text-xs font-semibold px-3 py-1 rounded-full border',
                      isRejected
                        ? 'text-[#FCA5A5] bg-destructive/15 border-destructive/30'
                        : req.status === 'completed'
                        ? 'text-primary bg-primary/15 border-primary/30'
                        : 'text-[#FCD34D] bg-warning/15 border-warning/30'
                    )}
                  >
                    {isRejected ? 'Rejected' : req.status === 'completed' ? 'Paid' : req.status === 'approved' ? 'Approved' : 'Pending'}
                  </span>
                  <p className="text-[11px] font-mono text-[#718096] mt-1.5">
                    {req.requestedAt?.toDate() ? format(req.requestedAt.toDate(), 'MMM d, yyyy') : ''}
                  </p>
                </div>
              </div>

              <div className="p-4 sm:p-5">
                {isRejected ? (
                  <div className="py-2.5 px-3 rounded-xl bg-destructive/10 border border-destructive/25">
                    <p className="text-xs text-[#FCA5A5] font-semibold text-center">
                      This withdrawal request was rejected by admin.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-3">
                    {steps.map((step, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <span
                          className={cn(
                            'w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5',
                            step.done
                              ? 'bg-primary border-primary text-primary-foreground'
                              : 'bg-[#0A1220] border-border text-[#718096]'
                          )}
                        >
                          {step.done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3 w-3" />}
                        </span>
                        <div className="min-w-0">
                          <p className={cn('text-xs font-semibold', step.done ? 'text-foreground' : 'text-muted-foreground')}>
                            {step.label}
                          </p>
                          <p className="text-[11px] text-[#718096] leading-snug mt-0.5">{step.desc}</p>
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
      <div className="py-16 rounded-2xl border border-dashed border-border bg-card/50 flex flex-col items-center gap-3 text-center px-6">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A1220] border border-border text-muted-foreground">
          <Download className="h-6 w-6" />
        </span>
        <div>
          <p className="text-sm font-bold text-foreground">No withdrawal requests yet</p>
          <p className="text-xs text-muted-foreground mt-1">Request a UPI payout whenever you are ready.</p>
        </div>
        <Button size="sm" variant="outline" onClick={handleOpenWithdraw} className="mt-1">
          <Download className="h-4 w-4" /> Request Payout
        </Button>
      </div>
    )
  );

  const renderActiveContent = () => {
    if (activeTab === 'home') {
      return (
        <div className="space-y-5">
          {/* Top Hero Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-5 items-stretch">
            <div className="lg:col-span-2 flex flex-col">{renderBalanceCard(true)}</div>

            {/* Quick Actions */}
            <div className="grid grid-cols-4 lg:grid-cols-1 gap-2 lg:gap-2.5 lg:h-full">
              {quickActions.map(({ icon: Icon, label, fullLabel, sub, action, primary }) => (
                <button
                  type="button"
                  key={label}
                  onClick={action}
                  className={cn(
                    'flex flex-col lg:flex-row items-center lg:items-center justify-center lg:justify-start gap-1.5 lg:gap-3.5 p-3 lg:px-4 lg:py-3 rounded-2xl border transition-all active:scale-[0.98] text-center lg:text-left h-full',
                    primary
                      ? 'bg-primary/15 border-primary/35 hover:bg-primary/20 text-primary'
                      : 'bg-card border-border hover:border-primary/40 hover:bg-[#121F30] text-foreground'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-xl shrink-0',
                      primary ? 'bg-primary text-primary-foreground' : 'bg-[#0A1220] border border-border text-primary'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className={cn('text-xs lg:text-sm font-bold leading-tight', primary ? 'text-primary' : 'text-foreground')}>
                      <span className="lg:hidden">{label}</span>
                      <span className="hidden lg:inline">{fullLabel}</span>
                    </p>
                    <p className="hidden lg:block text-xs text-muted-foreground mt-0.5">{sub}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Sync Banner */}
          <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-card border border-border">
            <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
            <p className="text-xs sm:text-sm text-muted-foreground">
              Your balance syncs across <strong className="text-foreground">SkillEra</strong> and SWallet instantly.
            </p>
          </div>

          {/* Recent Activity */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Recent Activity
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className="text-xs font-semibold text-primary flex items-center gap-1 hover:underline"
              >
                View All <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {ledgerLoading || topupsLoading ? (
              <TransactionRowsSkeleton count={4} />
            ) : allHistory.slice(0, 5).length > 0 ? (
              <div className="rounded-2xl border border-border overflow-hidden divide-y divide-border bg-card">
                {allHistory.slice(0, 5).map(renderTransactionRow)}
              </div>
            ) : (
              <div className="py-12 rounded-2xl border border-dashed border-border bg-card/50 flex flex-col items-center gap-2 text-center px-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0A1220] border border-border text-muted-foreground">
                  <ArrowRightLeft className="h-5 w-5" />
                </span>
                <p className="text-sm font-semibold text-foreground">No transactions yet</p>
                <p className="text-xs text-muted-foreground">Deposits, transfers, and rewards will appear here.</p>
              </div>
            )}
          </section>
        </div>
      );
    }

    if (activeTab === 'add') {
      return (
        <div className="max-w-xl mx-auto space-y-4">
          <div className="p-5 sm:p-6 rounded-2xl bg-card border border-border space-y-5">
            {!gatewayLoading && activeGateway && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/25">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-xs font-semibold text-primary">
                  {activeGateway === 'cashfree' ? 'Cashfree' : 'Razorpay'} Active
                </span>
              </div>
            )}
            <form onSubmit={handleDepositSubmit} className="space-y-5">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2.5">Quick Select Amount</p>
                <div className="grid grid-cols-3 gap-2">
                  {[100, 200, 500, 1000, 2000, 5000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setDepositAmount(amt)}
                      className={cn(
                        'h-11 rounded-xl border transition-colors font-bold text-sm tabular-nums',
                        depositAmount === amt
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-[#0A1220] border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
                      )}
                    >
                      ₹{amt.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">Custom Amount</p>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary font-bold text-2xl">
                    ₹
                  </span>
                  <Input
                    type="number"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(Number(e.target.value))}
                    className="h-14 font-bold text-2xl pl-10 rounded-xl bg-[#0A1220] border-border tabular-nums"
                  />
                </div>
              </div>
              <Button
                type="submit"
                variant="neon"
                className="w-full h-12 text-sm font-bold rounded-xl"
                disabled={isProcessing || !isButtonReady}
              >
                {isProcessing ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  `Pay ₹${depositAmount.toLocaleString()}`
                )}
              </Button>
            </form>
          </div>
        </div>
      );
    }

    if (activeTab === 'history') {
      return (
        <div className="max-w-4xl mx-auto space-y-4">
          {ledgerLoading || topupsLoading ? (
            <TransactionRowsSkeleton count={6} />
          ) : allHistory.length > 0 ? (
            <div className="rounded-2xl border border-border overflow-hidden divide-y divide-border bg-card">
              {allHistory.map(renderTransactionRow)}
            </div>
          ) : (
            <div className="py-20 rounded-2xl border border-dashed border-border bg-card/50 flex flex-col items-center gap-3 text-center px-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A1220] border border-border text-muted-foreground">
                <ArrowRightLeft className="h-6 w-6" />
              </span>
              <p className="text-sm font-bold text-foreground">No transactions recorded</p>
              <p className="text-xs text-muted-foreground">Your ledger entries will appear here automatically.</p>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex justify-end">
          <Button variant="neon" size="sm" onClick={handleOpenWithdraw} className="h-10 rounded-xl px-4">
            <Download className="h-4 w-4" /> Request Payout
          </Button>
        </div>
        {renderWithdrawalsList()}
      </div>
    );
  };

  return (
    <div className="min-h-svh bg-[#050914] text-foreground flex flex-col lg:flex-row font-body">
      {/* Subtle Ambient Glow */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 right-0 w-[520px] h-[420px] rounded-full bg-primary/[0.06] blur-[140px]" />
      </div>

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex w-64 xl:w-72 shrink-0 h-screen sticky top-0 bg-[#0A1220] border-r border-border flex-col z-20">
        <div className="px-5 h-16 border-b border-border flex items-center gap-2.5 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 border border-primary/25 text-primary">
            <Wallet className="h-5 w-5" />
          </span>
          <div>
            <span className="block font-headline text-base font-extrabold uppercase tracking-tight text-foreground leading-none">
              S<span className="text-primary">Wallet</span>
            </span>
            <span className="block text-[10px] font-medium text-muted-foreground mt-0.5">
              SkillEra Shared Ledger
            </span>
          </div>
        </div>

        <div className="p-4 border-b border-border">
          <div className="rounded-2xl bg-card border border-primary/25 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Your Balance
            </p>
            <p className="font-headline text-2xl font-bold text-foreground tabular-nums">
              ₹<span className="text-primary">{(appUser?.walletBalance || 0).toLocaleString()}</span>
            </p>
            <p className="text-[11px] font-mono text-[#718096] mt-1.5 truncate">{appUser?.email}</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="SWallet navigation">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={cn(
                'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors',
                activeTab === id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/[0.05]'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-border space-y-3">
          <button
            type="button"
            onClick={() => router.push('/dashboard')}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-card border border-border text-xs font-semibold text-foreground hover:border-primary/40 hover:text-primary transition-colors"
          >
            Back to SkillEra
          </button>

          <div className="flex items-center gap-2.5 px-1">
            <span className="w-8 h-8 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center text-xs font-bold text-primary uppercase shrink-0">
              {appUser?.name?.[0] || 'U'}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">{appUser?.name}</p>
              <p className="text-[11px] font-mono text-[#718096] truncate">
                #{appUser?.displayId || 'SK-USER'}
              </p>
            </div>
          </div>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => auth.signOut()}
            className="w-full h-9 rounded-xl text-xs font-semibold"
          >
            <LogOut className="h-3.5 w-3.5 mr-1.5" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Sticky Header (Mobile + Desktop) */}
        <header className="sticky top-0 z-30 border-b border-border bg-[#0A1220]/95 backdrop-blur-xl">
          <div className="px-4 lg:px-8 h-14 lg:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 border border-primary/25 text-primary shrink-0">
              <Wallet className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h1 className="font-headline text-base lg:text-lg font-bold text-foreground truncate leading-tight">
                <span className="lg:hidden">SWallet</span>
                <span className="hidden lg:inline">{tabTitles[activeTab].title}</span>
              </h1>
              <p className="text-[11px] lg:text-xs text-muted-foreground truncate">
                {tabTitles[activeTab].subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-semibold text-foreground leading-tight">{appUser?.name}</p>
              <p className="text-[11px] font-mono text-muted-foreground">{appUser?.email}</p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Account menu"
                  className="w-9 h-9 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-sm font-bold text-primary uppercase hover:bg-primary/20 transition-colors"
                >
                  {appUser?.name?.[0] || 'U'}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-[#121F30] border-border text-foreground rounded-2xl shadow-2xl min-w-[200px] p-1.5"
              >
                <DropdownMenuLabel className="font-semibold text-xs text-muted-foreground px-3 py-2">
                  My Account
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-border" />
                <DropdownMenuItem
                  className="rounded-xl text-sm font-medium cursor-pointer focus:bg-primary/10 focus:text-primary"
                  onClick={() => router.push('/profile')}
                >
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="rounded-xl text-sm font-medium cursor-pointer focus:bg-primary/10 focus:text-primary"
                  onClick={() => setSetPinOpen(true)}
                >
                  Change PIN
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="rounded-xl text-sm font-medium cursor-pointer focus:bg-primary/10 focus:text-primary"
                  onClick={() => router.push('/dashboard')}
                >
                  SkillEra Dashboard
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-border" />
                <DropdownMenuItem
                  className="rounded-xl text-sm font-medium text-[#FCA5A5] cursor-pointer focus:bg-destructive/15 focus:text-[#FCA5A5]"
                  onClick={() => auth.signOut()}
                >
                  <LogOut className="h-4 w-4 mr-2" /> Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 pt-4 pb-20 lg:px-8 lg:py-8 lg:pb-12">
          <div className="lg:hidden mb-4">
            <h2 className="font-headline text-xl font-bold text-foreground">
              {tabTitles[activeTab].title}
            </h2>
          </div>
          {renderActiveContent()}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="SWallet mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0A1220]/95 backdrop-blur-xl border-t border-border"
      >
        <div className="grid grid-cols-4 h-16 max-w-lg mx-auto px-1">
          {tabs.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {isActive && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full bg-primary" />
                )}
                <span
                  className={cn(
                    'flex h-7 w-10 items-center justify-center rounded-full',
                    isActive ? 'bg-primary/15' : 'bg-transparent'
                  )}
                >
                  <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.4 : 2} />
                </span>
                <span className="leading-none">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ── Shared Dialogs ── */}

      {/* Send Money Dialog */}
      <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
        <DialogContent className="border-border bg-[#121F30] rounded-2xl w-[calc(100vw-2rem)] max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2 text-foreground">
              <Send className="h-4 w-4 text-primary" /> Peer Transfer
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Send credits instantly to another SWallet user.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleTransferSubmit} className="space-y-3.5 pt-2">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-medium text-muted-foreground">Recipient Email</label>
                <button
                  type="button"
                  onClick={() => {
                    setTransferOpen(false);
                    setScannerOpen(true);
                  }}
                  className="text-xs text-primary font-semibold flex items-center gap-1 hover:underline"
                >
                  <QrCode className="h-3.5 w-3.5" /> Scan QR
                </button>
              </div>
              <Input
                type="email"
                placeholder="recipient@example.com"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Amount (₹)</label>
              <Input
                type="number"
                placeholder="0.00"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                className="font-bold tabular-nums"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Remarks (optional)</label>
              <Input
                type="text"
                placeholder="Reason for transfer"
                value={transferDesc}
                onChange={(e) => setTransferDesc(e.target.value)}
              />
            </div>
            <Button type="submit" variant="neon" disabled={isTransferring} className="w-full h-11 font-bold text-sm rounded-xl mt-2">
              {isTransferring ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Send'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Withdrawal Dialog */}
      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent className="border-border bg-[#121F30] rounded-2xl w-[calc(100vw-2rem)] max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2 text-foreground">
              <Download className="h-4 w-4 text-primary" /> Request Payout
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Withdraw funds to your UPI ID. Processed after admin verification.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleWithdrawalSubmit} className="space-y-3.5 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Withdrawal Amount (₹)</label>
              <Input
                type="number"
                placeholder="0.00"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="font-bold tabular-nums"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">UPI ID</label>
              <Input
                type="text"
                placeholder="name@okhdfcbank"
                value={withdrawUpiId}
                onChange={(e) => setWithdrawUpiId(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Confirm Account Email</label>
              <Input
                type="email"
                placeholder="Your registered email"
                value={withdrawConfirmEmail}
                onChange={(e) => setWithdrawConfirmEmail(e.target.value)}
                required
              />
            </div>
            <Button type="submit" variant="neon" disabled={isWithdrawing} className="w-full h-11 font-bold text-sm rounded-xl mt-2">
              {isWithdrawing ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Request Payout'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Set PIN Dialog */}
      <Dialog open={setPinOpen} onOpenChange={setSetPinOpen}>
        <DialogContent className="border-border bg-[#121F30] rounded-2xl w-[calc(100vw-2rem)] max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2 text-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" /> Setup Security PIN
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Create a 4-digit PIN to protect outgoing transactions.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSetPinSubmit} className="space-y-3.5 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">New PIN</label>
              <Input
                type="password"
                placeholder="••••"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                className="text-center tracking-[1em] font-bold"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Confirm PIN</label>
              <Input
                type="password"
                placeholder="••••"
                maxLength={4}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value)}
                className="text-center tracking-[1em] font-bold"
                required
              />
            </div>
            <Button type="submit" variant="neon" disabled={isSettingPin} className="w-full h-11 font-bold text-sm rounded-xl mt-2">
              {isSettingPin ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Set PIN'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Enter PIN Prompt Dialog */}
      <Dialog
        open={pinPromptOpen}
        onOpenChange={(open) => {
          setPinPromptOpen(open);
          if (!open) setPendingAction(null);
        }}
      >
        <DialogContent className="border-border bg-[#121F30] rounded-2xl w-[calc(100vw-2rem)] max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2 text-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" /> Enter PIN to Confirm
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Please enter your 4-digit security PIN.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePinConfirm} className="space-y-3.5 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">4-Digit PIN</label>
              <Input
                type="password"
                placeholder="••••"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="text-center tracking-[1em] font-bold"
                required
                autoFocus
              />
            </div>
            <Button
              type="submit"
              variant="neon"
              disabled={isTransferring || isWithdrawing}
              className="w-full h-11 font-bold text-sm rounded-xl mt-2"
            >
              {isTransferring || isWithdrawing ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Transaction'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* QR Code Dialog — pure white QR pad so mobile cameras scan reliably */}
      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogContent className="border-border bg-[#121F30] rounded-2xl w-[calc(100vw-2rem)] max-w-xs flex flex-col items-center text-center">
          <DialogHeader className="w-full text-center">
            <DialogTitle className="text-base font-bold text-foreground">Receive Funds</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Share your QR code or email to receive credits.
            </DialogDescription>
          </DialogHeader>
          <div className="bg-white p-4 rounded-2xl my-3 flex items-center justify-center shadow-lg">
            {appUser?.email ? (
              <QRCode value={`swallet:${appUser.email}`} size={160} level="M" />
            ) : (
              <Loader2 className="h-8 w-8 animate-spin text-black/50" />
            )}
          </div>
          <div className="space-y-0.5 mb-1">
            <p className="text-sm font-bold text-foreground">{appUser?.name}</p>
            <p className="text-xs font-mono text-muted-foreground">{appUser?.email}</p>
          </div>
          <p className="text-[11px] text-[#718096]">Scan with SWallet to transfer instantly</p>
        </DialogContent>
      </Dialog>

      {/* Scanner Dialog */}
      <Dialog open={scannerOpen} onOpenChange={setScannerOpen}>
        <DialogContent className="border-border bg-[#121F30] rounded-2xl w-[calc(100vw-2rem)] max-w-sm flex flex-col items-center">
          <DialogHeader className="w-full text-center">
            <DialogTitle className="text-base font-bold text-foreground">Scan QR</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Scan another user&apos;s SWallet QR code to send funds.
            </DialogDescription>
          </DialogHeader>
          <div className="w-full h-64 overflow-hidden rounded-2xl border border-primary/30 my-2 relative bg-[#0A1220] flex items-center justify-center">
            {scannerOpen ? (
              <Scanner
                onScan={handleScan}
                onError={(err) => console.log('Scanner error:', err)}
                components={{ finder: true }}
                styles={{ container: { width: '100%', height: '100%' } }}
              />
            ) : (
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            )}
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Grant camera permissions if prompted.
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
