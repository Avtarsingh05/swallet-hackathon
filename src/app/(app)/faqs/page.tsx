'use client';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { FAQ } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Skeleton } from '@/components/ui/skeleton';
import { HelpCircle, ShieldCheck, ChevronRight, MessageSquare } from 'lucide-react';
import { useMemo } from 'react';

export default function FaqPage() {
  const { firestore } = useFirebase();
  const faqsRef = useMemoFirebase(() => collection(firestore, 'faqs'), [firestore]);
  const faqsQuery = useMemoFirebase(() => 
    query(faqsRef, where('isActive', '==', true))
  , [faqsRef]);

  const { data: faqs, isLoading } = useCollection<FAQ>(faqsQuery);

  const sortedFaqs = useMemo(() => {
    if (!faqs) return [];
    return [...faqs].sort((a, b) => {
        const timeA = a.createdAt?.toMillis() || 0;
        const timeB = b.createdAt?.toMillis() || 0;
        return timeA - timeB;
    });
  }, [faqs]);

  return (
    <div className="space-y-8 max-w-4xl md:max-w-full mx-auto pb-10 px-1">
      <div className="space-y-1 px-1">
        <div className="flex items-center gap-2 text-primary mb-1">
            <HelpCircle className="h-4 w-4" />
            <span className="text-[9px] font-black uppercase tracking-[0.3em]">Knowledge Base</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-headline font-black uppercase italic tracking-tight text-white">Warrior Support</h1>
        <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest opacity-60">Tactical FAQ & Intelligence</p>
      </div>

      <div className="px-1">
        {isLoading ? (
            <div className="space-y-4">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-2xl" />)}
            </div>
        ) : sortedFaqs && sortedFaqs.length > 0 ? (
            <div className="bg-card/40 backdrop-blur-xl rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl">
                <Accordion type="single" collapsible className="w-full">
                {sortedFaqs.map((faq) => (
                    <AccordionItem key={faq.id} value={faq.id} className="border-b last:border-0 border-white/5 px-6 sm:px-8">
                    <AccordionTrigger className="text-left text-sm sm:text-base font-black italic uppercase tracking-tight hover:no-underline hover:text-primary transition-all py-6">
                        {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-xs sm:text-sm leading-relaxed pb-6 italic">
                        <div className="flex gap-3 bg-white/5 p-4 rounded-2xl border border-white/5">
                            <ChevronRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                            <span>{faq.answer}</span>
                        </div>
                    </AccordionContent>
                    </AccordionItem>
                ))}
                </Accordion>
            </div>
        ) : (
            !isLoading && (
            <div className="mx-1 py-32 rounded-[3.5rem] border-2 border-dashed border-white/5 bg-card/20 flex flex-col items-center justify-center text-center px-8">
                <div className="p-5 rounded-3xl bg-white/5 mb-6">
                    <MessageSquare className="h-12 w-12 text-muted-foreground/10" />
                </div>
                <h3 className="text-xl font-black uppercase tracking-widest">No Intelligence</h3>
                <p className="mt-2 text-sm text-muted-foreground max-w-[240px] italic">Tactical data not found. Contact administration for direct support.</p>
            </div>
            )
        )}
      </div>

      <div className="mx-1 p-6 rounded-[2rem] bg-primary/5 border border-primary/10 flex items-start gap-4">
          <div className="bg-primary/20 p-2.5 rounded-xl">
            <ShieldCheck className="h-5 w-5 text-primary" />
          </div>
          <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-white mb-1">Still Offline?</p>
              <p className="text-[10px] text-muted-foreground leading-relaxed italic opacity-60">
                  If these protocols don't resolve your inquiry, use the secure WhatsApp uplink in the main navigation for direct assistance.
              </p>
          </div>
      </div>
    </div>
  );
}

