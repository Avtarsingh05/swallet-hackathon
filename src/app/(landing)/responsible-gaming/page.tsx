import { AnimatedSection } from "@/components/ui/animated-section";
import { ShieldAlert } from "lucide-react";

export default function ResponsibleGamingPage() {
  return (
    <div className="container px-4 py-32 max-w-4xl mx-auto">
      <AnimatedSection>
        <div className="flex items-center gap-4 mb-8">
          <ShieldAlert className="h-12 w-12 text-primary" />
          <h1 className="font-headline text-4xl md:text-5xl font-bold text-white">Responsible Gaming</h1>
        </div>
        
        <div className="prose prose-invert prose-lg max-w-none text-muted-foreground">
          <p className="text-xl text-white mb-8">
            At SkillEra, we are committed to ensuring that our users have a safe, fun, and responsible gaming experience. We believe that competitive gaming should be entertaining, not detrimental.
          </p>

          <h2 className="text-white mt-8 mb-4 text-2xl font-bold">Age Restrictions</h2>
          <p>
            You must be 18 years of age or older to participate in cash tournaments on SkillEra. We actively verify player ages and will terminate accounts belonging to minors.
          </p>

          <h2 className="text-white mt-8 mb-4 text-2xl font-bold">Financial Limits</h2>
          <p>
            To prevent excessive spending, we have implemented daily and monthly deposit limits. If you feel you are spending too much, you can contact our support team to lower your limits or set up a self-exclusion period.
          </p>

          <h2 className="text-white mt-8 mb-4 text-2xl font-bold">Taking a Break</h2>
          <p>
            If gaming is affecting your personal life, work, or finances, we strongly encourage taking a break. You can request a temporary account suspension for 24 hours, 7 days, or up to 6 months.
          </p>

          <div className="mt-12 p-6 rounded-2xl bg-destructive/10 border border-destructive/20 text-white">
            <h3 className="text-xl font-bold text-destructive mb-2">Need Help?</h3>
            <p>If you or someone you know is struggling with gaming addiction, please seek professional help. There are many organizations dedicated to assisting individuals with gaming disorders.</p>
          </div>
        </div>
      </AnimatedSection>
    </div>
  );
}
