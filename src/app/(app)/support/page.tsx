'use client';

import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { FAQ } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Skeleton } from '@/components/ui/skeleton';
import { HelpCircle, Mail, MessageSquare, ExternalLink, MessageCircle, Camera, Video, FileText, ShieldAlert } from 'lucide-react';
import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Link from 'next/link';

const CONTACT = {
  email: 'forskillerahelp@gmail.com',
  whatsapp: '919013618694',
  whatsappDisplay: '+91 90136 18694',
  Camera: 'https://www.Camera.com/skillera.online',
  instagramHandle: '@skillera.online',
  Video: 'https://Video.com/@SkillEra.online',
  youtubeHandle: '@SkillEra.online',
};

export default function SupportPage() {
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
    <div className="space-y-8 max-w-4xl md:max-w-full mx-auto w-full pb-10 px-1 animate-in fade-in duration-700">
      
      {/* Page Header */}
      <div className="space-y-0.5 px-1 pt-1">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Help & Support</h1>
        <p className="text-xs text-muted-foreground/50">Get answers and reach our team</p>
      </div>

      <div className="space-y-6">
        {/* FAQ Section */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <HelpCircle className="h-4 w-4 text-primary shrink-0" />
            <h2 className="text-sm font-semibold text-white">Frequently Asked Questions</h2>
          </div>
            
          {isLoading && (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-xl bg-white/5" />)}
            </div>
          )}

          {!isLoading && sortedFaqs && sortedFaqs.length > 0 ? (
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <Accordion type="single" collapsible className="w-full">
                {sortedFaqs.map((faq) => (
                  <AccordionItem key={faq.id} value={faq.id} className="border-b last:border-0 border-white/5 px-5">
                    <AccordionTrigger className="text-left text-sm font-medium hover:no-underline hover:text-primary transition-colors py-4 leading-snug">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4">
                      <div className="bg-black/20 p-3.5 rounded-xl border border-white/5">
                        {faq.answer}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ) : (
            !isLoading && (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/8 p-12 text-center">
                <HelpCircle className="mx-auto h-8 w-8 text-muted-foreground/15 mb-3" />
                <p className="text-sm font-medium text-muted-foreground/40">No FAQs available yet</p>
              </div>
            )
          )}
        </section>

        {/* Legal Links */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <ShieldAlert className="h-4 w-4 text-primary shrink-0" />
            <h2 className="text-sm font-semibold text-white">Legal & Policies</h2>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link href="/privacy-policy" className="flex items-center gap-3 p-4 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/10 transition-all group">
              <div className="p-2 rounded-lg bg-primary/10 shrink-0 group-hover:scale-105 transition-transform">
                <FileText className="h-4 w-4 text-primary" />
              </div>
              <span className="text-sm font-medium text-white/80 group-hover:text-white transition-colors">Privacy Policy</span>
            </Link>
            <Link href="/terms-and-conditions" className="flex items-center gap-3 p-4 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/10 transition-all group">
              <div className="p-2 rounded-lg bg-primary/10 shrink-0 group-hover:scale-105 transition-transform">
                <ShieldAlert className="h-4 w-4 text-primary" />
              </div>
              <span className="text-sm font-medium text-white/80 group-hover:text-white transition-colors">Terms of Service</span>
            </Link>
          </div>
        </section>
      </div>

      {/* Contact Section */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 px-1">
          <MessageSquare className="h-4 w-4 text-primary shrink-0" />
          <h2 className="text-sm font-semibold text-white">Contact Us</h2>
        </div>
        <Card className="border-white/5 bg-white/[0.02] rounded-2xl overflow-hidden">
          <CardHeader className="p-5 pb-3">
            <CardTitle className="text-base font-semibold text-white">Need help?</CardTitle>
            <CardDescription className="text-sm">
              Our team is available to assist with registrations, payments, or match disputes.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 p-5 pt-0 sm:grid-cols-2">

            {/* Email */}
            <a href={`mailto:${CONTACT.email}`} className="flex items-center justify-between p-3.5 rounded-xl bg-black/30 border border-white/5 transition-all hover:border-primary/30 hover:bg-black/40 group">
              <div className="flex items-center gap-3 min-w-0">
                <div className="bg-primary/10 p-2 rounded-lg shrink-0">
                  <Mail className="h-4 w-4 text-primary" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] text-muted-foreground/50 font-medium uppercase tracking-wide">Email</span>
                  <span className="text-xs font-medium truncate">{CONTACT.email}</span>
                </div>
              </div>
              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground/30 shrink-0" />
            </a>

            {/* WhatsApp */}
            <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3.5 rounded-xl bg-black/30 border border-white/5 transition-all hover:border-green-500/30 hover:bg-black/40 group">
              <div className="flex items-center gap-3 min-w-0">
                <div className="bg-green-600/10 p-2 rounded-lg shrink-0">
                  <MessageCircle className="h-4 w-4 text-green-500" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] text-muted-foreground/50 font-medium uppercase tracking-wide">WhatsApp</span>
                  <span className="text-xs font-medium">{CONTACT.whatsappDisplay}</span>
                </div>
              </div>
              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground/30 shrink-0" />
            </a>

            {/* Camera */}
            <a href={CONTACT.Camera} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3.5 rounded-xl bg-black/30 border border-white/5 transition-all hover:border-pink-500/30 hover:bg-black/40 group">
              <div className="flex items-center gap-3 min-w-0">
                <div className="bg-pink-500/10 p-2 rounded-lg shrink-0">
                  <Camera className="h-4 w-4 text-pink-500" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] text-muted-foreground/50 font-medium uppercase tracking-wide">Camera</span>
                  <span className="text-xs font-medium">{CONTACT.instagramHandle}</span>
                </div>
              </div>
              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground/30 shrink-0" />
            </a>

            {/* Video */}
            <a href={CONTACT.Video} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3.5 rounded-xl bg-black/30 border border-white/5 transition-all hover:border-red-600/30 hover:bg-black/40 group">
              <div className="flex items-center gap-3 min-w-0">
                <div className="bg-red-600/10 p-2 rounded-lg shrink-0">
                  <Video className="h-4 w-4 text-red-500" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] text-muted-foreground/50 font-medium uppercase tracking-wide">Video</span>
                  <span className="text-xs font-medium">{CONTACT.youtubeHandle}</span>
                </div>
              </div>
              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground/30 shrink-0" />
            </a>

          </CardContent>
        </Card>
      </section>

      {/* Floating WhatsApp button — only visible on this page */}
      <a
        href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent('Hello Skill Era Team, I need assistance.')}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-4 right-4 z-[60] flex items-center justify-center w-12 h-12 bg-green-600 rounded-full shadow-lg shadow-green-900/40 hover:scale-110 active:scale-95 transition-all duration-200 border border-white/10"
        title="Chat on WhatsApp"
      >
        <MessageCircle className="h-5 w-5 text-white" />
      </a>
    </div>
  );
}

