'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, Lock, Wallet, ArrowRight } from 'lucide-react';

export default function SWalletLoginPage() {
  const { auth, user, loading: authLoading } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/swallet/dashboard');
    }
  }, [user, authLoading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast({ title: 'Input Error', description: 'Please fill in all fields.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      toast({ title: 'Access Granted', description: 'Welcome to SWallet Dashboard.' });
      router.push('/swallet/dashboard');
    } catch (error: any) {
      let msg = 'Authentication failed. Please verify credentials.';
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        msg = 'Invalid email or password.';
      } else if (error.code === 'auth/invalid-email') {
        msg = 'Please enter a valid email address.';
      }
      toast({ title: 'Login Failed', description: msg, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div style={{position:'fixed',inset:0,background:'#020817',display:'flex',alignItems:'center',justifyContent:'center'}}>
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      {/* Fixed background — never reflows when keyboard opens */}
      <div style={{position:'fixed',inset:0,background:'#020817',zIndex:0,pointerEvents:'none'}}>
        <div style={{position:'absolute',top:'-160px',left:'-160px',width:'384px',height:'384px',borderRadius:'50%',background:'radial-gradient(circle, rgba(34,197,94,0.20) 0%, transparent 70%)',filter:'blur(100px)'}} />
        <div style={{position:'absolute',bottom:'-160px',right:'-160px',width:'384px',height:'384px',borderRadius:'50%',background:'radial-gradient(circle, rgba(59,130,246,0.10) 0%, transparent 70%)',filter:'blur(120px)'}} />
      </div>

      {/* Scrollable page — just normal document flow, no viewport-height flex centering */}
      <div style={{position:'relative',zIndex:1,padding:'60px 16px 40px',maxWidth:'448px',margin:'0 auto',boxSizing:'border-box'}}>

        {/* Logo */}
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'8px',marginBottom:'32px',textAlign:'center'}}>
          <div style={{width:'56px',height:'56px',borderRadius:'16px',background:'rgba(34,197,94,0.10)',border:'1px solid rgba(34,197,94,0.20)',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 0 30px rgba(34,197,94,0.15)'}}>
            <Wallet style={{width:'28px',height:'28px',color:'hsl(var(--primary))'}} />
          </div>
          <h1 style={{fontSize:'1.875rem',fontWeight:900,textTransform:'uppercase',letterSpacing:'-0.02em',fontStyle:'italic',background:'linear-gradient(to right, #ffffff, hsl(var(--primary)))',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text',margin:0}}>
            SWallet
          </h1>
          <p style={{fontSize:'10px',fontWeight:900,textTransform:'uppercase',letterSpacing:'0.4em',color:'rgba(34,197,94,0.60)',margin:0}}>Shared Wallet Ecosystem</p>
        </div>

        {/* Card */}
        <div style={{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.05)',borderRadius:'2rem',padding:'24px',backdropFilter:'blur(16px)'}}>
          <div style={{textAlign:'center',marginBottom:'20px'}}>
            <h2 style={{fontSize:'1rem',fontWeight:900,textTransform:'uppercase',letterSpacing:'0.1em',color:'#fff',margin:'0 0 4px'}}>Security Sign-In</h2>
            <p style={{fontSize:'11px',color:'rgba(255,255,255,0.40)',margin:0}}>Enter your credentials to access your shared ledger balance.</p>
          </div>

          <form onSubmit={handleLogin} style={{display:'flex',flexDirection:'column',gap:'16px'}}>
            <div style={{display:'flex',flexDirection:'column',gap:'6px'}}>
              <label style={{fontSize:'10px',fontWeight:900,textTransform:'uppercase',letterSpacing:'0.12em',color:'rgba(255,255,255,0.40)',marginLeft:'4px'}}>Email ID</label>
              <div style={{position:'relative'}}>
                <Mail style={{position:'absolute',left:'12px',top:'50%',transform:'translateY(-50%)',width:'16px',height:'16px',color:'rgba(255,255,255,0.30)'}} />
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  style={{width:'100%',height:'44px',paddingLeft:'40px',paddingRight:'12px',background:'rgba(0,0,0,0.20)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'12px',fontSize:'16px',fontWeight:600,color:'#fff',outline:'none',boxSizing:'border-box'}}
                />
              </div>
            </div>

            <div style={{display:'flex',flexDirection:'column',gap:'6px'}}>
              <label style={{fontSize:'10px',fontWeight:900,textTransform:'uppercase',letterSpacing:'0.12em',color:'rgba(255,255,255,0.40)',marginLeft:'4px'}}>Password</label>
              <div style={{position:'relative'}}>
                <Lock style={{position:'absolute',left:'12px',top:'50%',transform:'translateY(-50%)',width:'16px',height:'16px',color:'rgba(255,255,255,0.30)'}} />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  style={{width:'100%',height:'44px',paddingLeft:'40px',paddingRight:'12px',background:'rgba(0,0,0,0.20)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'12px',fontSize:'16px',fontWeight:600,color:'#fff',outline:'none',boxSizing:'border-box'}}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{marginTop:'8px',width:'100%',height:'44px',background:'hsl(var(--primary))',border:'none',borderRadius:'12px',fontSize:'12px',fontWeight:900,textTransform:'uppercase',letterSpacing:'0.1em',color:'#000',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px',cursor:isLoading?'not-allowed':'pointer',opacity:isLoading?0.7:1}}
            >
              {isLoading ? (
                <Loader2 style={{width:'16px',height:'16px',animation:'spin 1s linear infinite'}} />
              ) : (
                <>Sign In to SWallet <ArrowRight style={{width:'16px',height:'16px'}} /></>
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
