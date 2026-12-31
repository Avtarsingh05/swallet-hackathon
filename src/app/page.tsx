'use client';

import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, updateProfile } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { doc, setDoc } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Loader2, Mail, Lock, Eye, EyeOff, MailCheck, MapPin, ShieldAlert, User as UserIcon, Swords, Trophy, Zap, Shield } from 'lucide-react';
import { AppShellSkeleton } from '@/components/layout/loading-skeletons';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import type { BrandingSettings } from '@/lib/types';

const DEFAULT_AVATAR = PlaceHolderImages.find(p => p.id === 'default-avatar')?.imageUrl || '';
const APP_LOGO_DEFAULT = PlaceHolderImages.find(p => p.id === 'app-logo')?.imageUrl || '';

function generateDisplayId() {
  return `SK-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
}

// ─── Input style (16px prevents iOS/Android auto-zoom) ───────────────────────
const inputStyle: React.CSSProperties = {
  width: '100%',
  height: '48px',
  paddingLeft: '44px',
  paddingRight: '16px',
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.10)',
  borderRadius: '12px',
  fontSize: '16px',
  color: '#fff',
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
};

const TRUST_BADGES = [
  { icon: Shield, label: '100% Secure' },
  { icon: Zap, label: 'Instant Payouts' },
  { icon: Trophy, label: 'Real Rewards' },
  { icon: Swords, label: 'Skill Based' },
];

// ─── Terms Dialog ─────────────────────────────────────────────────────────────
function TermsAndConditionsDialogContent() {
  return (
    <>
      <DialogHeader className="px-1 text-left">
        <DialogTitle className="text-lg font-headline font-black uppercase tracking-tight">Terms and Conditions – Skill Era</DialogTitle>
        <DialogDescription className="text-[10px] uppercase font-bold tracking-widest text-primary">
          Last updated: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
        </DialogDescription>
      </DialogHeader>
      <ScrollArea className="h-[60vh] pr-4 mt-4">
        <div className="space-y-6 text-xs text-muted-foreground pb-6 leading-relaxed">
          <p className="font-medium italic">Welcome to Skill Era. By downloading, accessing, or using this application, you agree to be bound by these Terms and Conditions.</p>
          {[
            { num: '1', title: 'Eligibility', items: ['You must be 18 years or older to use this app.', 'Users below 18 are not permitted to participate in any contests, competitions, or reward-based activities.', 'By using the app, you confirm that you meet the age requirement.'] },
            { num: '2', title: 'Nature of the Platform', items: ['Skill Era is a skill-based gaming and competition platform.', 'Outcomes depend on user skill, performance, and compliance with rules, not on chance.', 'Skill Era does not promote gambling.'] },
            { num: '4', title: 'User Responsibility', items: ['Users are responsible for accurate account information, maintaining account security, and all activities performed through their account.', 'Sharing accounts or misuse may lead to suspension or termination.'] },
            { num: '6', title: 'Payments & Rewards', items: ['Entry fees (if applicable) are non-refundable.', 'Rewards are processed only after successful verification and rule compliance.', 'Skill Era is not responsible for delays caused by third-party services.'] },
          ].map(({ num, title, items }) => (
            <div key={num} className="space-y-3">
              <h3 className="text-sm font-black text-foreground uppercase tracking-wider flex items-center gap-2">
                <span className="h-4 w-1 bg-primary rounded-full" />{num}. {title}
              </h3>
              <ul className="list-disc pl-5 space-y-1">{items.map(i => <li key={i}>{i}</li>)}</ul>
            </div>
          ))}
          <div className="space-y-3">
            <h3 className="text-sm font-black text-foreground uppercase tracking-wider flex items-center gap-2">
              <span className="h-4 w-1 bg-primary rounded-full" />3. No Guarantee of Earnings
            </h3>
            <p>We do not guarantee any winnings, rewards, income, or benefits.</p>
            <ul className="list-disc pl-5 space-y-1">
              {['User performance', 'Fair play', 'System validation', 'Rule compliance'].map(i => <li key={i}>{i}</li>)}
            </ul>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-black text-foreground uppercase tracking-wider flex items-center gap-2">
              <span className="h-4 w-1 bg-primary rounded-full" />5. Fair Play & Cheating
            </h3>
            <p>Cheating, hacking, use of bots, VPN abuse, or manipulation is strictly prohibited.</p>
            <ul className="list-disc pl-5 space-y-1">
              {['Disqualify users', 'Withhold rewards', 'Suspend or permanently ban accounts'].map(i => <li key={i}>{i}</li>)}
            </ul>
            <p className="font-bold text-primary">Decisions made by Skill Era in such cases are final.</p>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-black text-foreground uppercase tracking-wider flex items-center gap-2">
              <span className="h-4 w-1 bg-primary rounded-full" />8. Limitation of Liability
            </h3>
            <p>Skill Era shall not be liable for financial losses, data loss, device issues, app downtime, or indirect/incidental damages. Use of the app is entirely at your own risk.</p>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-black text-foreground uppercase tracking-wider flex items-center gap-2">
              <span className="h-4 w-1 bg-primary rounded-full" />12. Governing Law
            </h3>
            <p>These Terms are governed by the laws of India. Any disputes shall be subject to the jurisdiction of Indian courts.</p>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-black text-foreground uppercase tracking-wider flex items-center gap-2">
              <span className="h-4 w-1 bg-destructive rounded-full" />14. Email Verification & Account Security (CRITICAL)
            </h3>
            <div className="p-3 bg-destructive/5 border border-destructive/20 rounded-xl space-y-2">
              <p className="font-bold text-destructive flex items-center gap-2"><ShieldAlert className="h-3 w-3" /> Mandatory Protocol</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Users are strictly required to verify their email address to secure their account.</li>
                <li><strong>No Recovery:</strong> If an unverified account is lost, Skill Era will NOT provide any recovery assistance.</li>
                <li><strong>Total Forfeiture:</strong> All losses associated with an unverified account shall be borne entirely by the user.</li>
              </ul>
            </div>
          </div>
          <div className="space-y-4 pt-4 border-t border-white/5">
            <h3 className="text-sm font-black text-foreground uppercase tracking-wider flex items-center gap-2">
              <span className="h-4 w-1 bg-primary rounded-full" />13. Contact Information
            </h3>
            <div className="grid gap-2">
              <div className="flex items-center gap-2 bg-white/5 p-2 rounded-lg">
                <MailCheck className="h-4 w-4 text-primary" />
                <span className="text-[10px] font-bold">forskillerahelp@gmail.com</span>
              </div>
              <div className="flex items-center gap-2 bg-white/5 p-2 rounded-lg">
                <MapPin className="h-4 w-4 text-primary" />
                <span className="text-[10px] font-bold">Company: Skill Era</span>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </>
  );
}

// ─── Forgot Password Dialog ───────────────────────────────────────────────────
function ForgotPasswordDialog() {
  const { auth } = useFirebase();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const handleReset = async () => {
    if (!email.trim()) { toast({ title: 'Error', description: 'Enter your email.', variant: 'destructive' }); return; }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      toast({ title: 'Success', description: 'Reset link sent. Check your inbox.' });
      setOpen(false);
    } catch {
      toast({ title: 'Error', description: 'Failed to send link.', variant: 'destructive' });
    } finally { setLoading(false); }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" style={{ background: 'none', border: 'none', padding: 0, fontSize: '11px', color: 'rgba(255,255,255,0.40)', cursor: 'pointer', fontFamily: 'inherit' }}>
          Forgot Password?
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-[90vw] sm:max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg">Reset Password</DialogTitle>
          <DialogDescription className="text-xs">Enter your email for a reset link.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="reset-email" className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Email</Label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              placeholder="name@gmail.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              style={{ ...inputStyle, paddingLeft: '16px' }}
            />
          </div>
        </div>
        <DialogFooter>
          <Button className="w-full h-11 rounded-xl font-bold" onClick={handleReset} disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Send Link'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Login Page ──────────────────────────────────────────────────────────
export default function LoginPage() {
  const { auth, firestore } = useFirebase();
  const router = useRouter();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();

  const [authLoading, setAuthLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gamerName, setGamerName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  const brandingRef = useMemoFirebase(() => doc(firestore, 'settings', 'branding'), [firestore]);
  const { data: branding } = useDoc<BrandingSettings>(brandingRef);
  const activeLogo = branding?.logoUrl || APP_LOGO_DEFAULT;

  useEffect(() => {
    if (!isUserLoading && user && !isRegistering) router.replace('/dashboard');
  }, [user, isUserLoading, router, isRegistering]);

  const handleEmailAuth = async () => {
    if (!auth || !email.trim() || !password.trim()) {
      toast({ title: 'Error', description: 'Enter email and password.', variant: 'destructive' }); return;
    }
    if (isRegistering && !gamerName.trim()) {
      toast({ title: 'Error', description: 'Gamer Name is required for registration.', variant: 'destructive' }); return;
    }
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail.endsWith('@gmail.com')) {
      toast({ title: 'Authentication Denied', description: 'Only Gmail accounts are permitted in the Arena.', variant: 'destructive' }); return;
    }
    setAuthLoading(true);
    try {
      if (!isRegistering) {
        await signInWithEmailAndPassword(auth, email, password);
        router.replace('/dashboard');
      } else {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        const newUser = result.user;
        const trimmedGamerName = gamerName.trim();
        await updateProfile(newUser, { displayName: trimmedGamerName, photoURL: DEFAULT_AVATAR });
        await setDoc(doc(firestore, 'users', newUser.uid), {
          uid: newUser.uid,
          displayId: generateDisplayId(),
          name: trimmedGamerName,
          email,
          phone: null,
          photoURL: DEFAULT_AVATAR,
          walletBalance: 0,
        }, { merge: true });
        toast({ title: 'Welcome!', description: 'Account created.' });
        router.replace('/dashboard');
      }
    } catch (error: any) {
      let msg = error.message;
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') msg = 'User not registered. Please create an account.';
      else if (error.code === 'auth/wrong-password') msg = 'Incorrect password.';
      else if (error.code === 'auth/email-already-in-use') msg = 'Email already in use. Try logging in.';
      toast({ title: 'Error', description: msg || 'Auth failed.', variant: 'destructive' });
    } finally {
      setAuthLoading(false);
    }
  };

  // Loading/redirect state
  if (user && !isRegistering) {
    return <AppShellSkeleton />;
  }
  if (isUserLoading) {
    return (
      <div className="fixed inset-0 bg-[#050914] flex items-center justify-center p-5" aria-label="Loading SkillEra">
        <div className="w-full max-w-sm space-y-6">
          <div className="flex flex-col items-center gap-2.5">
            <Skeleton className="h-14 w-14 rounded-2xl" />
            <Skeleton className="h-7 w-32 rounded-lg" />
            <Skeleton className="h-3 w-40 rounded-md" />
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* ── Fixed Background — never reflows when keyboard opens ────── */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', background: '#050914' }}>
        <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,197,94,0.18) 0%, transparent 70%)', filter: 'blur(140px)' }} />
        <div style={{ position: 'absolute', bottom: '-15%', left: '-10%', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)', filter: 'blur(120px)' }} />
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '600px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,197,94,0.04) 0%, transparent 70%)', filter: 'blur(100px)' }} />
      </div>

      {/* ── Desktop Layout ────────────────────────────────────────────── */}
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', minHeight: '100dvh' }}>

        {/* Left branding panel — desktop only */}
        <div className="hidden lg:flex" style={{ width: '45%', flexDirection: 'column', justifyContent: 'space-between', padding: '48px', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.10)', position: 'relative', overflow: 'hidden' }}>
              <Image src={activeLogo} alt="Skill Era Logo" fill className="object-contain p-1.5" priority />
            </div>
            <span style={{ fontWeight: 900, fontSize: '18px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#fff' }}>Skill Era</span>
          </div>

          {/* Hero tagline */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 12px', borderRadius: '999px', background: 'rgba(34,197,94,0.10)', border: '1px solid rgba(34,197,94,0.20)', width: 'fit-content' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'hsl(var(--primary))', display: 'inline-block' }} />
              <span style={{ fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'hsl(var(--primary))' }}>Live Tournaments Now</span>
            </div>
            <h1 style={{ fontSize: '60px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '-0.04em', lineHeight: 0.9, color: '#fff', margin: 0 }}>
              Compete.<br />
              <span style={{ background: 'linear-gradient(to right, hsl(var(--primary)), #34d399, hsl(var(--primary)))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Win.</span><br />
              Rise.
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.50)', fontSize: '14px', lineHeight: 1.6, maxWidth: '280px', margin: 0 }}>
              India's Next Generation Gaming Tournament Platform. Prove your skills and earn real cash rewards.
            </p>
            {/* Trust badges */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {TRUST_BADGES.map(({ icon: Icon, label }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ padding: '6px', borderRadius: '8px', background: 'rgba(34,197,94,0.10)' }}>
                    <Icon style={{ width: '14px', height: '14px', color: 'hsl(var(--primary))' }} />
                  </div>
                  <span style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.60)' }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
          <p style={{ fontSize: '9px', color: 'rgba(255,255,255,0.20)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', margin: 0 }}>
            © 2025 Skill Era · Powered by Firebase
          </p>
        </div>

        {/* ── Right / Mobile — Auth Form (normal document flow, no flex centering) ── */}
        <div style={{ flex: 1, padding: '40px 16px 48px', display: 'flex', flexDirection: 'column', alignItems: 'center' }} className="lg:justify-center lg:py-0 lg:px-12">
          <div style={{ width: '100%', maxWidth: '420px' }}>

            {/* Mobile logo */}
            <div className="lg:hidden" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', marginBottom: '28px', textAlign: 'center' }}>
              <div style={{ width: '60px', height: '60px', borderRadius: '18px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.10)', position: 'relative', overflow: 'hidden', boxShadow: '0 0 30px rgba(34,197,94,0.20)' }}>
                <Image src={activeLogo} alt="Skill Era Logo" fill className="object-contain p-2" priority />
              </div>
              <div>
                <h1 style={{ fontSize: '26px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', fontStyle: 'italic', letterSpacing: '-0.02em', margin: '0 0 2px' }}>Skill Era</h1>
                <p style={{ fontSize: '9px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', color: 'rgba(34,197,94,0.70)', margin: 0 }}>Enter the Battlefield</p>
              </div>
            </div>

            {/* ── Auth Card ─────────────────────────────────────────────── */}
            <div style={{ background: '#0d1526', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 32px 64px rgba(0,0,0,0.60)' }}>

              {/* Tab switcher */}
              <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {[
                  { label: 'Sign In', active: !isRegistering, onClick: () => { setIsRegistering(false); setGamerName(''); } },
                  { label: 'Create Account', active: isRegistering, onClick: () => setIsRegistering(true) },
                ].map(({ label, active, onClick }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={onClick}
                    style={{
                      flex: 1, padding: '16px 8px', fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', cursor: 'pointer', background: active ? 'rgba(34,197,94,0.06)' : 'transparent',
                      borderBottom: active ? '2px solid hsl(var(--primary))' : '2px solid transparent', color: active ? 'hsl(var(--primary))' : 'rgba(255,255,255,0.35)', border: 'none', fontFamily: 'inherit', transition: 'color 0.2s',
                      borderBottomColor: active ? 'hsl(var(--primary))' : 'transparent', borderBottomWidth: '2px', borderBottomStyle: 'solid',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Form body */}
              <div style={{ padding: '28px 24px 32px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Heading */}
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 900, textTransform: 'uppercase', fontStyle: 'italic', letterSpacing: '-0.02em', color: '#fff', margin: '0 0 4px' }}>
                    {isRegistering ? 'Join the Arena' : 'Welcome Back'}
                  </h2>
                  <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.35)', margin: 0 }}>
                    {isRegistering ? 'Create your warrior identity' : 'Sign in to your account'}
                  </p>
                </div>

                {/* Fields */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                  {/* Gamer Name */}
                  {isRegistering && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '9px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.40)' }}>Gamer Name</label>
                      <div style={{ position: 'relative' }}>
                        <UserIcon style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: 'rgba(255,255,255,0.30)' }} />
                        <input
                          type="text"
                          placeholder="e.g. ShadowSlayer99"
                          value={gamerName}
                          onChange={e => setGamerName(e.target.value)}
                          disabled={authLoading}
                          autoComplete="nickname"
                          style={inputStyle}
                        />
                      </div>
                    </div>
                  )}

                  {/* Email */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '9px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.40)' }}>Gmail Address</label>
                    <div style={{ position: 'relative' }}>
                      <Mail style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: 'rgba(255,255,255,0.30)' }} />
                      <input
                        type="email"
                        placeholder="warrior@gmail.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        disabled={authLoading}
                        autoComplete="email"
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <label style={{ fontSize: '9px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.40)' }}>Password</label>
                      {!isRegistering && <ForgotPasswordDialog />}
                    </div>
                    <div style={{ position: 'relative' }}>
                      <Lock style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: 'rgba(255,255,255,0.30)' }} />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        disabled={authLoading}
                        autoComplete={isRegistering ? 'new-password' : 'current-password'}
                        style={{ ...inputStyle, paddingRight: '44px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.40)', padding: 0 }}
                      >
                        {showPassword ? <EyeOff style={{ width: '18px', height: '18px' }} /> : <Eye style={{ width: '18px', height: '18px' }} />}
                      </button>
                    </div>
                  </div>

                  {/* Submit button */}
                  <button
                    type="button"
                    onClick={handleEmailAuth}
                    disabled={authLoading}
                    style={{
                      width: '100%', height: '48px', background: 'hsl(var(--primary))', border: 'none', borderRadius: '12px', fontSize: '13px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#000',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: authLoading ? 'not-allowed' : 'pointer', opacity: authLoading ? 0.7 : 1, fontFamily: 'inherit', marginTop: '4px',
                    }}
                  >
                    {authLoading
                      ? <Loader2 style={{ width: '20px', height: '20px', animation: 'spin 1s linear infinite' }} />
                      : isRegistering ? 'Register Warrior' : 'Enter Arena'
                    }
                  </button>
                </div>

                {/* Terms */}
                <div style={{ paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
                  <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)', lineHeight: 1.6, margin: 0 }}>
                    By continuing you accept the{' '}
                    <Dialog>
                      <DialogTrigger asChild>
                        <span style={{ color: 'hsl(var(--primary))', fontWeight: 900, cursor: 'pointer', textDecoration: 'underline' }}>Terms & Conditions</span>
                      </DialogTrigger>
                      <DialogContent className="max-w-[95vw] sm:max-w-2xl bg-background/95 backdrop-blur-3xl border-white/10 rounded-3xl p-6 sm:p-8">
                        <TermsAndConditionsDialogContent />
                      </DialogContent>
                    </Dialog>
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile trust strip */}
            <div className="lg:hidden" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', flexWrap: 'wrap', marginTop: '20px' }}>
              {TRUST_BADGES.map(({ icon: Icon, label }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Icon style={{ width: '12px', height: '12px', color: 'rgba(34,197,94,0.50)' }} />
                  <span style={{ fontSize: '9px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.25)' }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
