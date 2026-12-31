import Link from "next/link";
import { Gamepad2, MessageSquare, Mail, ShieldCheck, MessagesSquare } from "lucide-react";

const FOOTER_LINKS = [
  {
    title: "Platform",
    links: [
      { name: "Tournaments", path: "/tournaments" },
      { name: "How It Works", path: "/how-it-works" },
      { name: "Features", path: "/features" },
      { name: "Download App", path: "/download" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About Us", path: "/about" },
      { name: "Contact Us", path: "/contact" },
      { name: "Support Center", path: "/support-center" },
      { name: "Community", path: "/community" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Privacy Policy", path: "/privacy-policy" },
      { name: "Terms & Conditions", path: "/terms-and-conditions" },
      { name: "Responsible Gaming", path: "/responsible-gaming" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-[#0A1220] py-12 relative z-10">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          <div className="col-span-2">
            <Link href="/welcome" className="inline-flex items-center gap-2.5 mb-4 group">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 border border-primary/25">
                <Gamepad2 className="h-5 w-5 text-primary" />
              </span>
              <span className="font-headline text-2xl font-extrabold tracking-tight text-foreground uppercase">
                Skill<span className="text-primary">Era</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm leading-relaxed">
              Play. Compete. Rise. A competitive esports platform built for fair matches, transparent leaderboards, and fast rewards.
            </p>
            <div className="flex items-center gap-2.5">
              <Link
                href="/community"
                aria-label="Community"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
              >
                <MessagesSquare className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                aria-label="Contact Support"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
              >
                <Mail className="h-4 w-4" />
              </Link>
              <Link
                href="/support-center"
                aria-label="Support Center"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
              >
                <MessageSquare className="h-4 w-4" />
              </Link>
              <Link
                href="/responsible-gaming"
                aria-label="Responsible Gaming"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
              >
                <ShieldCheck className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {FOOTER_LINKS.map((group) => (
            <div key={group.title}>
              <h3 className="font-headline text-sm font-bold uppercase tracking-wider text-foreground mb-4">
                {group.title}
              </h3>
              <ul className="space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.path}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-[#718096]">
            © {new Date().getFullYear()} SkillEra. All rights reserved.
          </p>
          <span className="text-xs font-medium text-muted-foreground">
            18+ Only · Skill-Based Competition · Play Responsibly
          </span>
        </div>
      </div>
    </footer>
  );
}
