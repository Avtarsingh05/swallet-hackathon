'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck, Gamepad2, Swords, Skull, Shield, Code, Info, AlertTriangle, CheckCircle2, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const rules = [
    {
        category: 'BGMI PROTOCOL',
        icon: Gamepad2,
        color: 'text-primary',
        bg: 'bg-primary/5',
        rules: [
            {
                title: 'BATTLE PROTOCOL',
                points: [
                    'Join using Room ID & Password shared 15 mins before match.',
                    'Zero Tolerance: hacks, mods, or VPN = Permanent Ban.',
                    'Teaming: Forbidden in solo matches. Disqualification apply.',
                ],
            },
            {
                title: 'PRIZE ALLOCATION',
                points: [
                    'Ranking: Primary basis is Total Kill Count.',
                    'Verification: Final standing subject to log review.',
                ],
            },
        ],
    },
    {
        category: 'FREE FIRE ALPHA',
        icon: Swords,
        color: 'text-orange-500',
        bg: 'bg-orange-500/5',
        rules: [
            {
                title: 'MATCH INTEGRITY',
                points: [
                    'Use only your registered Free Fire UID.',
                    'Scripts: Illegal tool usage leads to instant ban.',
                    'Hardware: Users responsible for connection stability.',
                ],
            },
        ],
    },
    {
        category: 'COD OPERATIONAL',
        icon: Skull,
        color: 'text-slate-400',
        bg: 'bg-slate-400/5',
        rules: [
            {
                title: 'OPERATOR GUIDELINES',
                points: [
                    'Mobile Only: Emulators are strictly blocked.',
                    'Exploits: Glitch abuse leads to bounty forfeiture.',
                ],
            },
        ],
    },
    {
        category: 'TECH HACKATHON',
        icon: Code,
        color: 'text-blue-500',
        bg: 'bg-blue-500/5',
        rules: [
            {
                title: 'TECHNICAL INTEGRITY',
                points: [
                    'Nature: Purely skill-based technical task.',
                    'Originality: Plagiarism = Immediate Account Ban.',
                ],
            },
        ],
    },
];

const generalRules = {
    title: 'GLOBAL PLATFORM PROTOCOLS',
    points: [
        'Participation: Entry fee is for competition entry, not betting.',
        'Fluctuation: Prize pools are indicative and may be adjusted.',
        'Authority: All admin decisions regarding winners are FINAL.',
        'Conduct: Toxic behavior leads to immediate exclusion.',
    ],
};


export default function RulesPage() {
  return (
    <div className="space-y-8 max-w-4xl md:max-w-full mx-auto pb-10 px-1">
      <div className="space-y-1 px-1">
        <div className="flex items-center gap-2 text-primary mb-1">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-[9px] font-black uppercase tracking-[0.3em]">Operational Guidelines</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-headline font-black uppercase italic tracking-tight text-white">Arena Protocols</h1>
        <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest opacity-60">Engagement Rules & Conduct</p>
      </div>

      <div className="grid gap-6 px-1">
        {rules.map((section) => (
            <Card key={section.category} className="border-white/5 bg-card/40 backdrop-blur-xl rounded-[2rem] overflow-hidden shadow-xl">
            <CardHeader className={cn("p-6 pb-2 border-b border-white/5", section.bg)}>
                <CardTitle className="flex items-center gap-3 text-sm font-black uppercase tracking-widest">
                <section.icon className={cn("h-5 w-5", section.color)} />
                <span>{section.category}</span>
                </CardTitle>
            </CardHeader>
            <CardContent className="p-6 grid sm:grid-cols-2 gap-8">
                {section.rules.map((rule) => (
                <div key={rule.title} className="space-y-4">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-primary/80 flex items-center gap-2">
                        <Info className="h-3.5 w-3.5" /> {rule.title}
                    </h3>
                    <ul className="space-y-3">
                        {rule.points.map((point, index) => (
                            <li key={index} className="text-xs text-muted-foreground flex gap-3 leading-relaxed italic">
                                <ChevronRight className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                ))}
            </CardContent>
            </Card>
        ))}
      </div>

      <Card className="mx-1 border-accent/30 bg-accent/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
          <CardHeader className="p-6 border-b border-accent/10 bg-accent/10">
              <CardTitle className="text-accent flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em]">
                  <AlertTriangle className="h-5 w-5 animate-pulse" />
                  {generalRules.title}
              </CardTitle>
          </CardHeader>
          <CardContent className="p-6 sm:p-8">
              <ul className="grid sm:grid-cols-2 gap-4">
                  {generalRules.points.map((point, index) => (
                       <li key={index} className="text-xs text-muted-foreground flex gap-4 p-4 rounded-2xl bg-black/40 border border-white/5 italic group hover:border-accent/30 transition-all">
                            <span className="font-black text-accent text-[10px]">#0{index + 1}</span>
                            <span>{point}</span>
                       </li>
                  ))}
              </ul>
          </CardContent>
      </Card>

      <footer className="text-center px-4 py-6">
          <p className="text-[8px] text-muted-foreground/30 font-black uppercase tracking-[0.5em] italic">
              By deploying to any arena, you agree to these binding protocols.
          </p>
      </footer>
    </div>
  );
}

