import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AnimatedSection } from "@/components/ui/animated-section";
import {
  Trophy,
  ShieldCheck,
  Zap,
  ChevronRight,
  Gamepad2,
  Download,
  Swords,
  Users,
  Wallet,
  BarChart3,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";

const GAMES = [
  "BGMI",
  "Free Fire Max",
  "Call of Duty Mobile",
  "Clash Royale",
  "Clash of Clans",
  "Valorant Mobile",
  "Mobile Legends",
  "Brawl Stars",
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create your account",
    description: "Sign up in seconds with your email and set up your player identity.",
    icon: Users,
  },
  {
    step: "02",
    title: "Join a live tournament",
    description: "Pick your favorite game, review the match rules, and lock in your slot.",
    icon: Swords,
  },
  {
    step: "03",
    title: "Compete & climb rankings",
    description: "Enter the lobby with verified Room IDs, play fair, and track your leaderboard progress.",
    icon: BarChart3,
  },
  {
    step: "04",
    title: "Earn verified rewards",
    description: "Results are reviewed by admins and rewards are credited directly to your wallet.",
    icon: Trophy,
  },
];

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Fair Play Protected",
    description: "Strict anti-cheat monitoring, manual match verification, and zero tolerance for hacks or emulators.",
  },
  {
    icon: Zap,
    title: "Instant Room & Status Updates",
    description: "Receive match schedules, Room IDs, and tournament announcements directly inside your dashboard.",
  },
  {
    icon: Wallet,
    title: "Secure Wallet System",
    description: "Encrypted payments powered by trusted gateways with transparent transaction and reward history.",
  },
  {
    icon: Gamepad2,
    title: "Built for Competitive Titles",
    description: "Daily solo, duo, and squad tournaments across the most popular mobile esports games.",
  },
];

const FAQS = [
  {
    q: "How do I join a tournament on SkillEra?",
    a: "Sign in on the web or download the Android app, complete your profile with your contact and payout details, open Live Arena, and select any open match.",
  },
  {
    q: "Are tournaments fair and skill-based?",
    a: "Yes. Every match follows published rules and manual verification. Accounts using hacks, mods, or prohibited emulators are permanently banned.",
  },
  {
    q: "Where do I find my Room ID and password?",
    a: "Registered players see match room details inside My Battles before the tournament starts.",
  },
  {
    q: "How are winnings processed?",
    a: "Once match results are verified and declared, rewards reflect in your SkillEra wallet and can be tracked inside the Rewards section.",
  },
];

export default function WelcomePage() {
  return (
    <div className="flex flex-col w-full bg-[#050914] text-foreground overflow-x-clip">
      {/* Hero Section */}
      <section className="relative w-full pt-16 pb-16 sm:pt-24 sm:pb-24 lg:pt-32 lg:pb-28 overflow-hidden">
        {/* Subtle ambient emerald glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[420px] w-[720px] max-w-[140vw] rounded-full bg-primary/10 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 se-subtle-grid opacity-60"
        />

        <div className="container relative z-10 mx-auto px-4 md:px-8 text-center max-w-4xl">
          <AnimatedSection direction="up" delay={0.05}>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/25 bg-primary/10 text-xs font-semibold text-primary mb-6">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span>SKILLERA · PLAY. COMPETE. RISE.</span>
            </div>
          </AnimatedSection>

          <AnimatedSection direction="up" delay={0.12}>
            <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-foreground leading-[1.06] mb-5">
              Your Game. Your Arena.{" "}
              <span className="text-primary">Your Legacy.</span>
            </h1>
          </AnimatedSection>

          <AnimatedSection direction="up" delay={0.18}>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-8 sm:mb-10">
              Compete in structured mobile esports tournaments, climb verified leaderboards, and earn real rewards inside a clean, fair-play gaming platform.
            </p>
          </AnimatedSection>

          <AnimatedSection direction="up" delay={0.24}>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-md sm:max-w-none mx-auto">
              <Button variant="neon" size="lg" asChild className="h-12 px-7 rounded-xl">
                <Link href="/tournaments">
                  <Swords className="h-4 w-4" />
                  Explore Tournaments
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="h-12 px-7 rounded-xl">
                <Link href="/">
                  Join SkillEra
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </AnimatedSection>

          {/* Compact Trust Strip */}
          <AnimatedSection direction="up" delay={0.3}>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs font-medium text-muted-foreground">
              {["100% Skill-Based", "Verified Fair Play", "Real Rewards", "Android & Web"].map(
                (item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                    {item}
                  </span>
                )
              )}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Supported Games Strip */}
      <section className="w-full border-y border-border bg-[#0A1220] py-8">
        <div className="container mx-auto px-4 md:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground mb-5">
            Supported Competitive Titles
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {GAMES.map((game) => (
              <span
                key={game}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-card text-xs sm:text-sm font-semibold text-foreground"
              >
                <Gamepad2 className="h-3.5 w-3.5 text-primary shrink-0" />
                {game}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="w-full py-16 sm:py-24">
        <div className="container mx-auto px-4 md:px-8 max-w-6xl">
          <AnimatedSection direction="up">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary mb-2">
                How SkillEra Works
              </p>
              <h2 className="font-headline text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                From Lobby to Leaderboard in Four Steps
              </h2>
            </div>
          </AnimatedSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HOW_IT_WORKS.map((item, idx) => (
              <AnimatedSection key={item.step} direction="up" delay={idx * 0.06}>
                <div className="h-full rounded-2xl border border-border bg-card p-6 flex flex-col gap-4 hover:border-primary/40 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                      <item.icon className="h-5 w-5" />
                    </span>
                    <span className="font-headline text-2xl font-bold text-[#718096]/60 tabular-nums">
                      {item.step}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-headline text-lg font-bold text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Benefits */}
      <section className="w-full py-16 sm:py-24 bg-[#0A1220] border-y border-border">
        <div className="container mx-auto px-4 md:px-8 max-w-6xl">
          <AnimatedSection direction="up">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary mb-2">
                Why SkillEra
              </p>
              <h2 className="font-headline text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                Engineered for Serious Competitors
              </h2>
            </div>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BENEFITS.map((benefit, idx) => (
              <AnimatedSection key={benefit.title} direction="up" delay={idx * 0.06}>
                <div className="h-full rounded-2xl border border-border bg-card p-6 flex items-start gap-4 hover:border-primary/40 transition-colors">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <benefit.icon className="h-5 w-5" />
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="font-headline text-lg font-bold text-foreground">
                      {benefit.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="w-full py-16 sm:py-24">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl">
          <AnimatedSection direction="up">
            <div className="text-center max-w-xl mx-auto mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary mb-2">
                FAQ
              </p>
              <h2 className="font-headline text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                Common Questions
              </h2>
            </div>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FAQS.map((faq) => (
              <div
                key={faq.q}
                className="rounded-2xl border border-border bg-card p-5 space-y-2"
              >
                <h3 className="flex items-start gap-2 font-semibold text-sm sm:text-base text-foreground">
                  <HelpCircle className="h-4 w-4 text-primary shrink-0 mt-1" />
                  <span>{faq.q}</span>
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed pl-6">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="w-full py-16 sm:py-24 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-[#0E1928] via-[#0A1220] to-[#050914] p-8 sm:p-12 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-64 rounded-full bg-primary/15 blur-3xl"
            />
            <div className="relative z-10 space-y-4 max-w-xl mx-auto">
              <h2 className="font-headline text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                Ready to enter the arena?
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Download the SkillEra Android app or sign in on the web to register for your next tournament.
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
                <Button variant="neon" size="lg" asChild className="h-12 px-7 rounded-xl">
                  <Link href="/download">
                    <Download className="h-4 w-4" />
                    Download App
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild className="h-12 px-7 rounded-xl">
                  <Link href="/">
                    Sign In to Web
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
