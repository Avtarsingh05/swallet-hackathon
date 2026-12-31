import { AnimatedSection } from "@/components/ui/animated-section";
import { Trophy, RefreshCw, Wallet, Zap, Headset, BarChart3, Users, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    icon: <Trophy className="h-6 w-6 text-primary" />,
    title: "Daily Tournaments",
    description: "Compete in structured tournaments across multiple game titles with free and paid entries.",
  },
  {
    icon: <RefreshCw className="h-6 w-6 text-primary" />,
    title: "Real-Time Updates",
    description: "Get instant notifications for match starts, Room IDs, and live score updates directly in the app.",
  },
  {
    icon: <Wallet className="h-6 w-6 text-primary" />,
    title: "Secure Wallet System",
    description: "Add funds easily using UPI, cards, or net banking through trusted encrypted payment gateways.",
  },
  {
    icon: <Zap className="h-6 w-6 text-primary" />,
    title: "Fast Withdrawals",
    description: "Verified winnings credited swiftly so you can track and manage your rewards effortlessly.",
  },
  {
    icon: <Headset className="h-6 w-6 text-primary" />,
    title: "Live Support",
    description: "Stuck somewhere? Our dedicated support team is ready to assist with registrations and disputes.",
  },
  {
    icon: <BarChart3 className="h-6 w-6 text-primary" />,
    title: "Leaderboards",
    description: "Track your progress, compare kills and scores, and rise to the top of global standings.",
  },
  {
    icon: <Users className="h-6 w-6 text-primary" />,
    title: "Community System",
    description: "Find teammates, join squads, and connect with competitive gamers across SkillEra.",
  },
  {
    icon: <ShieldCheck className="h-6 w-6 text-primary" />,
    title: "Fair Play Environment",
    description: "Strict anti-cheat rules and manual verification keep every match competitive and fair.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="flex flex-col items-center pb-24">
      {/* Header */}
      <section className="w-full pt-32 pb-16 relative overflow-hidden">
        <div className="container px-4 text-center">
          <AnimatedSection>
            <h1 className="font-headline text-5xl md:text-6xl font-bold mb-6 text-white">
              Premium Features
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need for the ultimate competitive gaming experience, built into one powerful app.
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* Features Grid */}
      <section className="w-full py-16">
        <div className="container px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feature, idx) => (
              <AnimatedSection key={idx} delay={idx * 0.1}>
                <div className="p-8 rounded-3xl glass-panel hover:-translate-y-2 transition-transform duration-300 h-full">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6">
                    {feature.icon}
                  </div>
                  <h3 className="font-headline text-xl font-bold text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="w-full py-20">
        <div className="container px-4 text-center">
          <AnimatedSection>
            <div className="inline-block p-[1px] rounded-full bg-gradient-to-r from-primary via-secondary to-primary bg-[length:200%_auto] animate-gradient">
              <div className="bg-background rounded-full px-8 py-10 md:px-16 md:py-12 glass-panel">
                <h2 className="font-headline text-3xl font-bold text-white mb-4">
                  Experience These Features Live
                </h2>
                <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                  Download the app now and unlock the full potential of your gaming skills.
                </p>
                <Link href="/download">
                  <Button variant="neon" size="lg" className="rounded-full px-10">
                    Get The App
                  </Button>
                </Link>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </div>
  );
}
