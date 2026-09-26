'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { BellRing, Loader2, Send, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { sendPushNotification } from '@/app/actions/notifications';
import { Badge } from '@/components/ui/badge';

const EXAMPLES = [
    {
        label: 'Match Starting',
        title: '🎮 Tournament Starting Soon!',
        message: 'Get ready! Your registered BGMI tournament starts in 15 minutes. Join the room now.'
    },
    {
        label: 'Prizes Sent',
        title: '🏆 Winnings Distributed',
        message: "Check your wallet! The prizes for yesterday's matches have been credited to the winners."
    },
    {
        label: 'New Tournament',
        title: '🔥 Huge Prize Pool Match Added',
        message: 'We just launched a special weekend tournament with a ₹10,000 prize pool! Register before slots fill up.'
    },
    {
        label: 'Server Maintenance',
        title: '⚙️ Scheduled Maintenance',
        message: 'The app will be down for 30 minutes tonight at 2 AM for an important upgrade.'
    }
];

export function PushNotificationManager() {
    const { toast } = useToast();
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [isSending, setIsSending] = useState(false);

    const handleSend = async () => {
        if (!title.trim() || !message.trim()) {
            toast({
                title: 'Validation Error',
                description: 'Please provide both a title and a message.',
                variant: 'destructive',
            });
            return;
        }

        setIsSending(true);
        try {
            const result = await sendPushNotification(title, message);
            
            if (result.success) {
                toast({
                    title: 'Notification Sent! 🚀',
                    description: `Successfully broadcasted to your users.`,
                });
                setTitle('');
                setMessage('');
            } else {
                toast({
                    title: 'Failed to Send',
                    description: result.error,
                    variant: 'destructive',
                });
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Something went wrong.',
                variant: 'destructive',
            });
        } finally {
            setIsSending(false);
        }
    };

    const loadExample = (example: typeof EXAMPLES[0]) => {
        setTitle(example.title);
        setMessage(example.message);
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Compose Section */}
            <div className="space-y-4">
                <div className="space-y-1.5">
                    <Label htmlFor="push-title" className="text-muted-foreground text-xs uppercase tracking-wider font-bold">Push Title</Label>
                    <Input 
                        id="push-title" 
                        placeholder="e.g. 🏆 Match Starting Soon!" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="bg-black/20 border-white/10 text-white font-semibold"
                        maxLength={50}
                    />
                    <p className="text-[10px] text-muted-foreground/60 text-right">{title.length}/50</p>
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="push-message" className="text-muted-foreground text-xs uppercase tracking-wider font-bold">Message Body</Label>
                    <Textarea 
                        id="push-message" 
                        placeholder="Type your push notification message here..." 
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="min-h-[120px] bg-black/20 border-white/10 resize-none text-sm"
                        maxLength={150}
                    />
                    <p className="text-[10px] text-muted-foreground/60 text-right">{message.length}/150</p>
                </div>

                <Button 
                    onClick={handleSend} 
                    disabled={isSending || !title || !message} 
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl h-12 uppercase font-black tracking-widest text-xs"
                >
                    {isSending ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Broadcasting...
                        </>
                    ) : (
                        <>
                            <Send className="mr-2 h-4 w-4" />
                            Broadcast to All Users
                        </>
                    )}
                </Button>
                
                <p className="text-[10px] text-center text-muted-foreground">
                    This will instantly push a notification to every user who has allowed notifications.
                </p>
            </div>

            {/* Examples Section */}
            <div className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Quick Templates</h3>
                </div>
                
                <div className="grid grid-cols-1 gap-3">
                    {EXAMPLES.map((example, idx) => (
                        <Card 
                            key={idx} 
                            className="bg-white/5 border-white/10 hover:border-primary/50 hover:bg-white/10 transition-all cursor-pointer group"
                            onClick={() => loadExample(example)}
                        >
                            <CardContent className="p-3 flex flex-col gap-1.5">
                                <div className="flex justify-between items-start">
                                    <span className="font-bold text-sm text-white group-hover:text-primary transition-colors line-clamp-1">{example.title}</span>
                                    <Badge variant="outline" className="text-[9px] bg-black/40 border-white/10 shrink-0">{example.label}</Badge>
                                </div>
                                <p className="text-xs text-muted-foreground line-clamp-2">{example.message}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
                
                {/* Preview Card */}
                <div className="mt-6 pt-6 border-t border-white/10">
                    <div className="flex items-center gap-2 mb-3">
                        <BellRing className="h-4 w-4 text-primary" />
                        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Live Preview</h3>
                    </div>
                    <div className="bg-[#121212] p-4 rounded-2xl border border-white/5 shadow-2xl relative overflow-hidden">
                        <div className="flex gap-3 relative z-10">
                            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                                <span className="font-headline font-black text-primary text-xl">S</span>
                            </div>
                            <div className="flex flex-col flex-1">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-white/90">Skill Era</span>
                                    <span className="text-[9px] text-muted-foreground">Now</span>
                                </div>
                                <span className="text-sm font-bold text-white mt-0.5">{title || 'Notification Title'}</span>
                                <p className="text-xs text-muted-foreground leading-tight mt-0.5">{message || 'Your push notification message will appear here.'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
