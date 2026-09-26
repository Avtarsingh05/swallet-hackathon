import { AnimatedSection } from "@/components/ui/animated-section";
import { Button } from "@/components/ui/button";
import { Trophy, Swords, Crown, Calendar, ChevronDown, Flame } from "lucide-react";
import Link from "next/link";

const TOURNAMENT_TIERS = [
  {
    name: "Basic Tournaments",
    icon: <Swords className="h-8 w-8 text-blue-400" />,
    description: "Perfect for beginners. Free entry with small prize pools.",
    entryFee: "Free",
    prizePool: "₹500 - ₹2,000",
    color: "from-blue-500/20 to-blue-900/20",
    border: "border-blue-500/30",
  },
  {
    name: "Pro Tournaments",
    icon: <Trophy className="h-8 w-8 text-primary" />,
    description: "For experienced players. High stakes and big rewards.",
    entryFee: "₹50 - ₹200",
    prizePool: "₹5,000 - ₹20,000",
    color: "from-primary/20 to-green-900/20",
    border: "border-primary/50",
    popular: true,
  },
  {
    name: "Premium Tournaments",
    icon: <Crown className="h-8 w-8 text-secondary" />,
    description: "Elite competition. Massive prize pools and leaderboards.",
    entryFee: "₹500+",
    prizePool: "₹50,000+",
    color: "from-secondary/20 to-yellow-900/20",
    border: "border-secondary/50",
  },
];

const SCHEDULE = [
  { time: "10:00 AM", game: "BGMI", type: "Basic", slots: "95/100" },
  { time: "02:00 PM", game: "Free Fire Max", type: "Pro", slots: "42/50" },
  { time: "06:00 PM", game: "Call of Duty Mobile", type: "Basic", slots: "80/100" },
  { time: "09:00 PM", game: "BGMI", type: "Premium", slots: "15/20" },
];

const FAQS = [
  {
    q: "How do I join a tournament?",
    a: "Simply download the SkillEra app, create an account, navigate to the tournaments tab, select a tournament, and click 'Join'."
  },
  {
    q: "When do I get my prize money?",
    a: "Prize money is credited to your SkillEra wallet instantly after the tournament results are verified. You can withdraw to your bank account immediately."
  },
  {
    q: "Is team matching available?",
    a: "Yes, you can either join with your pre-made squad or use our auto-matching feature to find teammates."
  }
];

export default function TournamentsPage() {
  return (
    <div className="flex flex-col items-center pb-24">
      {/* Header */}
      <section className="w-full pt-32 pb-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] -z-10" />
        <div className="container px-4 text-center">
          <AnimatedSection>
            <h1 className="font-headline text-5xl md:text-6xl font-bold mb-6 text-white">
              Tournaments
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Compete against the best. Choose your tier, show your skills, and take home the prize.
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* Tiers Section */}
      <section className="w-full py-16">
        <div className="container px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TOURNAMENT_TIERS.map((tier, idx) => (
              <AnimatedSection key={tier.name} delay={idx * 0.1}>
                <div className={`p-8 rounded-3xl glass-panel bg-gradient-to-b ${tier.color} border ${tier.border} relative h-full flex flex-col`}>
                  {tier.popular && (
                    <div className="absolute top-0 right-0 bg-primary text-black font-bold text-xs px-3 py-1 rounded-bl-xl rounded-tr-3xl flex items-center gap-1">
                      <Flame className="h-3 w-3" /> MOST POPULAR
                    </div>
                  )}
                  <div className="mb-6">{tier.icon}</div>
                  <h3 className="font-headline text-2xl font-bold text-white mb-2">{tier.name}</h3>
                  <p className="text-muted-foreground mb-6 flex-grow">{tier.description}</p>
                  
                  <div className="space-y-3 mb-8">
                    <div className="flex justify-between items-center border-b border-white/10 pb-2">
                      <span className="text-muted-foreground">Entry Fee</span>
                      <span className="font-bold text-white">{tier.entryFee}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-white/10 pb-2">
                      <span className="text-muted-foreground">Prize Pool</span>
                      <span className="font-bold text-primary">{tier.prizePool}</span>
                    </div>
                  </div>
                  
                  <Link href="/download" className="w-full mt-auto">
                    <Button variant={tier.popular ? "neon" : "outline"} className="w-full h-12">
                      Play Now
                    </Button>
                  </Link>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Schedule Section */}
      <section className="w-full py-16 bg-card/30">
        <div className="container px-4 max-w-4xl mx-auto">
          <AnimatedSection>
            <div className="flex items-center gap-3 mb-8">
              <Calendar className="h-8 w-8 text-secondary" />
              <h2 className="font-headline text-3xl font-bold text-white">Today's Schedule</h2>
            </div>
            
            <div className="space-y-4">
              {SCHEDULE.map((item, idx) => (
                <div key={idx} className="glass-panel rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 hover:border-primary/30 transition-colors">
                  <div className="flex items-center gap-6 w-full sm:w-auto">
                    <div className="text-xl font-bold text-primary whitespace-nowrap">{item.time}</div>
                    <div>
                      <h4 className="font-bold text-white text-lg">{item.game}</h4>
                      <span className="text-sm text-muted-foreground">{item.type} Tournament</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">Slots Filled</div>
                      <div className="font-bold text-white">{item.slots}</div>
                    </div>
                    <Link href="/download">
                      <Button variant="neon" size="sm">Join</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* FAQs */}
      <section className="w-full py-16">
        <div className="container px-4 max-w-3xl mx-auto">
          <AnimatedSection>
            <h2 className="font-headline text-3xl font-bold text-white mb-8 text-center">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {FAQS.map((faq, idx) => (
                <div key={idx} className="glass-panel rounded-2xl p-6">
                  <h4 className="font-bold text-white text-lg mb-2 flex justify-between items-center">
                    {faq.q}
                  </h4>
                  <p className="text-muted-foreground">{faq.a}</p>
                </div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

    </div>
  );
}
