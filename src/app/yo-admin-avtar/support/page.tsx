
'use client';

import { useState, useEffect, useRef } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { 
    collection, doc, addDoc, 
    onSnapshot, query, orderBy, serverTimestamp, 
    updateDoc, limit, where, Timestamp 
} from 'firebase/firestore';
import type { SupportMessage, SupportThread } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
    MessageSquare, Send, CheckCircle2, 
    Search, User, Loader2, 
    Activity, Mail, ShieldAlert
} from 'lucide-react';
import { format, subHours } from 'date-fns';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function AdminSupportCenter() {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [selectedThread, setSelectedThread] = useState<SupportThread | null>(null);
    const [messages, setMessages] = useState<SupportMessage[]>([]);
    const [replyText, setReplyText] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isSending, setIsSending] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Fetch active threads (filtered by 80-hour TTL)
    const threadsRef = useMemoFirebase(() => collection(firestore, 'support_chats'), [firestore]);
    const threadsQuery = useMemoFirebase(() => query(threadsRef, orderBy('updatedAt', 'desc')), [threadsRef]);
    const { data: threads, isLoading: threadsLoading } = useCollection<SupportThread>(threadsQuery);

    const activeThreads = useMemoFirebase(() => {
        if (!threads) return [];
        const cutoff = subHours(new Date(), 80);
        return threads.filter(t => {
            const q = searchQuery.toLowerCase().trim();
            const matchesSearch = !q || t.userName?.toLowerCase().includes(q) || t.userId.includes(q);
            const isRecent = (t.updatedAt?.toMillis() || 0) > cutoff.getTime();
            return matchesSearch && isRecent;
        });
    }, [threads, searchQuery]);

    // Real-time Message Listener for selected thread
    useEffect(() => {
        if (!selectedThread || !firestore) return;

        const msgsRef = collection(firestore, 'support_chats', selectedThread.id, 'messages');
        const q = query(msgsRef, orderBy('createdAt', 'asc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as SupportMessage));
            setMessages(msgs);
        });

        return () => unsubscribe();
    }, [selectedThread, firestore]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const handleSendReply = async (e?: React.FormEvent) => {
        e?.preventDefault();
        const text = replyText.trim();
        if (!text || !selectedThread || isSending) return;

        setIsSending(true);
        setReplyText('');

        try {
            const threadRef = doc(firestore, 'support_chats', selectedThread.id);
            const msgsRef = collection(threadRef, 'messages');

            await addDoc(msgsRef, {
                text,
                sender: 'admin',
                createdAt: serverTimestamp()
            });

            await updateDoc(threadRef, {
                lastMessage: text,
                updatedAt: serverTimestamp(),
                status: 'open'
            });

        } catch (error) {
            toast({ title: 'System Error', description: 'Uplink failed. Check connection.', variant: 'destructive' });
            setReplyText(text);
        } finally {
            setIsSending(false);
        }
    };

    const resolveThread = async (id: string) => {
        try {
            await updateDoc(doc(firestore, 'support_chats', id), { status: 'closed' });
            toast({ title: 'Protocol Resolved', description: 'Support thread marked as resolved.' });
            if (selectedThread?.id === id) setSelectedThread(null);
        } catch (e) {
            toast({ title: 'Error', description: 'Status update failed.', variant: 'destructive' });
        }
    };

    return (
        <div className="space-y-6 h-full flex flex-col pb-10">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 px-1 pt-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-headline font-black flex items-center gap-3 italic text-primary uppercase tracking-tight">
                        <Activity className="h-8 w-8 text-primary animate-pulse" /> Support Command
                    </h1>
                    <p className="text-muted-foreground text-sm font-medium">80-Hour Tactical TTL Active.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-grow overflow-hidden">
                {/* Threads Sidebar */}
                <Card className="lg:col-span-1 border-white/5 bg-card/40 backdrop-blur-xl rounded-[2rem] overflow-hidden shadow-2xl flex flex-col h-[70vh]">
                    <CardHeader className="p-6 border-b border-white/5 bg-white/[0.02]">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground opacity-40" />
                            <Input 
                                placeholder="Search Warrior..." 
                                className="pl-9 h-10 bg-black/20 border-white/10 text-xs rounded-xl"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </CardHeader>
                    <ScrollArea className="flex-1">
                        <div className="p-2 space-y-1">
                            {threadsLoading ? (
                                [...Array(5)].map((_, i) => <div key={i} className="h-16 w-full bg-white/5 rounded-xl animate-pulse" />)
                            ) : activeThreads.map(thread => (
                                <button
                                    key={thread.id}
                                    onClick={() => setSelectedThread(thread)}
                                    className={cn(
                                        "w-full flex items-start gap-3 p-4 rounded-2xl transition-all duration-300 text-left group",
                                        selectedThread?.id === thread.id 
                                            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/10" 
                                            : "hover:bg-white/5 text-muted-foreground hover:text-white"
                                    )}
                                >
                                    <div className={cn(
                                        "h-10 w-10 rounded-xl flex items-center justify-center border shrink-0 transition-colors",
                                        selectedThread?.id === thread.id ? "bg-white/20 border-white/30" : "bg-white/5 border-white/10"
                                    )}>
                                        <User className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start">
                                            <p className="text-xs font-black uppercase truncate italic">{thread.userName}</p>
                                            <span className="text-[8px] font-black opacity-40 ml-2 whitespace-nowrap">
                                                {thread.updatedAt ? format(thread.updatedAt.toDate(), 'HH:mm') : '...'}
                                            </span>
                                        </div>
                                        <p className="text-[10px] truncate opacity-60 mt-0.5">{thread.lastMessage}</p>
                                        <div className="flex items-center gap-2 mt-2">
                                            <Badge className={cn(
                                                "text-[7px] font-black uppercase px-1.5 h-4 border-none",
                                                thread.status === 'open' ? "bg-orange-500/20 text-orange-500" : "bg-primary/20 text-primary"
                                            )}>
                                                {thread.status}
                                            </Badge>
                                        </div>
                                    </div>
                                </button>
                            ))}
                            {activeThreads.length === 0 && !threadsLoading && (
                                <div className="p-10 text-center opacity-20">
                                    <MessageSquare className="h-10 w-10 mx-auto mb-2" />
                                    <p className="text-[10px] font-black uppercase tracking-widest">No Active Comms</p>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </Card>

                {/* Chat Area */}
                <Card className="lg:col-span-2 border-white/5 bg-card/40 backdrop-blur-xl rounded-[2rem] overflow-hidden shadow-2xl flex flex-col h-[70vh]">
                    {selectedThread ? (
                        <>
                            <CardHeader className="p-6 border-b border-white/5 bg-white/[0.02] flex flex-row items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-inner">
                                        <User className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-headline font-black uppercase italic tracking-tight">{selectedThread.userName}</h3>
                                        <div className="flex items-center gap-3 text-[9px] font-bold text-muted-foreground uppercase opacity-60">
                                            <span className="flex items-center gap-1"><Mail className="h-2.5 w-2.5" /> {selectedThread.userEmail}</span>
                                            <span className="flex items-center gap-1"><ShieldAlert className="h-2.5 w-2.5" /> ID: {selectedThread.id.substring(0, 12)}</span>
                                        </div>
                                    </div>
                                </div>
                                <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="rounded-xl border-primary/30 text-primary hover:bg-primary/10 h-10 px-4 font-black text-[10px] uppercase tracking-widest"
                                    onClick={() => resolveThread(selectedThread.id)}
                                >
                                    <CheckCircle2 className="h-3.5 w-3.5 mr-2" /> Mark Resolved
                                </Button>
                            </CardHeader>

                            <ScrollArea className="flex-1 p-6 bg-black/20">
                                <div className="space-y-4">
                                    {messages.map((msg, idx) => {
                                        const isFromAdmin = msg.sender === 'admin';
                                        
                                        return (
                                            <div key={msg.id || idx} className={cn(
                                                "flex flex-col max-w-[70%]",
                                                isFromAdmin ? "ml-auto items-end" : "mr-auto items-start"
                                            )}>
                                                <div className={cn(
                                                    "px-4 py-3 rounded-2xl text-xs font-medium shadow-xl",
                                                    isFromAdmin 
                                                        ? "bg-primary text-primary-foreground rounded-tr-none" 
                                                        : "bg-muted/40 text-white border border-white/5 rounded-tl-none"
                                                )}>
                                                    {msg.text}
                                                </div>
                                                <span className="text-[8px] font-black uppercase text-muted-foreground opacity-30 mt-1">
                                                    {msg.sender} • {msg.createdAt ? format(msg.createdAt.toDate(), 'HH:mm') : '...'}
                                                </span>
                                            </div>
                                        );
                                    })}
                                    <div ref={scrollRef} />
                                </div>
                            </ScrollArea>

                            <div className="p-6 bg-white/[0.02] border-t border-white/5">
                                <form onSubmit={handleSendReply} className="flex gap-3">
                                    <Input 
                                        placeholder="Type tactical response..." 
                                        className="h-12 bg-black/40 border-white/10 rounded-2xl text-xs font-bold focus:ring-primary/20"
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        disabled={isSending}
                                    />
                                    <Button 
                                        type="submit" 
                                        disabled={!replyText.trim() || isSending}
                                        className="h-12 w-12 rounded-2xl bg-primary text-primary-foreground shadow-xl shadow-primary/20"
                                    >
                                        {isSending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                                    </Button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-20 gap-4 p-10">
                            <div className="bg-white/5 p-10 rounded-[3rem] border border-dashed border-white/10">
                                <Activity className="h-20 w-20 text-muted-foreground mx-auto" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black uppercase italic">Awaiting Selection</h3>
                                <p className="text-xs font-medium max-w-[200px] mt-2">Select an active transmission from the sidebar to establish an uplink.</p>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
