'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Gamepad2, Scale, ScrollText, Mail } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const HERO_BG = PlaceHolderImages.find(p => p.id === 'login-hero')?.imageUrl || '';

export default function TermsAndConditionsPage() {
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
                <Scale className="h-7 w-7 text-primary" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-headline font-bold tracking-tight text-foreground">Terms and Conditions</h1>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Platform Engagement Protocols</p>
            <div className="inline-block px-3 py-1 rounded-full bg-card border border-border text-xs font-medium text-muted-foreground">
                Last Updated: {lastUpdated}
            </div>
        </div>

        {/* Main Content Card */}
        <Card className="w-full border-border bg-card/90 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl">
            <CardHeader className="p-5 sm:p-8 pb-4 border-b border-border bg-[#0A1220]">
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-2">
                    <ScrollText className="h-4 w-4" /> Operational Agreement
                </CardTitle>
            </CardHeader>
            <CardContent className="p-5 sm:p-8 space-y-8">
                
                <section className="space-y-4">
                    <p className="text-sm text-muted-foreground leading-relaxed italic border-l-2 border-primary/20 pl-4 py-1">
                        Welcome to SkillEra ("Platform"), operated by IGLOO ENTERPRISES ("Company", "we", "our", or "us"). By accessing or using our website (skillera.sbs) or mobile application ("SkillEra"), you agree to be bound by these Terms and Conditions ("Terms"). If you do not agree to these Terms, you must not use the Platform.
                    </p>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">1. DEFINITIONS</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>For the purposes of these Terms:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li><strong>Platform</strong> means the SkillEra website, mobile application, and related services.</li>
                            <li><strong>User</strong> means any individual who accesses or uses the Platform.</li>
                            <li><strong>Tournament</strong> means any gaming competition hosted through the Platform.</li>
                            <li><strong>Wallet</strong> means the in-app balance maintained for participation fees, rewards, or withdrawals, if available.</li>
                            <li><strong>Entry Fee</strong> means the amount payable by a user to participate in a paid tournament.</li>
                            <li><strong>Reward</strong> means any prize, cash reward, or promotional benefit offered for eligible tournaments.</li>
                        </ul>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">2. ELIGIBILITY</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>To use SkillEra, you represent and warrant that:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>You are legally capable of entering into a binding agreement.</li>
                            <li>You meet the minimum age required under applicable law.</li>
                            <li>You provide accurate and complete registration information.</li>
                            <li>You are not prohibited by law from using the Platform.</li>
                            <li>You comply with all applicable local, state, and national laws.</li>
                        </ul>
                        <p className="pt-2 text-white/70">We reserve the right to request age or identity verification at any time.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">3. ACCOUNT REGISTRATION</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>Users must create an account using approved authentication methods. You agree to:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Keep your login credentials confidential.</li>
                            <li>Maintain accurate account information.</li>
                            <li>Notify us immediately of unauthorized account access.</li>
                            <li>Accept responsibility for all activities conducted through your account.</li>
                        </ul>
                        <p className="pt-2">Only one account per individual is permitted unless expressly authorized by the Company.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">4. USER RESPONSIBILITIES</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>By using SkillEra, you agree that you will not:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Cheat or exploit bugs.</li>
                            <li>Use hacks, scripts, bots, macros, or automation.</li>
                            <li>Share or sell accounts.</li>
                            <li>Use offensive usernames or profile content.</li>
                            <li>Harass or threaten other users.</li>
                            <li>Manipulate tournament outcomes.</li>
                            <li>Engage in fraudulent payment activities.</li>
                            <li>Attempt unauthorized access to Platform systems.</li>
                            <li>Interfere with the Platform's normal operation.</li>
                            <li>Upload malicious software.</li>
                        </ul>
                        <p className="pt-2 text-destructive font-semibold">Violation of these rules may result in suspension or permanent termination of your account.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">5. TOURNAMENTS</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>SkillEra offers free and paid tournaments. Each tournament may include:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Entry requirements</li>
                            <li>Entry fees</li>
                            <li>Reward structure</li>
                            <li>Match rules</li>
                            <li>Time schedule</li>
                            <li>Eligibility criteria</li>
                        </ul>
                        <p className="pt-2">Participation in tournaments constitutes acceptance of the applicable tournament rules. SkillEra reserves the right to modify or cancel tournaments due to technical issues, security concerns, insufficient participation, suspected fraud, or other operational reasons.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">6. FAIR PLAY POLICY</h3>
                    <div className="p-5 rounded-2xl bg-black/40 border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>SkillEra promotes fair competition. The following are strictly prohibited:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Cheating</li>
                            <li>Emulator abuse (where prohibited)</li>
                            <li>Teaming in solo matches (where prohibited)</li>
                            <li>Use of unauthorized software</li>
                            <li>Match fixing</li>
                            <li>Account sharing</li>
                            <li>Smurfing where prohibited by tournament rules</li>
                            <li>Exploiting game bugs</li>
                        </ul>
                        <p className="pt-2">SkillEra may investigate suspected violations using gameplay review, reports, logs, or other available information. Accounts found violating fair play requirements may be disqualified, suspended, or permanently banned.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">7. ENTRY FEES</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>Certain tournaments require payment of an entry fee. By paying an entry fee, you acknowledge that:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Fees are charged for tournament participation.</li>
                            <li>Entry fees may not be refundable except where required by law or our published refund policy.</li>
                            <li>Applicable taxes or charges may apply.</li>
                        </ul>
                        <p className="pt-2">Payment processing may be handled by third-party payment providers.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">8. CASH REWARDS</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>Eligible users may receive cash rewards based on tournament performance, subject to applicable rules. Reward eligibility may require:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Compliance with tournament rules.</li>
                            <li>Identity verification, where applicable.</li>
                            <li>Fraud and security review.</li>
                            <li>Compliance with applicable laws and payment provider requirements.</li>
                        </ul>
                        <p className="pt-2 text-white/70">SkillEra reserves the right to withhold, delay, adjust, or cancel rewards where there is reasonable evidence of cheating, fraud, duplicate accounts, payment disputes, or violations of these Terms.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">9. WALLET</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>The Platform may provide a wallet feature for eligible users. Wallet balances may include:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Deposits</li>
                            <li>Promotional credits</li>
                            <li>Tournament rewards</li>
                            <li>Referral rewards (if applicable)</li>
                        </ul>
                        <p className="pt-2">Wallet balances may not earn interest. Promotional balances may be subject to separate conditions and may not be withdrawable.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">10. WITHDRAWALS</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>Users requesting withdrawals may be required to:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Complete identity verification where applicable.</li>
                            <li>Provide accurate payment information.</li>
                            <li>Comply with anti-fraud checks.</li>
                            <li>Meet minimum withdrawal requirements published by SkillEra.</li>
                        </ul>
                        <p className="pt-2">Processing times may vary depending on payment providers, verification, security reviews, banking systems, or applicable legal requirements.</p>
                        <p>SkillEra may reject withdrawal requests where there is reasonable evidence of fraud, payment abuse, unauthorized activity, or violations of these Terms.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">11. REFUND POLICY</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>Entry fees paid for tournaments are generally non-refundable once a tournament has started, except where required by applicable law or expressly stated by SkillEra.</p>
                        <p>Refunds may be considered in limited circumstances, including but not limited to:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Tournament cancellation by SkillEra before commencement.</li>
                            <li>Duplicate payments resulting from a verified technical error.</li>
                            <li>Payment processing errors confirmed by the payment provider.</li>
                            <li>Other circumstances determined by SkillEra in its sole discretion.</li>
                        </ul>
                        <p className="pt-2 text-white/70">Refunds will not be provided for:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>User absence from a scheduled tournament.</li>
                            <li>Poor internet connectivity.</li>
                            <li>Device performance issues.</li>
                            <li>Accidental registrations.</li>
                            <li>Disqualification due to rule violations.</li>
                            <li>Dissatisfaction with tournament results.</li>
                        </ul>
                        <p className="pt-2">Approved refunds will be processed using the original payment method where reasonably possible.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">12. PAYMENTS</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>SkillEra may accept payments through authorized payment gateways including, but not limited to:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Cashfree, Razorpay, UPI, Debit Cards, Credit Cards, Net Banking, and other supported payment methods.</li>
                        </ul>
                        <p className="pt-2">All payment transactions are processed by independent third-party payment providers. SkillEra does not store complete card or banking credentials. Users are responsible for ensuring sufficient funds and accurate payment information. SkillEra reserves the right to suspend participation if payments are declined, disputed, reversed, or identified as potentially fraudulent.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">13. TAXES</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed">
                        <p>Users are solely responsible for complying with applicable tax laws relating to tournament winnings, withdrawals, or other amounts received through the Platform. Where required by applicable law, SkillEra may deduct taxes or request additional information before processing rewards or withdrawals.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">14. IDENTITY VERIFICATION</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>To protect users and maintain platform integrity, SkillEra may request identity verification before allowing certain activities, including but not limited to:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Withdrawals</li>
                            <li>High-value tournaments</li>
                            <li>Suspicious account activity</li>
                            <li>Fraud prevention reviews</li>
                        </ul>
                        <p className="pt-2">Requested information may include: Government-issued identification, Selfie verification, Date of birth, Address verification, and Payment verification. Failure to complete verification may result in delayed or denied access to certain Platform features.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white text-destructive">15. ACCOUNT SUSPENSION OR TERMINATION</h3>
                    <div className="p-5 rounded-2xl bg-destructive/10 border border-destructive/20 text-sm text-destructive/90 leading-relaxed space-y-2">
                        <p>SkillEra reserves the right to suspend, restrict, or permanently terminate any account that:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Violates these Terms.</li>
                            <li>Uses cheats, hacks, or automation.</li>
                            <li>Manipulates tournament results.</li>
                            <li>Uses multiple accounts to gain unfair advantages.</li>
                            <li>Engages in fraudulent payment activity.</li>
                            <li>Abuses promotional offers.</li>
                            <li>Harasses other users.</li>
                            <li>Violates applicable laws.</li>
                        </ul>
                        <p className="pt-2">Termination may result in the forfeiture of access to the Platform and, where permitted by law and consistent with these Terms, certain platform benefits associated with rule violations.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">16. INTELLECTUAL PROPERTY</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed">
                        <p>All Platform content including, but not limited to: Logos, Graphics, Source code, Design, Software, Databases, User Interface, Text, Images, Videos, and Trademarks are owned by or licensed to IGLOO ENTERPRISES and are protected by applicable intellectual property laws.</p>
                        <p className="mt-2">Users may not reproduce, copy, modify, distribute, reverse engineer, or commercially exploit any part of the Platform without prior written permission.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">17. THIRD-PARTY SERVICES</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed">
                        <p>SkillEra may integrate with third-party services including Payment gateways, Authentication providers, Cloud hosting providers, Analytics services, and Push notification services.</p>
                        <p className="mt-2">SkillEra is not responsible for the availability, content, security, or policies of third-party services. Users should review the applicable terms and privacy policies of those providers.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">18. DISCLAIMER OF WARRANTIES</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>The Platform is provided on an "AS IS" and "AS AVAILABLE" basis.</p>
                        <p>To the maximum extent permitted by applicable law, SkillEra does not guarantee: Uninterrupted availability, Error-free operation, Continuous access, Compatibility with every device, or That every tournament will proceed as scheduled.</p>
                        <p>Technical interruptions, maintenance, internet failures, and other circumstances beyond our reasonable control may affect the Platform.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">19. LIMITATION OF LIABILITY</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed">
                        <p>To the maximum extent permitted by applicable law, IGLOO ENTERPRISES and its owners, employees, partners, affiliates, and service providers shall not be liable for indirect, incidental, special, consequential, or punitive damages arising from use of the Platform.</p>
                        <p className="mt-2">Nothing in these Terms limits liability where such limitation is prohibited by applicable law.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">20. USER INDEMNITY</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed space-y-2">
                        <p>You agree to indemnify and hold harmless IGLOO ENTERPRISES from claims, losses, liabilities, damages, costs, and reasonable expenses arising from:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Your breach of these Terms.</li>
                            <li>Your misuse of the Platform.</li>
                            <li>Your violation of applicable law.</li>
                            <li>Your infringement of another person's rights.</li>
                        </ul>
                        <p className="pt-2">This obligation applies only to the extent permitted by applicable law.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">21. MODIFICATIONS TO THE PLATFORM</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed">
                        <p>SkillEra reserves the right to modify, suspend, discontinue, or improve any feature, service, tournament, or functionality at any time without prior notice where reasonably necessary for operational, security, or legal reasons.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">22. CHANGES TO THESE TERMS</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed">
                        <p>We may update these Terms from time to time. Updated versions will be published on skillera.sbs with a revised "Last Updated" date. Continued use of the Platform after updated Terms become effective constitutes acceptance of those changes.</p>
                    </div>
                </section>

                <section className="space-y-3">
                    <h3 className="font-headline font-bold text-lg text-white">23. GOVERNING LAW</h3>
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-sm text-muted-foreground leading-relaxed">
                        <p>These Terms shall be governed by and interpreted in accordance with the laws applicable in India, without prejudice to any mandatory legal protections available to users under applicable law.</p>
                        <p className="mt-2">Any disputes shall be handled in accordance with applicable law and the dispute resolution provisions set out in these Terms.</p>
                    </div>
                </section>

                {/* Footer Section */}
                <section className="space-y-4 border-t border-white/5 pt-8">
                    <div className="flex items-center gap-3">
                        <Mail className="h-5 w-5 text-primary" />
                        <h3 className="font-headline font-black uppercase italic tracking-tight text-lg">24. CONTACT US</h3>
                    </div>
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
