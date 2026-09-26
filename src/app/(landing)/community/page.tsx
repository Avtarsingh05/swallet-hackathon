import { AnimatedSection } from "@/components/ui/animated-section";
import { Button } from "@/components/ui/button";
import { MessagesSquare, MessageCircle, Star, Medal, GraduationCap, Flame } from "lucide-react";
import Link from "next/link";

export default function CommunityPage() {
  return (
    <div className="flex flex-col items-center pb-24">
      {/* Header */}
      <section className="w-full pt-32 pb-16 relative overflow-hidden">
        <div className="container px-4 text-center">
          <AnimatedSection>
            <h1 className="font-headline text-5xl md:text-6xl font-bold mb-6 text-white">
              Join Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary neon-glow">Community</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Connect with over 500,000 passionate gamers. Find squads, share strategies, and grow together.
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* Social Platforms */}
      <section className="w-full py-16">
        <div className="container px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <AnimatedSection direction="left">
              <div className="p-8 rounded-3xl glass-panel border-[#5865F2]/30 hover:border-[#5865F2]/60 transition-colors bg-gradient-to-br from-[#5865F2]/10 to-transparent">
                <MessagesSquare className="h-12 w-12 text-[#5865F2] mb-6" />
                <h3 className="text-2xl font-bold text-white mb-3">Discord Server</h3>
                <p className="text-muted-foreground mb-6">
                  Join our official Discord to find teammates, participate in exclusive scrims, and chat directly with admins.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#5865F2] bg-[#5865F2]/10 px-3 py-1 rounded-full">
                    25k+ Online
                  </span>
                  <Link href="#">
                    <Button className="bg-[#5865F2] hover:bg-[#5865F2]/90 text-white rounded-full">
                      Join Discord
                    </Button>
                  </Link>
                </div>
              </div>
            </AnimatedSection>

            <AnimatedSection direction="right">
              <div className="p-8 rounded-3xl glass-panel border-[#25D366]/30 hover:border-[#25D366]/60 transition-colors bg-gradient-to-br from-[#25D366]/10 to-transparent">
                <MessageCircle className="h-12 w-12 text-[#25D366] mb-6" />
                <h3 className="text-2xl font-bold text-white mb-3">WhatsApp Groups</h3>
                <p className="text-muted-foreground mb-6">
                  Get instant tournament updates, quick announcements, and localized community support right on your phone.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#25D366] bg-[#25D366]/10 px-3 py-1 rounded-full">
                    City-wise Groups
                  </span>
                  <Link href="#">
                    <Button className="bg-[#25D366] hover:bg-[#25D366]/90 text-white rounded-full">
                      Join WhatsApp
                    </Button>
                  </Link>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="w-full py-16 bg-card/30">
        <div className="container px-4">
          <AnimatedSection>
            <div className="text-center mb-12">
              <h2 className="font-headline text-3xl md:text-4xl font-bold text-white mb-4">Hall of Fame</h2>
              <p className="text-muted-foreground">Real players, real winnings. See who's dominating the leaderboards.</p>
            </div>
          </AnimatedSection>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              { name: "Viper_Gaming", game: "BGMI", earnings: "₹45,000", badge: "Monthly MVP" },
              { name: "HeadshotKing", game: "Free Fire", earnings: "₹32,500", badge: "Rising Star" },
              { name: "ShadowNinja", game: "CODM", earnings: "₹28,000", badge: "Sniper God" },
            ].map((user, idx) => (
              <AnimatedSection key={idx} delay={idx * 0.1}>
                <div className="p-6 rounded-2xl glass-panel relative overflow-hidden group">
                  <div className="absolute top-0 right-0 bg-primary/20 text-primary text-xs font-bold px-3 py-1 rounded-bl-lg">
                    {user.badge}
                  </div>
                  <div className="flex items-center gap-4 mb-4 mt-2">
                    <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center">
                      <Medal className="h-6 w-6 text-secondary" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-lg">{user.name}</h4>
                      <p className="text-sm text-muted-foreground">{user.game} Player</p>
                    </div>
                  </div>
                  <div className="bg-background/50 rounded-xl p-3 flex justify-between items-center border border-white/5 group-hover:border-primary/30 transition-colors">
                    <span className="text-sm text-muted-foreground">Total Earnings</span>
                    <span className="font-bold text-primary">{user.earnings}</span>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Campus Ambassador */}
      <section className="w-full py-20">
        <div className="container px-4">
          <AnimatedSection>
            <div className="max-w-4xl mx-auto glass-panel rounded-3xl p-8 md:p-12 relative overflow-hidden">
              <div className="absolute right-0 bottom-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px]" />
              
              <div className="flex flex-col md:flex-row gap-8 items-center relative z-10">
                <div className="w-full md:w-1/3 flex justify-center">
                  <div className="w-32 h-32 rounded-full bg-background border-4 border-primary/30 flex items-center justify-center shadow-[0_0_30px_rgba(57,255,20,0.2)]">
                    <GraduationCap className="h-16 w-16 text-primary" />
                  </div>
                </div>
                <div className="w-full md:w-2/3 text-center md:text-left">
                  <div className="inline-flex items-center gap-2 text-primary font-bold mb-2">
                    <Flame className="h-4 w-4" /> Now Hiring
                  </div>
                  <h2 className="font-headline text-3xl font-bold text-white mb-4">
                    Campus Ambassador Program
                  </h2>
                  <p className="text-muted-foreground mb-6">
                    Represent SkillEra in your college. Organize tournaments, invite friends, and earn fixed monthly stipends plus unlimited commission!
                  </p>
                  <Button variant="neon" className="rounded-full">
                    Apply Now
                  </Button>
                </div>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

    </div>
  );
}
