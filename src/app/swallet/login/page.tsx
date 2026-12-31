'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDocs, query, where, collection, limit } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import {
  Loader2,
  Mail,
  Lock,
  Wallet,
  ArrowRight,
  ArrowLeft,
  Zap,
  Users,
  Shield,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { SWalletAuthSkeleton } from '@/components/layout/loading-skeletons';

export default function SWalletAuthPage() {
  const { auth, firestore, user, isUserLoading: authLoading } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/swallet/dashboard');
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast({ title: 'Input Error', description: 'Please fill in all fields.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    try {
      if (mode === 'login') {
        let loginEmail = email.trim();
        if (/^\d{10}$/.test(loginEmail)) {
          const usersRef = collection(firestore, 'users');
          const q = query(usersRef, where('mobile', '==', loginEmail), limit(1));
          const snapshot = await getDocs(q);
          if (!snapshot.empty) {
            loginEmail = snapshot.docs[0].data().email;
          } else {
            const q2 = query(usersRef, where('mobile', '==', '+91' + loginEmail), limit(1));
            const snap2 = await getDocs(q2);
            if (!snap2.empty) {
              loginEmail = snap2.docs[0].data().email;
            }
          }
        }
        await signInWithEmailAndPassword(auth, loginEmail, password);
        toast({ title: 'Access Granted', description: 'Welcome to SWallet Dashboard.' });
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await setDoc(doc(firestore, 'users', cred.user.uid), {
          uid: cred.user.uid,
          email: cred.user.email,
          name: name.trim() || email.split('@')[0],
          displayId: 'SK-' + Math.floor(1000 + Math.random() * 9000),
          walletBalance: 0,
          withdrawnAmount: 0,
        });
        toast({ title: 'Account Created', description: 'Welcome to SWallet!' });
      }
      router.push('/swallet/dashboard');
    } catch (error: any) {
      let msg = mode === 'login' ? 'Authentication failed. Please verify credentials.' : 'Registration failed.';
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        msg = 'Invalid email or password.';
      } else if (error.code === 'auth/email-already-in-use') {
        msg = 'An account with this email already exists.';
      } else if (error.code === 'auth/weak-password') {
        msg = 'Password should be at least 6 characters.';
      } else if (error.code === 'auth/invalid-email') {
        msg = 'Please enter a valid email address.';
      }
      toast({ title: mode === 'login' ? 'Login Failed' : 'Sign Up Failed', description: msg, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return <SWalletAuthSkeleton />;
  }

  return (
    <div className="min-h-svh bg-[#050914] text-foreground flex relative overflow-x-clip font-body">
      {/* Ambient glow */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-accent/5 blur-[120px]" />
      </div>

      {/* Back Button */}
      <Link
        href="/swallet"
        className="absolute top-5 left-5 z-50 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary/40 hover:text-primary transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>

      <div className="flex w-full z-10">
        {/* Auth Form Side */}
        <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-5 sm:p-8 lg:p-12 pt-20 lg:pt-12">
          <div className="w-full max-w-sm">
            {/* Brand */}
            <div className="flex flex-col items-center gap-2.5 mb-8 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 border border-primary/25 text-primary">
                <Wallet className="h-6 w-6" />
              </span>
              <h1 className="font-headline text-3xl font-extrabold uppercase tracking-tight text-foreground leading-none">
                S<span className="text-primary">Wallet</span>
              </h1>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                SkillEra Shared Wallet
              </p>
            </div>

            {/* Auth Card */}
            <div className="bg-card border border-border rounded-2xl p-6 sm:p-7 shadow-2xl">
              <div className="grid grid-cols-2 bg-[#0A1220] rounded-xl p-1 mb-6 border border-border">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={cn(
                    'py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors',
                    mode === 'login'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={cn(
                    'py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors',
                    mode === 'register'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  Sign Up
                </button>
              </div>

              <div className="text-center mb-5">
                <h2 className="font-headline text-lg font-bold text-foreground mb-1">
                  {mode === 'login' ? 'Welcome Back' : 'Create Account'}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {mode === 'login'
                    ? 'Sign in with your SkillEra email or mobile.'
                    : 'Join the SWallet & SkillEra ecosystem.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {mode === 'register' && (
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-muted-foreground ml-0.5">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#718096]" />
                      <input
                        type="text"
                        placeholder="Your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full h-11 pl-10 pr-4 bg-[#0A1220] border border-border rounded-xl text-base sm:text-sm font-medium text-foreground placeholder:text-[#718096] focus:outline-none focus:border-primary/60 transition-colors"
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground ml-0.5">
                    Email or Mobile
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#718096]" />
                    <input
                      type="text"
                      placeholder="you@example.com or 10-digit mobile"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      required
                      className="w-full h-11 pl-10 pr-4 bg-[#0A1220] border border-border rounded-xl text-base sm:text-sm font-medium text-foreground placeholder:text-[#718096] focus:outline-none focus:border-primary/60 transition-colors"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground ml-0.5">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#718096]" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      required
                      className="w-full h-11 pl-10 pr-4 bg-[#0A1220] border border-border rounded-xl text-base sm:text-sm font-medium text-foreground placeholder:text-[#718096] focus:outline-none focus:border-primary/60 transition-colors"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="mt-2 w-full h-11 bg-primary hover:bg-[#16A34A] text-primary-foreground rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-[0_4px_20px_rgba(34,197,94,0.25)]"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      {mode === 'login' ? 'Sign In to SWallet' : 'Create Account'}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Desktop Showcase Side */}
        <div className="hidden lg:flex w-1/2 bg-[#0A1220] border-l border-border relative overflow-hidden flex-col items-center justify-center p-12">
          <div aria-hidden="true" className="absolute inset-0 se-subtle-grid opacity-50" />
          <div className="relative z-10 max-w-md w-full space-y-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary mb-2">
                SkillEra Ecosystem
              </p>
              <h2 className="font-headline text-4xl font-extrabold tracking-tight text-foreground leading-tight">
                The Next Gen <span className="text-primary">Shared Ledger</span>
              </h2>
            </div>

            <div className="space-y-5">
              {[
                {
                  icon: Zap,
                  title: 'Instant P2P Transfers',
                  desc: 'Send funds instantly to any registered user by email or by scanning their personal QR code.',
                },
                {
                  icon: Shield,
                  title: 'PIN-Protected Security',
                  desc: 'Every outgoing transaction requires your personal 4-digit PIN with immutable ledger records.',
                },
                {
                  icon: Users,
                  title: 'Unified with SkillEra',
                  desc: 'One balance connects your tournament rewards, digital wallet, and UPI withdrawal tracking.',
                },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-4">
                  <span className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center shrink-0 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-foreground mb-1">{title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
