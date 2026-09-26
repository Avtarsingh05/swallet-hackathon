import { AnimatedSection } from "@/components/ui/animated-section";
import { Button } from "@/components/ui/button";
import { Download, UserPlus, Swords, Gamepad2, Coins } from "lucide-react";
import Link from "next/link";

const STEPS = [
  {
    number: "01",
    title: "Download App",
    description: "Get the SkillEra APK from our official website and install it on your Android device. It's 100% safe and secure.",
    icon: <Download className="h-10 w-10 text-primary" />,
    color: "text-primary",
  },
  {
    number: "02",
    title: "Create Account",
    description: "Sign up using your phone number or email. Complete your profile and get an instant signup bonus to start playing.",
    icon: <UserPlus className="h-10 w-10 text-secondary" />,
    color: "text-secondary",
  },
  {
    number: "03",
    title: "Join Tournament",
    description: "Browse through hundreds of daily tournaments across different games. Choose your favorite game and join a match.",
    icon: <Swords className="h-10 w-10 text-primary" />,
    color: "text-primary",
  },
  {
    number: "04",
    title: "Play Matches",
    description: "Get your room ID and password before the match starts. Jump into the game, show your skills, and dominate the lobby.",
    icon: <Gamepad2 className="h-10 w-10 text-secondary" />,
    color: "text-secondary",
  },
  {
    number: "05",
    title: "Earn Rewards",
    description: "Win matches, earn points on the leaderboard, and withdraw your cash prizes instantly to your bank account.",
    icon: <Coins className="h-10 w-10 text-primary" />,
    color: "text-primary",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="flex flex-col items-center pb-24">
      {/* Header */}
      <section className="w-full pt-32 pb-16 relative overflow-hidden">
        <div className="container px-4 text-center">
          <AnimatedSection>
            <h1 className="font-headline text-5xl md:text-6xl font-bold mb-6 text-white">
              How It Works
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Your journey to becoming an esports champion starts here. Follow these simple steps to start earning.
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="w-full py-16 relative">
        {/* Background line for desktop */}
        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-1 bg-white/10 -translate-x-1/2 rounded-full" />
        
        <div className="container px-4 max-w-5xl mx-auto">
          <div className="space-y-12 md:space-y-24">
            {STEPS.map((step, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <div key={idx} className={`flex flex-col md:flex-row items-center gap-8 md:gap-16 ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                  
                  {/* Content */}
                  <div className={`w-full md:w-1/2 flex flex-col ${isEven ? 'md:items-end md:text-right' : 'md:items-start md:text-left'} items-center text-center`}>
                    <AnimatedSection direction={isEven ? "left" : "right"}>
                      <div className="p-8 rounded-3xl glass-panel relative group hover:border-primary/30 transition-colors w-full max-w-md">
                        <div className={`text-6xl font-headline font-black absolute -top-8 ${isEven ? '-right-4' : '-left-4'} opacity-10 ${step.color}`}>
                          {step.number}
                        </div>
                        <h3 className="font-headline text-2xl font-bold text-white mb-4 relative z-10">{step.title}</h3>
                        <p className="text-muted-foreground relative z-10">{step.description}</p>
                      </div>
                    </AnimatedSection>
                  </div>

                  {/* Center Node */}
                  <div className="hidden md:flex items-center justify-center relative z-10 w-16 h-16 rounded-full glass-panel border-4 border-background bg-card shadow-[0_0_20px_rgba(0,0,0,0.5)]">
                    {step.icon}
                  </div>

                  {/* Empty space for alternating layout */}
                  <div className="hidden md:block w-full md:w-1/2" />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="w-full py-20 mt-12">
        <div className="container px-4 text-center">
          <AnimatedSection>
            <div className="glass-panel rounded-3xl p-12 max-w-4xl mx-auto relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20" />
              <div className="relative z-10">
                <h2 className="font-headline text-3xl md:text-5xl font-bold text-white mb-6">
                  Ready to Download?
                </h2>
                <p className="text-lg text-muted-foreground mb-8">
                  Join thousands of players and start winning real cash prizes today.
                </p>
                <Link href="/download">
                  <Button variant="neon" size="lg" className="h-14 px-10 text-lg rounded-full">
                    Download APK Now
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
