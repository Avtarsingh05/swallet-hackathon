'use client';
import { useFirebase, useUser } from "@/firebase";
import {
    collection,
    doc,
    runTransaction,
    getDocs,
    serverTimestamp,
    setDoc,
} from "firebase/firestore";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect, useCallback } from "react";
import {
    CheckCircle2,
    Loader2,
    XCircle,
    RefreshCw,
    MessageSquare,
    Phone,
    Copy,
    Filter,
    Wallet,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdmin } from "@/hooks/use-admin";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// SWallet withdrawal request shape (written by SWallet app)
type SWalletWithdrawal = {
    id: string;
    uid: string;
    // SWallet fields
    displayName?: string;
    username?: string;
    whatsappNumber?: string;
    // Legacy SkillEra fields (for backward compatibility)
    userName?: string;
    userEmail?: string;
    // Common fields
    amount: number;
    upiId: string;
    status: 'pending' | 'completed' | 'rejected' | 'processing';
    requestedAt: any;
    processedAt?: any;
    processedBy?: string;
    txnNumber?: string;
    adminNote?: string;
    balanceLocked?: boolean;
    transactionId?: string; // SkillEra legacy field
};

// Resolve display name across both field schemas
function getDisplayName(r: SWalletWithdrawal): string {
    return r.displayName || r.userName || 'Unknown User';
}
function getSubLabel(r: SWalletWithdrawal): string {
    if (r.username) return `@${r.username}`;
    if (r.userEmail) return r.userEmail;
    return r.uid.slice(0, 10) + '...';
}

function StatusBadge({ status }: { status: string }) {
    const map: Record<string, string> = {
        pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
        processing: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
        completed: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
        rejected: 'bg-red-500/15 text-red-400 border-red-500/30',
    };
    return (
        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${map[status] ?? 'bg-gray-500/15 text-gray-400 border-gray-500/30'}`}>
            {status}
        </span>
    );
}

function CopyButton({ text }: { text: string }) {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };
    return (
        <button onClick={handleCopy} className="ml-1 text-muted-foreground hover:text-white transition-colors">
            {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
    );
}

export function WithdrawalsTable() {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const { isAdmin, isAdminLoading } = useAdmin();
    const { user: currentUser } = useUser();

    const [requests, setRequests] = useState<SWalletWithdrawal[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Approve dialog state
    const [approveDialog, setApproveDialog] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<SWalletWithdrawal | null>(null);
    const [txnNumber, setTxnNumber] = useState('');
    const [isApproving, setIsApproving] = useState(false);

    // Reject dialog state
    const [rejectDialog, setRejectDialog] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [isRejecting, setIsRejecting] = useState(false);

    // Tab filter
    const [activeTab, setActiveTab] = useState<'pending' | 'completed' | 'rejected' | 'all'>('pending');

    const fetchRequests = useCallback(async (silent = false) => {
        if (!firestore || !isAdmin) return;
        if (!silent) setIsLoading(true); else setIsRefreshing(true);
        try {
            const usersSnap = await getDocs(collection(firestore, 'users'));
            const allRequests: SWalletWithdrawal[] = [];

            const promises = usersSnap.docs.map(userDoc =>
                getDocs(collection(firestore, `users/${userDoc.id}/withdrawalRequests`))
            );
            const snapshots = await Promise.all(promises);
            snapshots.forEach(snap => {
                snap.docs.forEach(d => {
                    allRequests.push({ id: d.id, ...d.data() } as SWalletWithdrawal);
                });
            });

            // Sort newest first
            allRequests.sort((a, b) => {
                const ta = a.requestedAt?.seconds ?? a.requestedAt?.toMillis?.() / 1000 ?? 0;
                const tb = b.requestedAt?.seconds ?? b.requestedAt?.toMillis?.() / 1000 ?? 0;
                return tb - ta;
            });

            setRequests(allRequests);
        } catch (e) {
            console.error('Error fetching withdrawals:', e);
            toast({ title: 'Error', description: 'Failed to fetch withdrawal requests.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [firestore, isAdmin, toast]);

    useEffect(() => {
        if (!isAdminLoading && isAdmin) fetchRequests();
    }, [isAdmin, isAdminLoading, fetchRequests]);

    const handleApprove = async () => {
        if (!selectedRequest || !txnNumber.trim()) {
            toast({ title: 'Error', description: 'Enter the bank transaction reference number.', variant: 'destructive' });
            return;
        }

        setIsApproving(true);
        try {
            const reqRef = doc(firestore, `users/${selectedRequest.uid}/withdrawalRequests`, selectedRequest.id);

            await runTransaction(firestore, async (txn) => {
                const reqDoc = await txn.get(reqRef);
                if (!reqDoc.exists() || reqDoc.data()?.status !== 'pending') {
                    throw new Error('This request is no longer pending.');
                }
                txn.update(reqRef, {
                    status: 'completed',
                    txnNumber: txnNumber.trim(),
                    transactionId: txnNumber.trim(), // compat
                    processedAt: serverTimestamp(),
                    processedBy: currentUser?.uid || 'admin',
                    balanceLocked: false,
                });
            });

            // Write approval ledger entry into walletTransactions
            const ledgerRef = doc(collection(firestore, 'walletTransactions'));
            await setDoc(ledgerRef, {
                txnId: txnNumber.trim(),
                uid: selectedRequest.uid,
                type: 'withdrawal_approved',
                amount: selectedRequest.amount,
                balanceBefore: 0,
                balanceAfter: 0,
                description: `Withdrawal approved by admin. Ref: ${txnNumber.trim()}`,
                status: 'completed',
                appSource: 'swallet',
                createdAt: serverTimestamp(),
                metadata: { requestId: selectedRequest.id, adminUid: currentUser?.uid || 'admin' },
            });

            toast({ title: '✅ Paid!', description: `Marked ₹${selectedRequest.amount} to ${getDisplayName(selectedRequest)} as completed.` });
            setRequests(prev => prev.map(r =>
                r.id === selectedRequest.id
                    ? { ...r, status: 'completed', txnNumber: txnNumber.trim(), transactionId: txnNumber.trim() }
                    : r
            ));
            setApproveDialog(false);
            setSelectedRequest(null);
            setTxnNumber('');
        } catch (error) {
            const msg = error instanceof Error ? error.message : 'Failed to approve withdrawal.';
            toast({ title: 'Error', description: msg, variant: 'destructive' });
        } finally {
            setIsApproving(false);
        }
    };

    const handleReject = async () => {
        if (!selectedRequest || !rejectReason.trim()) {
            toast({ title: 'Error', description: 'Enter a rejection reason.', variant: 'destructive' });
            return;
        }

        setIsRejecting(true);
        try {
            const reqRef = doc(firestore, `users/${selectedRequest.uid}/withdrawalRequests`, selectedRequest.id);
            const userRef = doc(firestore, 'users', selectedRequest.uid);

            await runTransaction(firestore, async (txn) => {
                const reqDoc = await txn.get(reqRef);
                const userDoc = await txn.get(userRef);

                if (!reqDoc.exists() || reqDoc.data()?.status !== 'pending') {
                    throw new Error('This request is no longer pending.');
                }

                const currentBalance = (userDoc.exists() ? userDoc.data()?.walletBalance : 0) ?? 0;
                const refundedBalance = currentBalance + selectedRequest.amount;

                // Refund balance
                txn.update(userRef, { walletBalance: refundedBalance });

                // Update request
                txn.update(reqRef, {
                    status: 'rejected',
                    adminNote: rejectReason.trim(),
                    processedAt: serverTimestamp(),
                    processedBy: currentUser?.uid || 'admin',
                    balanceLocked: false,
                });

                // Refund ledger entry
                const txnRef = doc(collection(firestore, 'walletTransactions'));
                txn.set(txnRef, {
                    txnId: `REF-${selectedRequest.id.substring(0, 8).toUpperCase()}`,
                    uid: selectedRequest.uid,
                    type: 'withdrawal_rejected',
                    amount: selectedRequest.amount,
                    balanceBefore: currentBalance,
                    balanceAfter: refundedBalance,
                    description: `Withdrawal rejected. Reason: ${rejectReason.trim()}`,
                    status: 'completed',
                    appSource: 'swallet',
                    createdAt: serverTimestamp(),
                    metadata: { requestId: selectedRequest.id, adminUid: currentUser?.uid || 'admin', adminNote: rejectReason.trim() },
                });
            });

            toast({ title: '↩ Rejected & Refunded', description: `₹${selectedRequest.amount} refunded to ${getDisplayName(selectedRequest)}'s wallet.` });
            setRequests(prev => prev.map(r =>
                r.id === selectedRequest.id
                    ? { ...r, status: 'rejected', adminNote: rejectReason.trim() }
                    : r
            ));
            setRejectDialog(false);
            setSelectedRequest(null);
            setRejectReason('');
        } catch (error) {
            const msg = error instanceof Error ? error.message : 'Failed to reject withdrawal.';
            toast({ title: 'Error', description: msg, variant: 'destructive' });
        } finally {
            setIsRejecting(false);
        }
    };

    const safeDate = (ts: any) => {
        try {
            if (!ts) return new Date();
            if (typeof ts.toDate === 'function') return ts.toDate();
            if (ts.seconds) return new Date(ts.seconds * 1000);
            return new Date();
        } catch { return new Date(); }
    };

    const filtered = activeTab === 'all'
        ? requests
        : requests.filter(r => r.status === activeTab);

    const pendingCount = requests.filter(r => r.status === 'pending').length;
    const totalVolume = requests.filter(r => r.status === 'pending').reduce((s, r) => s + r.amount, 0);

    if (isAdminLoading || isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-3 text-muted-foreground">
                <Loader2 className="animate-spin h-8 w-8 text-primary" />
                <p className="text-sm">Loading SWallet withdrawal requests...</p>
            </div>
        );
    }

    return (
        <>
            {/* Stats row */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                <Card className="bg-amber-500/5 border-amber-500/20">
                    <CardHeader className="pb-2 pt-4 px-4">
                        <CardTitle className="text-xs text-amber-400 uppercase tracking-widest font-black">Pending Queue</CardTitle>
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                        <div className="text-3xl font-black text-amber-400">{pendingCount}</div>
                        <div className="text-xs text-muted-foreground mt-1">Awaiting manual payout</div>
                    </CardContent>
                </Card>
                <Card className="bg-primary/5 border-primary/20">
                    <CardHeader className="pb-2 pt-4 px-4">
                        <CardTitle className="text-xs text-primary uppercase tracking-widest font-black">Pending Volume</CardTitle>
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                        <div className="text-3xl font-black text-primary">₹{totalVolume.toLocaleString('en-IN')}</div>
                        <div className="text-xs text-muted-foreground mt-1">Total locked amount</div>
                    </CardContent>
                </Card>
                <Card className="bg-emerald-500/5 border-emerald-500/20">
                    <CardHeader className="pb-2 pt-4 px-4">
                        <CardTitle className="text-xs text-emerald-400 uppercase tracking-widest font-black">Total Processed</CardTitle>
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                        <div className="text-3xl font-black text-emerald-400">{requests.filter(r => r.status === 'completed').length}</div>
                        <div className="text-xs text-muted-foreground mt-1">Completed payouts</div>
                    </CardContent>
                </Card>
            </div>

            {/* Table */}
            <Card className="border-white/5">
                <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
                    <CardTitle className="text-base font-black flex items-center gap-2">
                        <Wallet className="h-4 w-4 text-primary" />
                        SWallet Withdrawal Requests
                    </CardTitle>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => fetchRequests(true)}
                        disabled={isRefreshing}
                        className="border-white/10 hover:bg-white/5"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </CardHeader>
                <CardContent className="p-0">
                    <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
                        <div className="px-4 pt-4 border-b border-white/5">
                            <TabsList className="bg-white/5">
                                <TabsTrigger value="pending" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
                                    Pending {pendingCount > 0 && <span className="ml-1.5 bg-amber-500 text-black text-[10px] font-black rounded-full px-1.5 py-0.5">{pendingCount}</span>}
                                </TabsTrigger>
                                <TabsTrigger value="completed" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">Completed</TabsTrigger>
                                <TabsTrigger value="rejected" className="data-[state=active]:bg-red-500/20 data-[state=active]:text-red-400">Rejected</TabsTrigger>
                                <TabsTrigger value="all">All ({requests.length})</TabsTrigger>
                            </TabsList>
                        </div>

                        <TabsContent value={activeTab} className="mt-0">
                            {filtered.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
                                    <Filter className="h-8 w-8 opacity-30" />
                                    <p className="text-sm">No {activeTab === 'all' ? '' : activeTab} withdrawal requests.</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="border-white/5 hover:bg-transparent">
                                                <TableHead className="text-xs font-black uppercase tracking-wider text-muted-foreground/60">User</TableHead>
                                                <TableHead className="text-xs font-black uppercase tracking-wider text-muted-foreground/60">Amount</TableHead>
                                                <TableHead className="text-xs font-black uppercase tracking-wider text-muted-foreground/60">UPI ID</TableHead>
                                                <TableHead className="text-xs font-black uppercase tracking-wider text-muted-foreground/60">WhatsApp</TableHead>
                                                <TableHead className="text-xs font-black uppercase tracking-wider text-muted-foreground/60">Requested</TableHead>
                                                <TableHead className="text-xs font-black uppercase tracking-wider text-muted-foreground/60">Status</TableHead>
                                                <TableHead className="text-right text-xs font-black uppercase tracking-wider text-muted-foreground/60">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filtered.map((req) => (
                                                <TableRow key={req.id} className="border-white/5 hover:bg-white/[0.02]">
                                                    <TableCell>
                                                        <div className="font-semibold text-sm">{getDisplayName(req)}</div>
                                                        <div className="text-xs text-muted-foreground">{getSubLabel(req)}</div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className="font-black text-amber-400 text-base">₹{req.amount.toLocaleString('en-IN')}</span>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-1 font-mono text-xs">
                                                            {req.upiId}
                                                            <CopyButton text={req.upiId} />
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {req.whatsappNumber ? (
                                                            <div className="flex items-center gap-1.5">
                                                                <a
                                                                    href={`https://wa.me/91${req.whatsappNumber}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                                                                >
                                                                    <MessageSquare className="h-3.5 w-3.5" />
                                                                    {req.whatsappNumber}
                                                                </a>
                                                                <CopyButton text={req.whatsappNumber} />
                                                            </div>
                                                        ) : (
                                                            <span className="text-xs text-muted-foreground">—</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-xs text-muted-foreground">
                                                        {format(safeDate(req.requestedAt), 'MMM d, yyyy')}
                                                        <div className="text-[10px] opacity-60">{format(safeDate(req.requestedAt), 'h:mm a')}</div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <StatusBadge status={req.status} />
                                                        {req.txnNumber && (
                                                            <div className="text-[10px] text-muted-foreground mt-1 font-mono">Ref: {req.txnNumber}</div>
                                                        )}
                                                        {req.adminNote && (
                                                            <div className="text-[10px] text-red-400 mt-1">Note: {req.adminNote}</div>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        {req.status === 'pending' && (
                                                            <div className="flex items-center justify-end gap-2">
                                                                <Button
                                                                    size="sm"
                                                                    className="bg-emerald-600 hover:bg-emerald-500 text-white h-8 text-xs"
                                                                    onClick={() => { setSelectedRequest(req); setApproveDialog(true); setTxnNumber(''); }}
                                                                >
                                                                    <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                                                                    Mark Paid
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="destructive"
                                                                    className="h-8 text-xs"
                                                                    onClick={() => { setSelectedRequest(req); setRejectDialog(true); setRejectReason(''); }}
                                                                >
                                                                    <XCircle className="h-3.5 w-3.5 mr-1.5" />
                                                                    Reject
                                                                </Button>
                                                            </div>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            {/* ── Approve Dialog ── */}
            <Dialog open={approveDialog} onOpenChange={setApproveDialog}>
                <DialogContent className="max-w-md bg-[#0E0E2A] border-white/10">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                            Confirm Payment
                        </DialogTitle>
                        <DialogDescription>
                            Transfer the amount to the UPI ID below and enter the bank reference number.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedRequest && (
                        <div className="space-y-4 py-2">
                            <div className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">User</span>
                                    <div className="text-right">
                                        <div className="font-bold">{getDisplayName(selectedRequest)}</div>
                                        <div className="text-xs text-muted-foreground">{getSubLabel(selectedRequest)}</div>
                                    </div>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Amount</span>
                                    <span className="font-black text-amber-400 text-lg">₹{selectedRequest.amount.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex justify-between text-sm items-center">
                                    <span className="text-muted-foreground">UPI ID</span>
                                    <div className="flex items-center gap-1 font-mono text-xs">
                                        {selectedRequest.upiId}
                                        <CopyButton text={selectedRequest.upiId} />
                                    </div>
                                </div>
                                {selectedRequest.whatsappNumber && (
                                    <div className="flex justify-between text-sm items-center">
                                        <span className="text-muted-foreground">WhatsApp</span>
                                        <a
                                            href={`https://wa.me/91${selectedRequest.whatsappNumber}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300"
                                        >
                                            <MessageSquare className="h-3.5 w-3.5" />
                                            {selectedRequest.whatsappNumber}
                                        </a>
                                    </div>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-wider">Bank / UPI Transaction Reference No.</Label>
                                <Input
                                    value={txnNumber}
                                    onChange={(e) => setTxnNumber(e.target.value)}
                                    placeholder="e.g. UTR123456789012"
                                    className="bg-white/5 border-white/10"
                                    autoFocus
                                />
                                <p className="text-xs text-muted-foreground">This UTR/reference will be shown to the user in their SWallet history.</p>
                            </div>
                        </div>
                    )}
                    <div className="flex gap-3">
                        <Button variant="outline" onClick={() => setApproveDialog(false)} className="flex-1 border-white/10">
                            Cancel
                        </Button>
                        <Button
                            onClick={handleApprove}
                            disabled={isApproving || !txnNumber.trim()}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white"
                        >
                            {isApproving ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                            Confirm Payment
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* ── Reject Dialog ── */}
            <Dialog open={rejectDialog} onOpenChange={setRejectDialog}>
                <DialogContent className="max-w-md bg-[#0E0E2A] border-white/10">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <XCircle className="h-5 w-5 text-red-400" />
                            Reject Withdrawal
                        </DialogTitle>
                        <DialogDescription>
                            The amount will be refunded to the user's SWallet balance immediately.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedRequest && (
                        <div className="space-y-4 py-2">
                            <div className="rounded-xl bg-red-500/5 border border-red-500/20 p-4 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">User</span>
                                    <span className="font-bold">{getDisplayName(selectedRequest)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Refund Amount</span>
                                    <span className="font-black text-emerald-400">+₹{selectedRequest.amount.toLocaleString('en-IN')}</span>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-wider">Rejection Reason</Label>
                                <Textarea
                                    value={rejectReason}
                                    onChange={(e) => setRejectReason(e.target.value)}
                                    placeholder="e.g. Invalid UPI ID, duplicate request..."
                                    className="bg-white/5 border-white/10 resize-none"
                                    rows={3}
                                    autoFocus
                                />
                                <p className="text-xs text-muted-foreground">This reason will be shown to the user in their SWallet app.</p>
                            </div>
                        </div>
                    )}
                    <div className="flex gap-3">
                        <Button variant="outline" onClick={() => setRejectDialog(false)} className="flex-1 border-white/10">
                            Cancel
                        </Button>
                        <Button
                            onClick={handleReject}
                            disabled={isRejecting || !rejectReason.trim()}
                            variant="destructive"
                            className="flex-1"
                        >
                            {isRejecting ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <XCircle className="h-4 w-4 mr-2" />}
                            Reject & Refund
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
