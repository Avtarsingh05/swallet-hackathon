'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Gamepad2, ShieldCheck, Lock, Mail } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const HERO_BG = PlaceHolderImages.find(p => p.id === 'login-hero')?.imageUrl || '';

export default function PrivacyPolicyPage() {
  const router = useRouter();
  const { user } = useUser();
  const homeHref = user ? '/dashboard' : '/welcome';
  const lastUpdated = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push(homeHref);
    }
  };

  return (
    <div className="relative min-h-svh w-full bg-[#050914] text-foreground overflow-x-clip selection:bg-primary/30 flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-[#0A1220]/90 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto flex h-14 items-center justify-between gap-3 px-4">
          <Button variant="outline" size="sm" onClick={handleBack} className="h-9 rounded-xl px-3">
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </Button>
          <Link href={homeHref} className="inline-flex items-center gap-2 shrink-0">
            <Gamepad2 className="h-5 w-5 text-primary" />
            <span className="font-headline text-base font-extrabold uppercase tracking-tight">
              Skill<span className="text-primary">Era</span>
            </span>
          </Link>
        </div>
      </header>

      {/* Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {HERO_BG && <Image src={HERO_BG} alt="" fill className="object-cover opacity-[0.06] grayscale" priority />}
        <div className="absolute inset-0 bg-gradient-to-b from-[#050914] via-transparent to-[#050914]" />
      </div>

      <div className="relative z-10 flex flex-col items-center max-w-4xl mx-auto px-4 py-10 sm:py-16 w-full">
        {/* Header Section */}
        <div className="text-center space-y-3 mb-8 sm:mb-10">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 border border-primary/25 flex items-center justify-center mb-2">
                <Lock className="h-7 w-7 text-primary" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-headline font-bold tracking-tight text-foreground">Privacy Policy</h1>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Data Security & Compliance</p>
            <div className="inline-block px-3 py-1 rounded-full bg-card border border-border text-xs font-medium text-muted-foreground">
                Last Updated: {lastUpdated}
            </div>
        </div>

        {/* Main Content Card */}
        <Card className="w-full border-border bg-card/90 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl">
            <CardHeader className="p-5 sm:p-8 pb-4 border-b border-border bg-[#0A1220]">
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" /> Security Agreement
                </CardTitle>
            </CardHeader>
            <CardContent className="p-5 sm:p-8 space-y-8">
                
                <section className="space-y-4">
                    <p className="text-sm text-muted-foreground leading-relaxed italic border-l-2 border-primary/20 pl-4 py-1">
                        Welcome to SkillEra, operated by IGLOO ENTERPRISES ("Company", "we", "our", or "us"). This Privacy Policy explains how we collect, use, disclose, and protect your personal information when you access or use our website (skillera.sbs) and mobile application ("Platform").
                    </p>
                    <p className="text-sm text-muted-foreground">
                        By using SkillEra, you acknowledge that you have read and understood this Privacy Policy.
                    </p>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">1. INFORMATION WE COLLECT</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-4">
                        <p>We may collect the following categories of information:</p>
                        
                        <div>
                            <strong className="text-white">Personal Information</strong>
                            <ul className="list-disc pl-5 space-y-1 mt-1">
                                <li>Full Name</li>
                                <li>Username</li>
                                <li>Email Address</li>
                                <li>Mobile Number</li>
                                <li>Date of Birth (if required)</li>
                                <li>Profile Photo (optional)</li>
                            </ul>
                        </div>

                        <div>
                            <strong className="text-white">Identity Verification Information</strong>
                            <p className="mt-1">Where applicable, we may collect information necessary for identity verification, such as government-issued identification or other verification documents, to comply with legal obligations or prevent fraud.</p>
                        </div>

                        <div>
                            <strong className="text-white">Payment Information</strong>
                            <p className="mt-1">Payments are processed through third-party payment providers such as Cashfree and Razorpay. We do not intentionally store complete debit card, credit card, or banking credentials on our servers.</p>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4 pt-2">
                            <div>
                                <strong className="text-white">Tournament Information</strong>
                                <ul className="list-disc pl-5 space-y-1 mt-1 text-xs">
                                    <li>Tournament registrations</li>
                                    <li>Match history & Scores</li>
                                    <li>Rankings</li>
                                    <li>Rewards & Participation records</li>
                                </ul>
                            </div>
                            <div>
                                <strong className="text-white">Device Information</strong>
                                <ul className="list-disc pl-5 space-y-1 mt-1 text-xs">
                                    <li>Device model & OS</li>
                                    <li>Browser type & App version</li>
                                    <li>IP address & Device identifiers</li>
                                    <li>Crash reports & Log data</li>
                                </ul>
                            </div>
                        </div>

                        <div>
                            <strong className="text-white">Usage Information</strong>
                            <ul className="list-disc pl-5 space-y-1 mt-1 text-xs">
                                <li>Login history</li>
                                <li>Pages visited</li>
                                <li>Features used</li>
                                <li>Session duration</li>
                                <li>Referral information & App interactions</li>
                            </ul>
                        </div>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">2. HOW WE USE YOUR INFORMATION</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>We use your information to:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Create and manage your account.</li>
                            <li>Verify your identity where required.</li>
                            <li>Conduct tournaments.</li>
                            <li>Process payments and withdrawals.</li>
                            <li>Provide customer support.</li>
                            <li>Improve our Platform.</li>
                            <li>Detect and prevent fraud, cheating, and abuse.</li>
                            <li>Maintain platform security.</li>
                            <li>Send important account, transaction, and service notifications.</li>
                            <li>Comply with applicable legal obligations.</li>
                        </ul>
                        <p className="pt-2 text-white/70">Where required by law, we will obtain your consent before sending promotional communications.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">3. COOKIES AND SIMILAR TECHNOLOGIES</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>Our website may use cookies and similar technologies to:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Keep you signed in.</li>
                            <li>Remember preferences.</li>
                            <li>Improve website performance.</li>
                            <li>Analyze traffic and usage.</li>
                            <li>Enhance user experience.</li>
                        </ul>
                        <p className="pt-2">You may be able to manage cookie preferences through your browser settings, although disabling certain cookies may affect Platform functionality.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">4. INFORMATION SHARING</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>We may share information with:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Payment service providers.</li>
                            <li>Identity verification providers.</li>
                            <li>Cloud hosting providers.</li>
                            <li>Analytics providers.</li>
                            <li>Customer support providers.</li>
                            <li>Law enforcement or regulatory authorities where required by applicable law.</li>
                        </ul>
                        <p className="pt-2 font-semibold text-primary">We do not sell your personal information to third parties.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">5. DATA SECURITY</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>We implement reasonable administrative, technical, and organizational measures designed to protect your personal information against unauthorized access, disclosure, alteration, or destruction.</p>
                        <p>However, no method of electronic storage or internet transmission is completely secure, and we cannot guarantee absolute security.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">6. DATA RETENTION</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>We retain personal information only for as long as reasonably necessary to:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Provide our services.</li>
                            <li>Maintain business records.</li>
                            <li>Resolve disputes.</li>
                            <li>Detect fraud.</li>
                            <li>Meet legal, regulatory, accounting, or tax obligations.</li>
                        </ul>
                        <p className="pt-2">When information is no longer required, we will delete or anonymize it where appropriate.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">7. USER RIGHTS</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>Subject to applicable law, you may have rights to:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Access your personal information.</li>
                            <li>Correct inaccurate information.</li>
                            <li>Request deletion of your personal information.</li>
                            <li>Request restrictions on certain processing.</li>
                            <li>Withdraw consent where processing is based on consent.</li>
                            <li>Request a copy of certain personal information in a portable format.</li>
                        </ul>
                        <p className="pt-2">We may need to verify your identity before fulfilling certain requests.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">8. ACCOUNT DELETION</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>You may request deletion of your SkillEra account by contacting us at:</p>
                        <p className="font-mono font-bold text-white bg-black/40 px-3 py-1.5 rounded-lg inline-block my-2">forskillerahelp@gmail.com</p>
                        <p>We may retain certain information where necessary to:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Comply with legal obligations.</li>
                            <li>Resolve disputes.</li>
                            <li>Prevent fraud.</li>
                            <li>Enforce our Terms & Conditions.</li>
                        </ul>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">9. CHILDREN'S PRIVACY</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed">
                        <p>SkillEra is not intended for individuals who are below the minimum age permitted under applicable law to use our services. If we become aware that we have collected personal information in violation of applicable age requirements, we will take reasonable steps to delete it.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">10. THIRD-PARTY SERVICES</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>The Platform may integrate with third-party services, including:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Firebase & Google Authentication</li>
                            <li>Cashfree & Razorpay</li>
                            <li>Cloudinary</li>
                            <li>Analytics providers & Push notification services</li>
                        </ul>
                        <p className="pt-2">Your use of those services may also be governed by their own privacy policies.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">11. INTERNATIONAL DATA TRANSFERS</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed">
                        <p>Your information may be processed or stored in locations outside your state or country where our service providers operate. Where required, we take reasonable steps to protect your information in accordance with applicable laws.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">12. LEGAL DISCLOSURES</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>We may disclose your information where reasonably necessary to:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Comply with applicable laws.</li>
                            <li>Respond to lawful requests from authorities.</li>
                            <li>Protect our legal rights.</li>
                            <li>Investigate fraud or security incidents.</li>
                            <li>Protect the safety of users or the public.</li>
                        </ul>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">13. CHANGES TO THIS PRIVACY POLICY</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed">
                        <p>We may update this Privacy Policy from time to time. Any changes will be posted on skillera.sbs with an updated "Last Updated" date. Your continued use of the Platform after changes become effective constitutes acceptance of the updated Privacy Policy.</p>
                    </div>
                </section>

                {/* Footer Section */}
                <section className="space-y-4 border-t border-white/5 pt-8">
                    <div className="flex items-center gap-3">
                        <Mail className="h-5 w-5 text-primary" />
                        <h3 className="font-headline font-black uppercase italic tracking-tight text-lg">14. CONTACT US</h3>
                    </div>
                    <p className="text-sm text-muted-foreground px-1">If you have any questions, concerns, or requests regarding this Privacy Policy, please contact:</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="flex flex-col gap-1 p-4 rounded-xl bg-white/5 border border-white/10">
                            <span className="text-[10px] font-black uppercase text-primary tracking-widest">Operator</span>
                            <span className="text-sm font-bold text-white">IGLOO ENTERPRISES</span>
                        </div>
                        <div className="flex flex-col gap-1 p-4 rounded-xl bg-white/5 border border-white/10">
                            <span className="text-[10px] font-black uppercase text-primary tracking-widest">Website</span>
                            <span className="text-sm font-mono font-bold text-white">skillera.sbs</span>
                        </div>
                        <div className="flex flex-col gap-1 p-4 rounded-xl bg-white/5 border border-white/10 sm:col-span-2">
                            <span className="text-[10px] font-black uppercase text-primary tracking-widest">Support Email</span>
                            <span className="text-sm font-mono font-bold text-white">forskillerahelp@gmail.com</span>
                        </div>
                    </div>
                </section>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
