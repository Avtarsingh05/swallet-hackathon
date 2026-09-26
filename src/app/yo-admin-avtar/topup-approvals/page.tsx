'use client';

import { useFirebase } from '@/firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import type { WalletTopupRequest, AppUser } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { Loader2, Phone, Wallet, CheckCircle2, Clock, RefreshCw, Search } from 'lucide-react';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAdmin } from '@/hooks/use-admin';
import { cn } from '@/lib/utils';

export default function TopupLogsPage() {
  const { firestore } = useFirebase();
  const { isAdmin, isAdminLoading } = useAdmin();
  
  const [topups, setTopups] = useState<WalletTopupRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchAllTopups = useCallback(async () => {
    if (!firestore || !isAdmin) return;
    
    setIsRefreshing(true);
    try {
      // 1. Fetch all users first to build an identity map
      const usersSnap = await getDocs(collection(firestore, 'users'));
      const newUserMap: Record<string, { name: string, phone: string }> = {};
      const userIds: string[] = [];

      usersSnap.docs.forEach(d => {
        const userData = d.data() as AppUser;
        newUserMap[d.id] = {
          name: userData.name || 'Unknown',
          phone: userData.phone || 'N/A'
        };
        userIds.push(d.id);
      });
      
      const allTopups: WalletTopupRequest[] = [];
      
      // 2. Fetch topups for each user iteratively
      const topupPromises = userIds.map(uid => 
        getDocs(query(collection(firestore, 'users', uid, 'walletTopups'), orderBy('requestedAt', 'desc')))
      );
      
      const topupSnapshots = await Promise.all(topupPromises);
      
      topupSnapshots.forEach((snap, index) => {
        const uid = userIds[index];
        snap.docs.forEach(d => {
          const data = d.data();
          allTopups.push({ 
            id: d.id, 
            ...data,
            // Prioritize profile mapping for names and phones
            userName: newUserMap[uid]?.name || data.userName || 'Unknown',
            userPhone: newUserMap[uid]?.phone || data.userPhone || 'N/A'
          } as WalletTopupRequest);
        });
      });

      // 3. Sort by date descending globally
      allTopups.sort((a, b) => {
          const timeA = a.requestedAt?.toMillis() || 0;
          const timeB = b.requestedAt?.toMillis() || 0;
          return timeB - timeA;
      });

      setTopups(allTopups);
    } catch (error) {
      console.error("Error fetching aggregated topups:", error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [firestore, isAdmin]);

  useEffect(() => {
    if (!isAdminLoading && isAdmin) {
        fetchAllTopups();
    }
  }, [isAdmin, isAdminLoading, fetchAllTopups]);

  const filteredTopups = useMemo(() => {
    if (!searchQuery) return topups;
    const q = searchQuery.toLowerCase();
    return topups.filter(t => 
        t.userName?.toLowerCase().includes(q) || 
        t.userPhone?.toLowerCase().includes(q) ||
        t.cf_order_id?.toLowerCase().includes(q)
    );
  }, [topups, searchQuery]);

  if (isLoading || isAdminLoading) {
    return (
      <div className="flex h-[60vh] w-full flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Scanning Financial Logs...</p>
      </div>
    );
  }

  const completedTopups = filteredTopups.filter(t => t.status === 'success');
  const unsuccessfulTopups = filteredTopups.filter(t => t.status !== 'success');

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
            <h1 className="text-3xl font-headline font-black tracking-tight flex items-center gap-3">
                <Wallet className="h-8 w-8 text-primary" />
                Wallet Transaction Hub
            </h1>
            <p className="text-muted-foreground text-sm font-medium">Monitoring platform-wide financial injections.</p>
        </div>
        <Button 
            variant="outline" 
            size="sm" 
            onClick={fetchAllTopups} 
            disabled={isRefreshing}
            className="rounded-xl bg-white/5 border-white/10 hover:border-primary/50 transition-all h-11 px-6 font-bold"
        >
            <RefreshCw className={cn("mr-2 h-4 w-4 text-primary", isRefreshing && "animate-spin")} />
            {isRefreshing ? 'Syncing...' : 'Refresh Logs'}
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
            placeholder="Search Warrior Name, Phone or Order ID..." 
            className="pl-10 h-12 bg-card/40 border-white/5 rounded-2xl focus:ring-primary/20"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <Tabs defaultValue="completed" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 bg-white/5 border border-white/5 p-1 rounded-2xl h-12">
          <TabsTrigger value="completed" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-black text-[10px] uppercase tracking-widest transition-all">
            <CheckCircle2 className="mr-2 h-4 w-4" /> Successful
          </TabsTrigger>
          <TabsTrigger value="unsuccessful" className="rounded-xl data-[state=active]:bg-destructive data-[state=active]:text-white font-black text-[10px] uppercase tracking-widest transition-all">
            <Clock className="mr-2 h-4 w-4" /> Not Paid
          </TabsTrigger>
        </TabsList>

        <TabsContent value="completed" className="mt-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <Card className="border-white/5 bg-card/40 backdrop-blur-xl overflow-hidden shadow-2xl rounded-3xl">
            <CardHeader className="p-6 pb-2">
                <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Live Injections</CardTitle>
                <CardDescription className="text-xs">Credits successfully confirmed and added to warrior wallets.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <TopupTable data={completedTopups} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="unsuccessful" className="mt-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <Card className="border-white/5 bg-card/40 backdrop-blur-xl overflow-hidden shadow-2xl rounded-3xl">
            <CardHeader className="p-6 pb-2">
                <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-destructive">Rejected / Abandoned</CardTitle>
                <CardDescription className="text-xs">Sessions that were cancelled by the user or rejected by the gateway.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <TopupTable data={unsuccessfulTopups} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TopupTable({ data }: { data: WalletTopupRequest[] }) {
    if (data.length === 0) {
        return (
            <div className="py-24 text-center flex flex-col items-center gap-4">
                <div className="bg-white/5 p-5 rounded-3xl">
                    <Wallet className="h-10 w-10 text-muted-foreground/20" />
                </div>
                <div>
                    <p className="text-sm font-black text-muted-foreground/40 uppercase tracking-[0.2em]">No Operational Records</p>
                    <p className="text-[10px] text-muted-foreground/20 uppercase font-bold mt-1">Data matching this criteria was not found in the vault.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <Table>
                <TableHeader className="bg-white/[0.02]">
                    <TableRow className="hover:bg-transparent border-white/5 h-14">
                        <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 pl-8">Warrior Identity</TableHead>
                        <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">WhatsApp / Contact</TableHead>
                        <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Injection</TableHead>
                        <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Status</TableHead>
                        <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Timestamp</TableHead>
                        <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 pr-8 text-right">Order Reference</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((req) => {
                        const whatsappMessage = encodeURIComponent(
                            `Payment Successful!\n\n` +
                            `Hi ${req.userName},\n\n` +
                            `Your payment of Rs.${req.amount} has been received successfully.\n\n` +
                            `Transaction ID: ${req.cf_order_id}\n\n` +
                            `You can now continue using SkillEra and join matches.\n\n` +
                            `Thank you for choosing us.\n` +
                            `— Team SkillEra`
                        );

                        return (
                            <TableRow key={req.id} className="hover:bg-white/[0.03] border-white/5 transition-colors h-16">
                                <TableCell className="pl-8">
                                    <span className="font-bold text-sm tracking-tight">{req.userName}</span>
                                </TableCell>
                                <TableCell>
                                    <a 
                                        href={`https://wa.me/${req.userPhone?.replace(/\D/g, '')}?text=${whatsappMessage}`} 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-green-500 transition-colors group"
                                    >
                                        <Phone className="h-3.5 w-3.5 text-green-500 group-hover:scale-110 transition-transform" />
                                        {req.userPhone || 'N/A'}
                                    </a>
                                </TableCell>
                                <TableCell>
                                    <span className="font-black text-primary text-base">₹{req.amount.toLocaleString()}</span>
                                </TableCell>
                                <TableCell>
                                    <Badge 
                                        variant={req.status === 'success' ? 'default' : req.status === 'failed' ? 'destructive' : 'secondary'}
                                        className="text-[9px] font-black uppercase tracking-tighter px-2.5 h-6 rounded-lg"
                                    >
                                        {req.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-[10px] font-bold text-muted-foreground/60">
                                    {req.requestedAt ? format(req.requestedAt.toDate(), 'MMM d, h:mm a') : 'N/A'}
                                </TableCell>
                                <TableCell className="pr-8 text-right">
                                    <code className="text-[10px] font-mono bg-black/20 px-2 py-1 rounded-lg border border-white/5 opacity-60 group-hover:opacity-100 transition-opacity">{req.cf_order_id}</code>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}