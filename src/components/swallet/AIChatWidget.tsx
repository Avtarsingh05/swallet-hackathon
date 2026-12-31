'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import type { AppUser } from '@/lib/types';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export function AIChatWidget({ appUser }: { appUser: AppUser | null }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    const newMessages: Message[] = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await fetch('/api/swallet/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          userContext: appUser ? {
            name: appUser.name,
            email: appUser.email,
            walletBalance: appUser.walletBalance,
            withdrawnAmount: appUser.withdrawnAmount
          } : null
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch response');
      
      setMessages(prev => [...prev, { role: 'model', content: data.text }]);
    } catch (err: any) {
      toast({ title: 'AI Error', description: err.message, variant: 'destructive' });
      setMessages(prev => [...prev, { role: 'model', content: 'Sorry, I encountered an error. Please try again later.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        aria-label="Open SWallet AI assistant"
        className={`fixed bottom-20 lg:bottom-6 right-5 h-12 w-12 rounded-full shadow-[0_6px_24px_rgba(34,197,94,0.3)] bg-primary hover:bg-[#16A34A] text-primary-foreground transition-all hover:scale-105 z-40 ${isOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100'}`}
      >
        <Sparkles className="h-5 w-5" />
      </Button>

      <div 
        className={`fixed bottom-[72px] lg:bottom-6 right-4 w-[350px] max-w-[calc(100vw-2rem)] h-[460px] max-h-[calc(100svh-7rem)] bg-[#0E1928] backdrop-blur-2xl border border-border rounded-2xl shadow-2xl flex flex-col transition-all duration-200 origin-bottom-right ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'}`}
        style={{ zIndex: 9999 }}
      >
        <div className="flex items-center justify-between p-4 border-b border-border bg-[#0A1220] rounded-t-2xl">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary/15 border border-primary/25 p-2 rounded-xl">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">SWallet AI</h3>
              <p className="text-[11px] text-primary font-medium">Powered by Gemini</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} aria-label="Close AI assistant" className="text-muted-foreground hover:text-foreground rounded-xl h-8 w-8">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 mt-10">
              <div className="h-14 w-14 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center">
                <Sparkles className="h-7 w-7 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="text-foreground font-semibold text-sm">How can I help you today?</p>
                <p className="text-xs text-muted-foreground">Ask about your balance, transactions, or SWallet features.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm font-medium' : 'bg-[#121F30] border border-border text-foreground rounded-tl-sm'}`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#121F30] border border-border text-foreground rounded-2xl rounded-tl-sm p-3 flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" /> <span className="text-xs text-muted-foreground">Thinking...</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        <div className="p-3.5 border-t border-border bg-[#0A1220] rounded-b-2xl">
          <form onSubmit={handleSend} className="flex gap-2">
            <Input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything..."
              className="bg-[#050914] border-border text-foreground h-11 rounded-xl focus-visible:ring-primary"
              disabled={isLoading}
            />
            <Button type="submit" size="icon" aria-label="Send message" disabled={!input.trim() || isLoading} className="h-11 w-11 rounded-xl bg-primary hover:bg-[#16A34A] text-primary-foreground shrink-0">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </>
  );
}
