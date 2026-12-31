
'use client';

import { useState, useEffect, useRef } from 'react';
import { useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { 
    collection, doc, addDoc, setDoc, 
    onSnapshot, query, orderBy, serverTimestamp, 
    Timestamp, limit, where 
} from 'firebase/firestore';
import type { SupportMessage, AppUser } from '@/lib/types';
import { ChatSkeleton } from '@/components/layout/loading-skeletons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
    Send, ChevronLeft, Loader2, MessageSquare, 
    Zap, Bot, ShieldCheck
} from 'lucide-react';
import { format, subHours } from 'date-fns';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const WELCOME_MSG = "Hi 👋 Welcome to SkillEra Support. How can we help you?";
const BOT_WITHDRAWAL = "Withdrawals are processed within 10 minutes of technical verification.";

export default function SupportChatPage() {
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const [messages, setMessages] = useState<SupportMessage[]>([]);
    const [inputText, setInputText] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [isEstablishing, setIsEstablishing] = useState(true);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Identity Guards
    const userRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
    const { data: appUser } = useDoc<AppUser>(userRef);

    useEffect(() => {
        if (!user || !firestore) return;

        setIsEstablishing(true);
        const threadId = user.uid;
        const messagesRef = collection(firestore, 'support_chats', threadId, 'messages');
        
        // 80-Hour Tactical TTL
        const cutoff = subHours(new Date(), 80);
        const q = query(
            messagesRef, 
            where('createdAt', '>', Timestamp.fromDate(cutoff)),
            orderBy('createdAt', 'asc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as SupportMessage));
            setMessages(msgs);
            setIsEstablishing(false);
            
            // Initial Welcome Protocol if no messages exist
            if (msgs.length === 0) {
                initializeWelcome();
            }
        }, (error) => {
            console.error('[Support Uplink Failed]:', error);
            // Fallback: If query fails (likely due to index), try simple query
            if (error.code === 'failed-precondition') {
                const simpleQ = query(messagesRef, orderBy('createdAt', 'asc'), limit(50));
                onSnapshot(simpleQ, (snap) => {
                    const fallbackMsgs = snap.docs.map(d => ({ id: d.id, ...d.data() } as SupportMessage));
                    setMessages(fallbackMsgs);
                    setIsEstablishing(false);
                });
            } else {
                setIsEstablishing(false);
            }
        });

        return () => unsubscribe();
    }, [user, firestore]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const initializeWelcome = async () => {
        if (!user || !appUser) return;
        const threadRef = doc(firestore, 'support_chats', user.uid);
        const msgRef = collection(threadRef, 'messages');

        await setDoc(threadRef, {
            userId: user.uid,
            userName: appUser.name || 'Warrior',
            userEmail: appUser.email || 'N/A',
            lastMessage: WELCOME_MSG,
            status: 'open',
            updatedAt: serverTimestamp()
        }, { merge: true });

        await addDoc(msgRef, {
            text: WELCOME_MSG,
            sender: 'bot',
            createdAt: serverTimestamp()
        });
    };

    const handleSendMessage = async (e?: React.FormEvent) => {
        e?.preventDefault();
        const text = inputText.trim();
        if (!text || !user || !appUser || isSending) return;

        setIsSending(true);
        setInputText('');

        try {
            const threadRef = doc(firestore, 'support_chats', user.uid);
            const messagesRef = collection(threadRef, 'messages');

            // 1. Sync Thread Metadata
            await setDoc(threadRef, {
                userId: user.uid,
                userName: appUser.name || 'Warrior',
                userEmail: appUser.email || 'N/A',
                lastMessage: text,
                status: 'open',
                updatedAt: serverTimestamp()
            }, { merge: true });

            // 2. Transmit Message
            await addDoc(messagesRef, {
                text,
                sender: 'user',
                createdAt: serverTimestamp()
            });

            // 3. Simple Tactical Chatbot Logic
            if (text.toLowerCase().includes('withdraw')) {
                setTimeout(async () => {
                    await addDoc(messagesRef, {
                        text: BOT_WITHDRAWAL,
                        sender: 'bot',
                        createdAt: serverTimestamp()
                    });
                }, 1500);
            }

        } catch (error: any) {
            toast({ title: 'Transmission Error', description: 'Protocol rejected by Arena security.', variant: 'destructive' });
            setInputText(text);
        } finally {
            setIsSending(false);
        }
    };

    if (isEstablishing) {
        return (
            <div className="flex flex-col h-[calc(100svh-11rem)] max-w-2xl md:max-w-full mx-auto rounded-2xl border border-border bg-card overflow-hidden">
                <div className="p-4 border-b border-border bg-[#0A1220]">
                    <div className="h-5 w-36 rounded-md se-skeleton" />
                </div>
                <div className="flex-1 flex flex-col justify-end">
                    <ChatSkeleton />
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] max-w-2xl md:max-w-full mx-auto px-1.5 pb-2 animate-in fade-in duration-700">
            {/* Tactical Header */}
            <div className="flex items-center justify-between p-4 bg-card/40 backdrop-blur-xl border border-white/5 rounded-t-3xl shadow-xl">
                <div className="flex items-center gap-3">
                    <Button asChild variant="ghost" size="icon" className="rounded-full h-8 w-8 hover:bg-white/10">
                        <Link href="/support"><ChevronLeft className="h-5 w-5" /></Link>
                    </Button>
                    <div>
                        <h1 className="text-sm font-headline font-black uppercase tracking-tight text-white flex items-center gap-2">
                            Arena Command <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                        </h1>
                        <p className="text-[8px] text-muted-foreground uppercase font-bold tracking-widest opacity-60">Support Node Active</p>
                    </div>
                </div>
                <Zap className="h-4 w-4 text-primary fill-current opacity-40" />
            </div>

            {/* Combat Log (Messages) */}
            <div className="flex-1 overflow-y-auto px-2 py-6 space-y-4 no-scrollbar bg-black/20 border-x border-white/5">
                {messages.map((msg, idx) => {
                    const isUser = msg.sender === 'user';
                    const isBot = msg.sender === 'bot';
                    
                    return (
                        <div key={msg.id || idx} className={cn(
                            "flex flex-col max-w-[85%] animate-in slide-in-from-bottom-2",
                            isUser ? "ml-auto items-end" : "mr-auto items-start"
                        )}>
                            <div className={cn(
                                "relative px-4 py-3 rounded-2xl text-xs font-medium shadow-lg leading-relaxed",
                                isUser 
                                    ? "bg-primary text-primary-foreground rounded-tr-none shadow-primary/10" 
                                    : isBot 
                                        ? "bg-white/5 border border-white/10 text-primary italic rounded-tl-none" 
                                        : "bg-muted/40 border border-white/5 text-white rounded-tl-none"
                            )}>
                                {!isUser && (
                                    <div className="flex items-center gap-1.5 mb-1.5 opacity-40">
                                        {isBot ? <ShieldCheck className="h-2.5 w-2.5" /> : <Bot className="h-2.5 w-2.5" />}
                                        <span className="text-[7px] font-black uppercase tracking-widest">{isBot ? 'SkillBot' : 'Command'}</span>
                                    </div>
                                )}
                                {msg.text}
                            </div>
                            <span className="text-[7px] text-muted-foreground font-black uppercase tracking-widest mt-1 opacity-40">
                                {msg.createdAt ? format(msg.createdAt.toDate(), 'HH:mm') : 'Syncing...'}
                            </span>
                        </div>
                    );
                })}
                <div ref={scrollRef} />
            </div>

            {/* Input Module */}
            <div className="p-3 bg-card/40 backdrop-blur-xl border border-white/5 rounded-b-3xl shadow-2xl">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <div className="flex-1 relative group">
                        <Input 
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Brief Command center..."
                            className="h-12 bg-white/5 border-white/10 rounded-2xl pl-4 pr-10 text-xs font-bold focus:ring-primary/20 transition-all placeholder:font-normal placeholder:opacity-30"
                            disabled={isSending}
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            <MessageSquare className="h-4 w-4 text-muted-foreground opacity-20 group-focus-within:opacity-60 transition-opacity" />
                        </div>
                    </div>
                    <Button 
                        type="submit" 
                        disabled={!inputText.trim() || isSending}
                        className="h-12 w-12 rounded-2xl bg-primary text-primary-foreground shadow-xl shadow-primary/20 transition-all active:scale-90"
                    >
                        {isSending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                    </Button>
                </form>
                <div className="mt-2 text-center">
                    <p className="text-[7px] text-muted-foreground/30 font-black uppercase tracking-[0.3em]">
                        Auto-Purge: 80 Hour Tactical TTL Active
                    </p>
                </div>
            </div>
        </div>
    );
}

