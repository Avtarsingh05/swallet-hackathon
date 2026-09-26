'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult, signInWithEmailAndPassword } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { doc } from 'firebase/firestore';
import { useState, useEffect, useRef } from 'react';
import { Label } from '@/components/ui/label';
import { Loader2, Mail, Smartphone, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { BrandingSettings } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const APP_LOGO_DEFAULT = PlaceHolderImages.find(p => p.id === 'app-logo')?.imageUrl || '';

export default function AdminLoginPage() {
  const { auth, firestore } = useFirebase();
  const router = useRouter();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();

  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);

  const brandingRef = useMemoFirebase(() => doc(firestore, 'settings', 'branding'), [firestore]);
  const { data: branding } = useDoc<BrandingSettings>(brandingRef);
  const activeLogo = branding?.logoUrl || APP_LOGO_DEFAULT;

  useEffect(() => {
    if (auth && !recaptchaVerifierRef.current && !isUserLoading && !user) {
      recaptchaVerifierRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
        'callback': () => {},
        'expired-callback': () => {}
      });
      recaptchaVerifierRef.current.render().catch(err => console.error('reCAPTCHA error:', err));
    }
  }, [auth, isUserLoading, user]);

  const handleEmailSignIn = async () => {
    if (!auth || !email.trim() || !password.trim()) {
      toast({ title: 'Error', description: 'Enter credentials.', variant: 'destructive' });
      return;
    }
    setAuthLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.replace('/yo-admin-avtar');
    } catch {
      toast({ title: 'Error', description: 'Login failed.', variant: 'destructive' });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!auth || !/^\d{10}$/.test(phoneNumber.trim())) {
      toast({ title: 'Error', description: 'Invalid number.', variant: 'destructive' });
      return;
    }
    setAuthLoading(true);
    try {
      const result = await signInWithPhoneNumber(auth, `+91${phoneNumber}`, recaptchaVerifierRef.current!);
      setConfirmationResult(result);
      setIsOtpSent(true);
      toast({ title: 'Sent', description: 'OTP sent successfully.' });
    } catch {
      toast({ title: 'Error', description: 'Failed to send OTP.', variant: 'destructive' });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!confirmationResult || !otp.trim()) return;
    setAuthLoading(true);
    try {
      await confirmationResult.confirm(otp);
      router.replace('/yo-admin-avtar');
    } catch {
      toast({ title: 'Error', description: 'Invalid OTP.', variant: 'destructive' });
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <>
      {/* Fixed background — never reflows when Android keyboard opens */}
      <div style={{position:'fixed',inset:0,zIndex:0,pointerEvents:'none',background:'hsl(var(--background))'}}>
        <div style={{position:'absolute',top:'-120px',left:'-120px',width:'400px',height:'400px',borderRadius:'50%',background:'radial-gradient(circle, rgba(34,197,94,0.12) 0%, transparent 70%)',filter:'blur(80px)'}} />
        <div style={{position:'absolute',bottom:'-120px',right:'-120px',width:'400px',height:'400px',borderRadius:'50%',background:'radial-gradient(circle, rgba(34,197,94,0.08) 0%, transparent 70%)',filter:'blur(100px)'}} />
      </div>

      {/* Normal document flow — no flex vertical centering that reacts to keyboard */}
      <div style={{position:'relative',zIndex:1,padding:'56px 16px 48px',maxWidth:'448px',margin:'0 auto',boxSizing:'border-box'}}>

        {/* Logo */}
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'12px',marginBottom:'32px',textAlign:'center'}}>
          <div style={{width:'80px',height:'80px',borderRadius:'16px',background:'rgba(34,197,94,0.10)',border:'1px solid rgba(34,197,94,0.20)',display:'flex',alignItems:'center',justifyContent:'center',position:'relative',overflow:'hidden',boxShadow:'0 0 30px rgba(34,197,94,0.20)'}}>
            <Image src={activeLogo} alt="Logo" fill className="object-contain p-3" priority />
          </div>
          <div>
            <h1 style={{fontSize:'1.75rem',fontWeight:900,textTransform:'uppercase',letterSpacing:'-0.02em',fontStyle:'italic',color:'hsl(var(--primary))',margin:'0 0 4px'}}>Owner Panel</h1>
            <p style={{fontSize:'10px',fontWeight:900,textTransform:'uppercase',letterSpacing:'0.3em',color:'rgba(255,255,255,0.40)',margin:0}}>Control Center Access</p>
          </div>
        </div>

        {/* Card */}
        <div style={{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(34,197,94,0.15)',borderRadius:'2rem',padding:'28px 24px 32px',backdropFilter:'blur(24px)',boxShadow:'0 25px 50px rgba(0,0,0,0.4)'}}>
          <Tabs defaultValue="email" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 h-12 bg-white/5 border border-white/10 p-1 rounded-2xl">
              <TabsTrigger value="email" className="text-[10px] h-10 font-black uppercase tracking-widest rounded-xl data-[state=active]:bg-primary">
                <Mail className="mr-2 h-4 w-4" /> Email
              </TabsTrigger>
              <TabsTrigger value="phone" className="text-[10px] h-10 font-black uppercase tracking-widest rounded-xl data-[state=active]:bg-primary">
                <Smartphone className="mr-2 h-4 w-4" /> Phone
              </TabsTrigger>
            </TabsList>

            <TabsContent value="email" className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Admin Email</Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="admin@skillera.in"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    style={{width:'100%',height:'48px',paddingLeft:'48px',paddingRight:'16px',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.10)',borderRadius:'16px',fontSize:'16px',color:'#fff',outline:'none',boxSizing:'border-box'}}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Secure Password</Label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    style={{width:'100%',height:'48px',paddingLeft:'48px',paddingRight:'48px',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.10)',borderRadius:'16px',fontSize:'16px',color:'#fff',outline:'none',boxSizing:'border-box'}}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{position:'absolute',right:'16px',top:'50%',transform:'translateY(-50%)',color:'rgba(255,255,255,0.50)',background:'none',border:'none',cursor:'pointer'}}>
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
              <Button className="w-full h-14 text-sm font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20 mt-2 active:scale-95 transition-all" onClick={handleEmailSignIn} disabled={authLoading}>
                {authLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <ShieldCheck className="mr-2 h-5 w-5" />}
                Authorized Entry
              </Button>
            </TabsContent>

            <TabsContent value="phone" className="space-y-4">
              {!isOtpSent ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Phone Number</Label>
                    <div className="relative">
                      <span style={{position:'absolute',left:'16px',top:'50%',transform:'translateY(-50%)',fontSize:'14px',fontWeight:900,color:'rgba(255,255,255,0.50)'}}>+91</span>
                      <input
                        type="tel"
                        placeholder="9876543210"
                        value={phoneNumber}
                        onChange={e => setPhoneNumber(e.target.value)}
                        maxLength={10}
                        style={{width:'100%',height:'48px',paddingLeft:'52px',paddingRight:'16px',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.10)',borderRadius:'16px',fontSize:'16px',color:'#fff',outline:'none',boxSizing:'border-box'}}
                      />
                    </div>
                  </div>
                  <Button className="w-full h-14 text-sm font-black uppercase tracking-widest rounded-2xl" onClick={handleSendOtp} disabled={authLoading}>
                    {authLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : 'Request Access Code'}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Access Code</Label>
                    <input
                      type="text"
                      placeholder="000000"
                      value={otp}
                      onChange={e => setOtp(e.target.value)}
                      maxLength={6}
                      style={{width:'100%',height:'56px',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.10)',borderRadius:'16px',textAlign:'center',letterSpacing:'0.6em',fontWeight:900,fontSize:'20px',color:'#fff',outline:'none',boxSizing:'border-box'}}
                    />
                  </div>
                  <Button className="w-full h-14 text-sm font-black uppercase tracking-widest rounded-2xl" onClick={handleVerifyOtp} disabled={authLoading}>
                    {authLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : 'Verify Authorized Device'}
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>

          <div id="recaptcha-container" />
        </div>
      </div>
    </>
  );
}
