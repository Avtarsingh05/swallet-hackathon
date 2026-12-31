'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ShieldCheck,
  Gamepad2,
  Swords,
  Skull,
  Code,
  Info,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';

const rules = [
  {
    category: 'BGMI Protocol',
    icon: Gamepad2,
    rules: [
      {
        title: 'Battle Protocol',
        points: [
          'Join using Room ID & Password shared 15 mins before match.',
          'Zero Tolerance: hacks, mods, or VPN result in a permanent ban.',
          'Teaming is forbidden in solo matches and leads to disqualification.',
        ],
      },
      {
        title: 'Prize Allocation',
        points: [
          'Primary ranking basis is total kill count and match placement.',
          'Final standings are subject to verification and log review.',
        ],
      },
    ],
  },
  {
    category: 'Free Fire Rules',
    icon: Swords,
    rules: [
      {
        title: 'Match Integrity',
        points: [
          'Use only your registered Free Fire UID.',
          'Scripts or unauthorized tools lead to an instant ban.',
          'Players are responsible for device and connection stability.',
        ],
      },
    ],
  },
  {
    category: 'COD Mobile Rules',
    icon: Skull,
    rules: [
      {
        title: 'Operator Guidelines',
        points: [
          'Mobile only — emulators are strictly prohibited.',
          'Glitch or exploit abuse leads to reward forfeiture.',
        ],
      },
    ],
  },
  {
    category: 'Tech Hackathon',
    icon: Code,
    rules: [
      {
        title: 'Technical Integrity',
        points: [
          'Purely skill-based technical competition.',
          'Plagiarism results in immediate disqualification.',
        ],
      },
    ],
  },
];

const generalRules = {
  title: 'Global Platform Rules',
  points: [
    'Entry fees are for skill-based competition entry, not betting.',
    'Prize pools are indicative and may be adjusted if lobby slots are unfilled.',
    'All admin decisions regarding match verification and winners are final.',
    'Abusive or toxic behavior leads to immediate exclusion from the platform.',
  ],
};

export default function RulesPage() {
  return (
    <div className="space-y-6 w-full max-w-4xl mx-auto animate-in fade-in duration-500">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-primary text-xs font-semibold uppercase tracking-wider mb-1">
          <ShieldCheck className="h-4 w-4" /> Fair Play Guidelines
        </div>
        <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Arena Rules
        </h1>
        <p className="text-sm text-muted-foreground">Competition protocols and player conduct</p>
      </div>

      <div className="grid gap-4">
        {rules.map((section) => (
          <Card key={section.category} className="border-border bg-card rounded-2xl overflow-hidden">
            <CardHeader className="py-4 px-5 border-b border-border bg-[#0A1220]">
              <CardTitle className="flex items-center gap-2.5 text-base font-bold text-foreground">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <section.icon className="h-4 w-4" />
                </span>
                <span>{section.category}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 grid sm:grid-cols-2 gap-6">
              {section.rules.map((rule) => (
                <div key={rule.title} className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5" /> {rule.title}
                  </h3>
                  <ul className="space-y-2.5">
                    {rule.points.map((point, index) => (
                      <li key={index} className="text-sm text-muted-foreground flex gap-2 leading-relaxed">
                        <ChevronRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />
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

      <Card className="border-warning/30 bg-card rounded-2xl overflow-hidden">
        <CardHeader className="py-4 px-5 border-b border-warning/20 bg-warning/10">
          <CardTitle className="text-[#FCD34D] flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
            <AlertTriangle className="h-4 w-4" />
            {generalRules.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          <ul className="grid sm:grid-cols-2 gap-3">
            {generalRules.points.map((point, index) => (
              <li
                key={index}
                className="text-sm text-muted-foreground flex gap-3 p-3.5 rounded-xl bg-[#0A1220] border border-border"
              >
                <span className="font-bold text-warning tabular-nums shrink-0">0{index + 1}</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <p className="text-center text-xs text-[#718096] py-2">
        By joining any tournament on SkillEra, you agree to follow these rules.
      </p>
    </div>
  );
}
