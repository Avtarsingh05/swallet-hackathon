
'use client';

import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import type { DeletionRequest } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Loader2, Trash2, Mail, CheckCircle2, UserX, ExternalLink, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export default function DeletionRequestsAdminPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  const requestsRef = useMemoFirebase(() => collection(firestore, 'deletionRequests'), [firestore]);
  const requestsQuery = useMemoFirebase(() => query(requestsRef, orderBy('requestedAt', 'desc')), [requestsRef]);
  const { data: requests, isLoading } = useCollection<DeletionRequest>(requestsQuery);

  const handleProcessRequest = async (requestId: string) => {
    if (!confirm('Mark this warrior as processed? This implies they have been contacted via their provided update email.')) return;
    setIsProcessing(requestId);
    try {
        await updateDoc(doc(firestore, 'deletionRequests', requestId), { status: 'processed' });
        toast({ title: 'Protocol Updated', description: 'Request status shifted to processed.' });
    } catch (e) {
        toast({ title: 'Error', description: 'Failed to update status.', variant: 'destructive' });
    } finally {
        setIsProcessing(null);
    }
  };

  const handlePurgeEntry = async (requestId: string) => {
    if (!confirm('Purge this record from the Command Center? This does NOT delete the actual user account, only the request record.')) return;
    setIsProcessing(requestId);
    try {
        await deleteDoc(doc(firestore, 'deletionRequests', requestId));
        toast({ title: 'Record Purged', description: 'Request removed from Admin Panel.' });
    } catch (e) {
        toast({ title: 'Error', description: 'Failed to delete record.', variant: 'destructive' });
    } finally {
        setIsProcessing(null);
    }
  };

  if (isLoading) return <div className="flex justify-center p-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="space-y-1">
        <h1 className="text-3xl font-headline font-black uppercase italic tracking-tight text-primary flex items-center gap-3">
            <UserX className="h-8 w-8" /> Termination Vault
        </h1>
        <p className="text-muted-foreground text-sm font-medium">Monitoring warrior requests for identity destruction.</p>
      </div>

      <Card className="border-white/5 bg-card/40 backdrop-blur-xl rounded-[2.5rem] overflow-hidden shadow-2xl">
        <CardHeader className="p-8 pb-4 bg-white/[0.02] border-b border-white/5">
            <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                <ShieldAlert className="h-4 w-4" /> Operational Deletion Queue
            </CardTitle>
            <CardDescription className="text-xs mt-1">Review unit requests and contact them via the provided update email before final processing.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader className="bg-white/[0.01]">
                        <TableRow className="border-white/5 h-14 hover:bg-transparent">
                            <TableHead className="text-[10px] font-black uppercase tracking-widest pl-8">Identity</TableHead>
                            <TableHead className="text-[10px] font-black uppercase tracking-widest">Update Email (Uplink)</TableHead>
                            <TableHead className="text-[10px] font-black uppercase tracking-widest">Status</TableHead>
                            <TableHead className="text-[10px] font-black uppercase tracking-widest">Requested On</TableHead>
                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-right pr-8">Control</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {requests?.map((req) => (
                            <TableRow key={req.id} className="border-white/5 hover:bg-white/[0.02] transition-colors h-20 group">
                                <TableCell className="pl-8">
                                    <div className="flex flex-col">
                                        <span className="font-black text-sm text-white uppercase italic">{req.userName}</span>
                                        <span className="text-[9px] text-muted-foreground font-bold tracking-widest opacity-60">{req.uid.substring(0, 12)}...</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <a 
                                        href={`mailto:${req.updateEmail}`} 
                                        className="flex items-center gap-2 text-xs font-bold text-primary hover:text-white transition-colors group/mail"
                                    >
                                        <Mail className="h-3.5 w-3.5 group-hover/mail:scale-110 transition-transform" />
                                        {req.updateEmail}
                                        <ExternalLink className="h-2.5 w-2.5 opacity-30" />
                                    </a>
                                </TableCell>
                                <TableCell>
                                    <Badge variant={req.status === 'pending' ? 'destructive' : 'secondary'} className="text-[9px] font-black uppercase px-2.5 h-6 rounded-lg">
                                        {req.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-[10px] font-bold text-muted-foreground opacity-60">
                                    {req.requestedAt ? format(req.requestedAt.toDate(), 'MMM d, yyyy • p') : 'N/A'}
                                </TableCell>
                                <TableCell className="text-right pr-8 space-x-2">
                                    {isProcessing === req.id ? (
                                        <Loader2 className="h-5 w-5 animate-spin inline-flex" />
                                    ) : (
                                        <>
                                            <Button 
                                                size="sm" 
                                                variant="ghost" 
                                                className="h-9 w-9 rounded-xl hover:bg-primary/10 text-primary/60 hover:text-primary"
                                                onClick={() => handleProcessRequest(req.id)}
                                                disabled={req.status === 'processed'}
                                            >
                                                <CheckCircle2 className="h-4 w-4" />
                                            </Button>
                                            <Button 
                                                size="sm" 
                                                variant="ghost" 
                                                className="h-9 w-9 rounded-xl hover:bg-destructive/10 text-destructive/40 hover:text-destructive"
                                                onClick={() => handlePurgeEntry(req.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                        {(!requests || requests.length === 0) && (
                            <TableRow>
                                <TableCell colSpan={5} className="h-48 text-center py-10">
                                    <div className="flex flex-col items-center gap-3 opacity-20">
                                        <UserX className="h-12 w-12" />
                                        <p className="text-[10px] font-black uppercase tracking-[0.3em]">Vault Empty</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
