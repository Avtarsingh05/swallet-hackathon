import { AnimatedSection } from "@/components/ui/animated-section";
import { Trophy, RefreshCw, Wallet, Zap, Headset, BarChart3, Users, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    icon: <Trophy className="h-8 w-8 text-primary" />,
    title: "Daily Tournaments",
    description: "Compete every day in hundreds of tournaments across multiple game titles. Free and paid entry available.",
  },
  {
    icon: <RefreshCw className="h-8 w-8 text-secondary" />,
    title: "Real-Time Updates",
    description: "Get instant notifications for match starts, room IDs, and live score updates directly in the app.",
  },
  {
    icon: <Wallet className="h-8 w-8 text-primary" />,
    title: "Secure Wallet System",
    description: "Your money is 100% safe. Add funds easily using UPI, cards, or net banking with bank-grade encryption.",
  },
  {
    icon: <Zap className="h-8 w-8 text-secondary" />,
    title: "Fast Withdrawals",
    description: "No more waiting for your winnings. Withdraw your cash to your bank account or UPI instantly, 24/7.",
  },
  {
    icon: <Headset className="h-8 w-8 text-primary" />,
    title: "Live Support",
    description: "Stuck somewhere? Our dedicated support team is available around the clock to help you with any issues.",
  },
  {
    icon: <BarChart3 className="h-8 w-8 text-secondary" />,
    title: "Leaderboards",
    description: "Track your progress, see where you stand globally, and earn extra rewards for topping the charts.",
  },
  {
    icon: <Users className="h-8 w-8 text-primary" />,
    title: "Community System",
    description: "Find teammates, join squads, and interact with other passionate gamers in our thriving community.",
  },
  {
    icon: <ShieldCheck className="h-8 w-8 text-secondary" />,
    title: "Fair Play Environment",
    description: "Strict anti-cheat measures and manual verification ensure that every match is fair and hackers are banned.",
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
