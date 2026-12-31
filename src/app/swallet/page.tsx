'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import Link from 'next/link';
import {
  Wallet,
  ShieldCheck,
  QrCode,
  Bot,
  ArrowRight,
  Zap,
  Users,
  TrendingUp,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SWalletLandingSkeleton } from '@/components/layout/loading-skeletons';

export default function SWalletRootPage() {
  const { user, isUserLoading: loading } = useFirebase();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace('/swallet/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return <SWalletLandingSkeleton />;
  }

  if (user) return null;

  return (
    <div className="min-h-svh bg-[#050914] text-foreground font-body overflow-x-clip flex flex-col relative">
      {/* Subtle SkillEra ambient background */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[680px] h-[420px] max-w-[140vw] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute inset-0 se-subtle-grid opacity-50" />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border bg-[#0A1220]/90 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/swallet" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 border border-primary/25 text-primary">
              <Wallet className="h-5 w-5" />
            </span>
            <span className="font-headline text-lg font-extrabold tracking-tight text-foreground uppercase">
              S<span className="text-primary">Wallet</span>
            </span>
            <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 border border-primary/25 rounded-md px-2 py-0.5">
              SkillEra
            </span>
          </Link>

          <Button variant="neon" size="sm" asChild className="h-9 rounded-xl px-4">
            <Link href="/swallet/login">
              Sign In <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        {/* Hero */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-16 pb-14 sm:pt-24 sm:pb-20 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/25 rounded-full px-3.5 py-1.5 mb-6">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-semibold text-primary">Connected to SkillEra Ecosystem</span>
          </div>

          <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-foreground leading-[1.08] mb-5">
            Your Shared <span className="text-primary">Digital Wallet</span>
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-9">
            Manage tournament credits, send instant peer transfers, withdraw to UPI, and scan QR codes — secured with a personal 4-digit PIN.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md sm:max-w-none mx-auto">
            <Button variant="neon" size="lg" asChild className="h-12 px-7 rounded-xl">
              <Link href="/swallet/login">
                Launch SWallet <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild className="h-12 px-7 rounded-xl">
              <Link href="/wallet/get-swallet">Get Mobile App</Link>
            </Button>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Instant Transfers', value: '<1s', icon: Zap },
              { label: 'UPI Payouts', value: '100%', icon: TrendingUp },
              { label: 'PIN Secured', value: '4-Digit', icon: Lock },
              { label: 'AI Assistant', value: 'Gemini', icon: Bot },
            ].map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="bg-card border border-border rounded-2xl p-5 text-center space-y-2 hover:border-primary/40 transition-colors"
              >
                <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="font-headline text-2xl font-bold text-foreground">{value}</div>
                <div className="text-xs font-medium text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary mb-2">Features</p>
            <h2 className="font-headline text-3xl sm:text-4xl font-bold text-foreground">
              Everything in one wallet
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                icon: Zap,
                title: 'Instant P2P Transfers',
                desc: 'Send credits to any SkillEra user by email or by scanning their QR code in real time.',
              },
              {
                icon: TrendingUp,
                title: 'UPI Withdrawals',
                desc: 'Request a payout directly to your UPI ID with transparent status tracking at every step.',
              },
              {
                icon: QrCode,
                title: 'Scannable QR Code',
                desc: 'Share your personal QR code so others can send credits without typing email addresses.',
              },
              {
                icon: ShieldCheck,
                title: '4-Digit PIN Security',
                desc: 'Every outgoing transaction requires your personal PIN to keep your balance protected.',
              },
              {
                icon: Bot,
                title: 'Gemini AI Assistant',
                desc: 'Ask questions about your balance, ledger activity, or SWallet features anytime.',
              },
              {
                icon: Users,
                title: 'Shared Ledger',
                desc: 'Your balance stays synced across SkillEra and SWallet with an immutable transaction log.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-3 hover:border-primary/40 transition-colors"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-headline text-base font-bold text-foreground">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary mb-2">How It Works</p>
            <h2 className="font-headline text-3xl sm:text-4xl font-bold text-foreground">
              3 steps to get started
            </h2>
          </div>
          <div className="space-y-3">
            {[
              {
                step: '01',
                title: 'Sign in with your SkillEra account',
                desc: 'Use the same email or mobile number and password linked to SkillEra.',
              },
              {
                step: '02',
                title: 'Set your 4-digit security PIN',
                desc: 'Create a personal PIN on your first transaction to protect outgoing payments.',
              },
              {
                step: '03',
                title: 'Send, receive & withdraw',
                desc: 'Transfer credits instantly or withdraw verified winnings directly to your UPI ID.',
              },
            ].map((s) => (
              <div
                key={s.step}
                className="flex gap-5 items-start bg-card border border-border rounded-2xl p-5 sm:p-6"
              >
                <span className="font-headline text-2xl font-bold text-primary/70 leading-none shrink-0 tabular-nums">
                  {s.step}
                </span>
                <div>
                  <h3 className="font-semibold text-base text-foreground mb-1">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-20">
          <div className="rounded-3xl border border-primary/25 bg-gradient-to-br from-[#0E1928] via-[#0A1220] to-[#050914] p-8 sm:p-12 text-center space-y-4">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary border border-primary/25">
              <Lock className="h-6 w-6" />
            </span>
            <h2 className="font-headline text-2xl sm:text-3xl font-bold text-foreground">
              Ready to take control?
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto leading-relaxed">
              Your SWallet balance is already linked to your SkillEra account. Sign in to access your wallet.
            </p>
            <div className="pt-2">
              <Button variant="neon" size="lg" asChild className="h-12 px-8 rounded-xl">
                <Link href="/swallet/login">
                  Open SWallet <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border bg-[#0A1220] py-6 px-4 text-center">
        <p className="text-xs text-muted-foreground">
          SWallet is part of the SkillEra ecosystem. &nbsp;·&nbsp;{' '}
          <Link href="/swallet/privacy-policy" className="text-foreground hover:text-primary transition-colors">
            Privacy Policy
          </Link>{' '}
          &nbsp;·&nbsp;{' '}
          <Link href="/swallet/terms-and-conditions" className="text-foreground hover:text-primary transition-colors">
            Terms & Conditions
          </Link>
        </p>
      </footer>
    </div>
  );
}
