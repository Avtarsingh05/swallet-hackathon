import Link from 'next/link';
import { ArrowLeft, Download, Smartphone, ExternalLink, CheckCircle2, Store, ChevronRight, LogIn } from 'lucide-react';

const STEPS = [
  {
    num: 1,
    icon: Store,
    title: 'Open SWallet on Play Store',
    description: 'Tap the button below to open the SWallet app page directly on Google Play Store.',
    cta: { label: 'Open SWallet on Play Store', href: 'https://play.google.com/store/apps/details?id=com.appcollection.swallet&pcampaignid=web_share' },
    tip: null,
  },
  {
    num: 2,
    icon: ExternalLink,
    title: 'Tap the Publisher Name',
    description: 'On the SkillEra Play Store page, scroll down and tap on the developer/publisher name — "Igloo Enterprises". This opens the publisher\'s page showing all their apps.',
    cta: null,
    tip: 'Look for it just below the app title or in the "Developer" section.',
  },
  {
    num: 3,
    icon: Smartphone,
    title: 'Find & Download SWallet',
    description: 'On the Igloo Enterprises publisher page you\'ll see all their apps. Find "SWallet" and tap Install to download it.',
    cta: null,
    tip: 'SWallet is the official withdrawal and payout app linked to your SkillEra account.',
  },
  {
    num: 4,
    icon: LogIn,
    title: 'Sign In with Your SkillEra Account',
    description: 'Open SWallet after installation. Sign in using the exact same Gmail address and password you use on SkillEra.',
    cta: null,
    tip: 'Your SkillEra wallet balance and winnings will appear automatically once you log in.',
  },
];

export default function SWalletDownloadGuidePage() {
  return (
    <div className="min-h-screen bg-[#020817] pb-16">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#020817]/90 backdrop-blur-md border-b border-white/5 px-4 py-3 flex items-center gap-3">
        <Link href="/wallet" className="p-2 rounded-xl hover:bg-white/5 transition-colors">
          <ArrowLeft className="h-5 w-5 text-white" />
        </Link>
        <div>
          <h1 className="text-base font-black text-white uppercase tracking-tight">Get SWallet</h1>
          <p className="text-[10px] text-primary/70 font-bold uppercase tracking-widest">Withdrawal & Payout App</p>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-6 space-y-6">

        {/* Hero Banner */}
        <div className="relative rounded-3xl overflow-hidden border border-primary/20 bg-gradient-to-br from-primary/10 via-emerald-900/20 to-[#020817] p-6">
          <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center">
                <Smartphone className="h-7 w-7 text-primary" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-primary/70">Official App</p>
                <h2 className="text-xl font-black text-white uppercase">SWallet</h2>
                <p className="text-[10px] text-muted-foreground font-medium">by Igloo Enterprises</p>
              </div>
            </div>
            <p className="text-sm text-white/70 leading-relaxed">
              SWallet is the <span className="text-primary font-bold">official withdrawal app</span> for SkillEra. All winnings and payouts are processed through SWallet. It's free to download and uses your same SkillEra login.
            </p>
            <div className="flex gap-2 mt-4 flex-wrap">
              {['Free Download', 'Same Login', 'Instant Payouts', 'Secure'].map(tag => (
                <span key={tag} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-black text-primary uppercase tracking-wide">
                  <CheckCircle2 className="h-3 w-3" />{tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Download Button */}
        <a
          href="https://play.google.com/store/apps/details?id=com.appcollection.swallet&pcampaignid=web_share"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between w-full p-4 rounded-2xl bg-primary text-black font-black text-sm uppercase tracking-widest shadow-lg shadow-primary/30 active:scale-95 transition-transform"
        >
          <div className="flex items-center gap-3">
            <Download className="h-5 w-5" />
            <span>Download SWallet Now</span>
          </div>
          <ChevronRight className="h-5 w-5" />
        </a>

        {/* Step by step guide */}
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 mb-3 px-1">Step-by-step guide</p>
          <div className="space-y-3">
            {STEPS.map(({ num, icon: Icon, title, description, cta, tip }) => (
              <div key={num} className="relative rounded-2xl border border-white/8 bg-white/[0.03] p-4 flex gap-4">
                {/* Step number */}
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center">
                  <span className="text-xs font-black text-primary">{num}</span>
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-start gap-2">
                    <Icon className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <h3 className="text-sm font-black text-white leading-tight">{title}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground/70 leading-relaxed">{description}</p>
                  {tip && (
                    <p className="text-[10px] text-primary/60 font-bold italic">💡 {tip}</p>
                  )}
                  {cta && (
                    <a
                      href={cta.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-1 px-3 py-2 rounded-xl bg-primary/10 border border-primary/20 text-xs font-black text-primary uppercase tracking-wide active:scale-95 transition-transform"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {cta.label}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Info note */}
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 flex gap-3">
          <span className="text-lg">⚠️</span>
          <div>
            <p className="text-xs font-black text-amber-400 uppercase tracking-wide mb-1">Important Note</p>
            <p className="text-xs text-muted-foreground/70 leading-relaxed">
              SWallet is only available on <strong className="text-white">Android (Google Play Store)</strong>. iOS version coming soon. Make sure to use the same Gmail account you registered with on SkillEra.
            </p>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="flex gap-3">
          <a
            href="https://play.google.com/store/apps/details?id=com.appcollection.swallet&pcampaignid=web_share"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-primary text-black font-black text-sm uppercase tracking-widest active:scale-95 transition-transform"
          >
            <Download className="h-4 w-4" />
            Get SWallet
          </a>
          <Link
            href="/wallet"
            className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl border border-white/10 bg-white/5 text-white font-black text-sm uppercase tracking-widest active:scale-95 transition-transform"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        </div>
      </div>
    </div>
  );
}
