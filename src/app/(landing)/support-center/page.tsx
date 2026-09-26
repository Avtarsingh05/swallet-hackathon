import { AnimatedSection } from "@/components/ui/animated-section";
import { Button } from "@/components/ui/button";
import { Headset, FileQuestion, MessageCircle } from "lucide-react";
import Link from "next/link";

export default function SupportPage() {
  return (
    <div className="container px-4 py-32 max-w-5xl mx-auto">
      <AnimatedSection>
        <div className="text-center mb-16">
          <h1 className="font-headline text-4xl md:text-6xl font-bold mb-6 text-white">Support Center</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            How can we help you today?
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="glass-panel p-8 rounded-3xl text-center hover:border-primary/50 transition-colors">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
              <FileQuestion className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Knowledge Base</h3>
            <p className="text-muted-foreground mb-6">Browse our detailed guides and FAQs to find quick answers.</p>
            <Button variant="outline" className="w-full">View FAQs</Button>
          </div>
          
          <div className="glass-panel p-8 rounded-3xl text-center hover:border-secondary/50 transition-colors">
            <div className="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center mx-auto mb-6">
              <Headset className="h-8 w-8 text-secondary" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Live Chat</h3>
            <p className="text-muted-foreground mb-6">Chat with our support agents in real-time within the app.</p>
            <Link href="/download">
              <Button variant="neon" className="w-full">Open App</Button>
            </Link>
          </div>
          
          <div className="glass-panel p-8 rounded-3xl text-center hover:border-primary/50 transition-colors">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
              <MessageCircle className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Email Support</h3>
            <p className="text-muted-foreground mb-6">Send us an email and we'll get back to you within 24 hours.</p>
            <Link href="/contact">
              <Button variant="outline" className="w-full">Contact Us</Button>
            </Link>
          </div>
        </div>

        <div className="glass-panel p-8 md:p-12 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px]" />
          <h2 className="text-2xl font-bold text-white mb-6 relative z-10">Popular Topics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
            {['How to add money to wallet?', 'When will my withdrawal process?', 'How to claim referral bonus?', 'My room password is not working', 'How to change game ID?', 'Account banned, what to do?'].map((topic, idx) => (
              <div key={idx} className="bg-background/50 p-4 rounded-xl border border-white/5 hover:border-primary/30 cursor-pointer transition-colors text-white">
                {topic}
              </div>
            ))}
          </div>
        </div>
      </AnimatedSection>
    </div>
  );
}
