'use client';

import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { FAQ } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Skeleton } from '@/components/ui/skeleton';
import {
  HelpCircle,
  Mail,
  MessageSquare,
  ExternalLink,
  MessageCircle,
  Camera,
  Video,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Link from 'next/link';

const CONTACT = {
  email: 'forskillerahelp@gmail.com',
  whatsapp: '919013618694',
  whatsappDisplay: '+91 90136 18694',
  instagram: 'https://www.instagram.com/skillera.online',
  instagramHandle: '@skillera.online',
  youtube: 'https://www.youtube.com/@SkillEra.online',
  youtubeHandle: '@SkillEra.online',
};

export default function SupportPage() {
  const { firestore } = useFirebase();

  const faqsRef = useMemoFirebase(() => collection(firestore, 'faqs'), [firestore]);
  const faqsQuery = useMemoFirebase(
    () => query(faqsRef, where('isActive', '==', true)),
    [faqsRef]
  );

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
    <div className="space-y-6 w-full max-w-4xl mx-auto animate-in fade-in duration-500">
      <div className="space-y-1">
        <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Help & Support
        </h1>
        <p className="text-sm text-muted-foreground">Get answers and reach the SkillEra team</p>
      </div>

      {/* FAQ Section */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-primary shrink-0" />
          <h2 className="text-sm font-bold text-foreground">Frequently Asked Questions</h2>
        </div>

        {isLoading && (
          <div className="space-y-2.5">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        )}

        {!isLoading && sortedFaqs.length > 0 ? (
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <Accordion type="single" collapsible className="w-full">
              {sortedFaqs.map((faq) => (
                <AccordionItem
                  key={faq.id}
                  value={faq.id}
                  className="border-b last:border-0 border-border px-5"
                >
                  <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:no-underline hover:text-primary transition-colors py-4 leading-snug">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4">
                    <div className="bg-[#0A1220] p-4 rounded-xl border border-border">
                      {faq.answer}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        ) : (
          !isLoading && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center gap-2">
              <HelpCircle className="h-7 w-7 text-muted-foreground" />
              <p className="text-sm font-medium text-muted-foreground">No FAQs available yet</p>
            </div>
          )
        )}
      </section>

      {/* Contact Section */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-primary shrink-0" />
          <h2 className="text-sm font-bold text-foreground">Contact Us</h2>
        </div>
        <Card className="border-border bg-card rounded-2xl overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-foreground">Need help?</CardTitle>
            <CardDescription>
              Our team is available to assist with registrations, payments, or match disputes.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <a
              href={`mailto:${CONTACT.email}`}
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#0A1220] border border-border transition-colors hover:border-primary/40 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="bg-primary/15 p-2 rounded-lg shrink-0 text-primary">
                  <Mail className="h-4 w-4" />
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] text-muted-foreground font-medium">Email</span>
                  <span className="text-xs sm:text-sm font-semibold text-foreground truncate">
                    {CONTACT.email}
                  </span>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 text-[#718096] group-hover:text-primary shrink-0" />
            </a>

            <a
              href={`https://wa.me/${CONTACT.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#0A1220] border border-border transition-colors hover:border-primary/40 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="bg-primary/15 p-2 rounded-lg shrink-0 text-primary">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] text-muted-foreground font-medium">WhatsApp</span>
                  <span className="text-xs sm:text-sm font-semibold text-foreground">
                    {CONTACT.whatsappDisplay}
                  </span>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 text-[#718096] group-hover:text-primary shrink-0" />
            </a>

            <a
              href={CONTACT.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#0A1220] border border-border transition-colors hover:border-primary/40 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="bg-[#121F30] border border-border p-2 rounded-lg shrink-0 text-foreground">
                  <Camera className="h-4 w-4" />
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] text-muted-foreground font-medium">Instagram</span>
                  <span className="text-xs sm:text-sm font-semibold text-foreground">
                    {CONTACT.instagramHandle}
                  </span>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 text-[#718096] group-hover:text-primary shrink-0" />
            </a>

            <a
              href={CONTACT.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#0A1220] border border-border transition-colors hover:border-primary/40 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="bg-[#121F30] border border-border p-2 rounded-lg shrink-0 text-foreground">
                  <Video className="h-4 w-4" />
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] text-muted-foreground font-medium">YouTube</span>
                  <span className="text-xs sm:text-sm font-semibold text-foreground">
                    {CONTACT.youtubeHandle}
                  </span>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 text-[#718096] group-hover:text-primary shrink-0" />
            </a>
          </CardContent>
        </Card>
      </section>

      {/* Legal Links */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-primary shrink-0" />
          <h2 className="text-sm font-bold text-foreground">Legal & Policies</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/privacy-policy"
            className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card hover:border-primary/40 transition-colors group"
          >
            <span className="p-2 rounded-xl bg-primary/15 text-primary shrink-0">
              <FileText className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
              Privacy Policy
            </span>
          </Link>
          <Link
            href="/terms-and-conditions"
            className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card hover:border-primary/40 transition-colors group"
          >
            <span className="p-2 rounded-xl bg-primary/15 text-primary shrink-0">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
              Terms & Conditions
            </span>
          </Link>
        </div>
      </section>

      {/* Floating WhatsApp button — positioned above mobile bottom nav */}
      <a
        href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent('Hello SkillEra Team, I need assistance.')}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 flex items-center justify-center w-12 h-12 bg-primary text-primary-foreground rounded-full shadow-[0_6px_24px_rgba(34,197,94,0.35)] hover:bg-[#16A34A] active:scale-95 transition-all"
        title="Chat on WhatsApp"
        aria-label="Chat with support on WhatsApp"
      >
        <MessageCircle className="h-5 w-5" />
      </a>
    </div>
  );
}
