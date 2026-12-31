'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Mail, Phone, Camera, Video, ExternalLink } from 'lucide-react';

export default function HelpAndSupportPage() {
  return (
    <div className="space-y-5 max-w-2xl mx-auto w-full animate-in fade-in duration-500">
      <div className="space-y-1">
        <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Help & Support
        </h1>
        <p className="text-sm text-muted-foreground">
          Get help with your account, payments, or match issues.
        </p>
      </div>
      <Card className="border-border bg-card rounded-2xl">
        <CardHeader>
          <CardTitle>Contact Us</CardTitle>
          <CardDescription>
            Reach out to our team via email, WhatsApp, or social media.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { icon: Mail, label: 'Email', text: 'forskillerahelp@gmail.com', href: 'mailto:forskillerahelp@gmail.com' },
            { icon: Phone, label: 'WhatsApp Primary', text: '+91 90136 18694', href: 'https://wa.me/919013618694', external: true },
            { icon: Phone, label: 'WhatsApp Backup', text: '+91 72968 87737', href: 'https://wa.me/917296887737', external: true },
            { icon: Camera, label: 'Instagram', text: '@skillera.online', href: 'https://www.instagram.com/skillera.online', external: true },
            { icon: Video, label: 'YouTube', text: '@SkillEra.online', href: 'https://www.youtube.com/@SkillEra.online', external: true },
          ].map(({ icon: Icon, label, text, href, external }) => (
            <a
              key={label}
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#0A1220] border border-border hover:border-primary/40 transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <span className="block text-[11px] text-muted-foreground">{label}</span>
                  <span className="block text-sm font-semibold text-foreground truncate">{text}</span>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 text-[#718096] group-hover:text-primary shrink-0" />
            </a>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
