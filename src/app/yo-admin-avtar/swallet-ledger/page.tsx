'use client';

import React, { useState } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, where } from 'firebase/firestore';
import { logLedgerAndBalanceUpdate, findUserByEmail, type GlobalTransaction } from '@/lib/swallet-service';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { 
  ArrowRightLeft, Search, UserCheck, ShieldAlert, 
  Coins, Plus, Minus, Loader2, ArrowUpRight, ArrowDownLeft 
} from 'lucide-react';

export default function SWalletLedgerAdminPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');

  // Balance adjustment states
  const [targetEmail, setTargetEmail] = useState('');
  const [adjustmentAmount, setAdjustmentAmount] = useState('');
  const [adjustDescription, setAdjustDescription] = useState('');
  const [isAdjusting, setIsAdjusting] = useState(false);

  // Global Transactions Query (live feed)
  const globalTxRef = useMemoFirebase(() => collection(firestore, 'global_transactions'), [firestore]);
  const globalTxQuery = useMemoFirebase(() => 
    globalTxRef ? query(globalTxRef, orderBy('timestamp', 'desc'), limit(50)) : null
  , [globalTxRef]);
  const { data: transactions, isLoading } = useCollection<GlobalTransaction>(globalTxQuery);

  // Filter transactions dynamically
  const filteredTransactions = React.useMemo(() => {
    if (!transactions) return [];
    const q = searchQuery.toLowerCase().trim();
    if (!q) return transactions;

    return transactions.filter(t => 
      t.senderEmail?.toLowerCase().includes(q) || 
      t.receiverEmail?.toLowerCase().includes(q) ||
      t.description?.toLowerCase().includes(q) ||
      t.type?.toLowerCase().includes(q)
    );
  }, [transactions, searchQuery]);

  // Handle manual credit/debit
  const handleAdjustmentSubmit = async (e: React.FormEvent, isCredit: boolean) => {
    e.preventDefault();
    const amountVal = parseFloat(adjustmentAmount);

    if (!targetEmail.trim() || isNaN(amountVal) || amountVal <= 0) {
      toast({ title: 'Input Error', description: 'Please enter a valid user email and positive amount.', variant: 'destructive' });
      return;
    }

    setIsAdjusting(true);
    try {
      // Find the user to ensure they exist
      const targetUser = await findUserByEmail(firestore, targetEmail.trim());
      if (!targetUser) {
        toast({ title: 'User Not Found', description: 'No user registered with this email address.', variant: 'destructive' });
        return;
      }

      const finalAmount = isCredit ? amountVal : -amountVal;
      const type = isCredit ? 'admin_credit' : 'admin_debit';
      const defaultDesc = isCredit ? `Admin manual credit adjustment` : `Admin manual debit adjustment`;
      const desc = adjustDescription.trim() || defaultDesc;

      await logLedgerAndBalanceUpdate(firestore, targetUser.uid, finalAmount, type, desc);

      toast({ 
        title: 'Ledger Updated!', 
        description: `Successfully ${isCredit ? 'credited' : 'debited'} ₹${amountVal} for ${targetEmail}.` 
      });

      // Clear fields
      setTargetEmail('');
      setAdjustmentAmount('');
      setAdjustDescription('');
    } catch (err: any) {
      toast({ title: 'Adjustment Failed', description: err.message || 'Error processing transaction.', variant: 'destructive' });
    } finally {
      setIsAdjusting(false);
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="space-y-1 px-1">
        <h1 className="text-3xl sm:text-5xl font-headline font-black uppercase italic tracking-tight text-white flex items-center gap-3">
          SWallet Ledger <ArrowRightLeft className="h-8 w-8 text-primary" />
        </h1>
        <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest opacity-60">Audit & Adjust User Wallet Balances</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 px-1">
        
        {/* Left Column: Adjustment Controls */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-white/5 bg-card/40 backdrop-blur-xl rounded-[2rem] overflow-hidden shadow-2xl">
            <CardHeader className="p-6 pb-2 bg-white/[0.02] border-b border-white/5">
              <CardTitle className="text-sm font-black uppercase tracking-wider text-primary flex items-center gap-2">
                <Coins className="h-4 w-4" /> Balance Adjuster
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground/50">Credit or debit a user's wallet directly. Updates ledger log immediately.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Target User Email</label>
                <Input 
                  type="email" 
                  placeholder="user@example.com"
                  value={targetEmail}
                  onChange={(e) => setTargetEmail(e.target.value)}
                  className="h-10 bg-black/20 border-white/5 rounded-xl text-xs text-white"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Adjustment Amount (₹)</label>
                <Input 
                  type="number" 
                  placeholder="0.00"
                  value={adjustmentAmount}
                  onChange={(e) => setAdjustmentAmount(e.target.value)}
                  className="h-10 bg-black/20 border-white/5 rounded-xl text-xs text-white font-bold"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Internal Reference / Reason</label>
                <Input 
                  type="text" 
                  placeholder="e.g. Refund for failed tournament entry"
                  value={adjustDescription}
                  onChange={(e) => setAdjustDescription(e.target.value)}
                  className="h-10 bg-black/20 border-white/5 rounded-xl text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4">
                <Button
                  onClick={(e) => handleAdjustmentSubmit(e, true)}
                  disabled={isAdjusting}
                  className="h-11 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground font-black uppercase text-xs tracking-wider flex items-center justify-center gap-1.5"
                >
                  {isAdjusting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Plus className="h-4 w-4" /> Credit</>}
                </Button>
                <Button
                  onClick={(e) => handleAdjustmentSubmit(e, false)}
                  disabled={isAdjusting}
                  className="h-11 rounded-xl bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-xs tracking-wider flex items-center justify-center gap-1.5"
                >
                  {isAdjusting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Minus className="h-4 w-4" /> Debit</>}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Global Transactions Audit Feed */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-white/5 bg-card/40 backdrop-blur-xl rounded-[2rem] overflow-hidden shadow-2xl">
            <CardHeader className="p-6 pb-2 bg-white/[0.02] border-b border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div>
                <CardTitle className="text-sm font-black uppercase tracking-wider text-primary flex items-center gap-2">
                  <ArrowRightLeft className="h-4 w-4" /> Transaction Audit Trail
                </CardTitle>
                <CardDescription className="text-xs text-muted-foreground/50">Showing last 50 transactions across the entire ecosystem.</CardDescription>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground opacity-40" />
                <Input 
                  placeholder="Filter Email, Action..." 
                  className="h-9 pl-9 bg-black/20 border-white/5 text-[10px] rounded-xl font-bold text-white"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-white/[0.01]">
                    <TableRow className="border-white/5 h-12 hover:bg-transparent">
                      <TableHead className="pl-6 text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Sender / Receiver</TableHead>
                      <TableHead className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Type</TableHead>
                      <TableHead className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Description</TableHead>
                      <TableHead className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Timestamp</TableHead>
                      <TableHead className="pr-6 text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-48 text-center">
                          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                        </TableCell>
                      </TableRow>
                    ) : filteredTransactions.length > 0 ? (
                      filteredTransactions.map((tx) => (
                        <TableRow key={tx.id} className="border-white/5 hover:bg-white/[0.02] transition-colors h-16">
                          <TableCell className="pl-6">
                            <div className="flex flex-col gap-0.5">
                              {tx.senderEmail ? (
                                <span className="font-bold text-xs text-white truncate max-w-[140px]">From: {tx.senderEmail}</span>
                              ) : (
                                <span className="text-[9px] text-muted-foreground uppercase font-black">SYSTEM</span>
                              )}
                              {tx.receiverEmail ? (
                                <span className="font-medium text-[10px] text-muted-foreground truncate max-w-[140px]">To: {tx.receiverEmail}</span>
                              ) : null}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/25 text-primary bg-primary/5">
                              {tx.type}
                            </Badge>
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate text-[11px] text-muted-foreground/80 font-medium">
                            {tx.description}
                          </TableCell>
                          <TableCell className="text-[10px] text-muted-foreground/50 font-medium font-mono">
                            {tx.timestamp ? format(tx.timestamp.toDate(), 'MMM dd, yyyy HH:mm') : 'Just now'}
                          </TableCell>
                          <TableCell className="pr-6 text-right">
                            <span className="font-black text-xs text-white">₹{tx.amount.toLocaleString()}</span>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="h-48 text-center opacity-30 text-xs font-black uppercase tracking-wider">
                          No audit records found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>

    </div>
  );
}
