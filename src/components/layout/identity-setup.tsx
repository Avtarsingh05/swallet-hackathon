'use client';

import { useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { useFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, User, Swords, LogOut } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function IdentitySetup({ uid }: { uid: string }) {
  const { firestore, auth } = useFirebase();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    
    if (cleanName.length < 3) {
      toast({ 
        title: "Invalid Name", 
        description: "Your warrior name must be at least 3 characters long.", 
        variant: "destructive" 
      });
      return;
    }

    if (cleanName.toLowerCase() === 'new user') {
        toast({ 
            title: "Access Denied", 
            description: "Please choose a more unique name for the Arena.", 
            variant: "destructive" 
        });
        return;
    }

    setIsSubmitting(true);
    try {
      const userRef = doc(firestore, 'users', uid);
      // Use setDoc with merge to ensure the document exists and update the name
      await setDoc(userRef, { 
        name: cleanName,
      }, { merge: true });
      
      toast({ title: "Identity Confirmed", description: `Welcome to the Arena, ${cleanName}!` });
    } catch (error) {
      toast({ 
        title: "Protocol Error", 
        description: "Failed to initialize identity. Check connection.", 
        variant: "destructive" 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-background flex items-center justify-center p-4">
      {/* Visual Background Elements */}
      <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px] pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background/90 to-primary/5 pointer-events-none" />
      
      <Card className="w-full max-w-md border-2 border-primary/20 bg-card/40 backdrop-blur-3xl shadow-2xl rounded-[2.5rem] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
        <CardHeader className="text-center p-8 pb-4">
          <div className="mx-auto w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(34,197,94,0.2)] animate-pulse">
            <Swords className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="text-3xl font-headline font-black text-primary tracking-tight uppercase italic drop-shadow-sm">Warrior Identity</CardTitle>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground opacity-60 mt-1">Initialization Sequence Required</p>
        </CardHeader>
        
        <CardContent className="px-8 pb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Establish Handle / Name</Label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                  autoFocus
                  required
                  placeholder="Enter your name"
                  className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl focus:bg-white/10 text-lg font-bold placeholder:font-normal placeholder:opacity-30"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isSubmitting}
                  maxLength={25}
                />
              </div>
              <p className="text-[9px] text-muted-foreground italic ml-1">This is how you will be recognized in global leaderboards.</p>
            </div>

            <div className="space-y-3">
                <Button 
                    type="submit" 
                    className="w-full h-14 text-sm font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95 group overflow-hidden"
                    disabled={isSubmitting || name.trim().length < 3}
                >
                    {isSubmitting ? (
                        <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Transmitting...</>
                    ) : (
                        <span className="flex items-center gap-2">
                            Deploy to Arena
                        </span>
                    )}
                </Button>
                
                <Button 
                    type="button" 
                    variant="ghost" 
                    onClick={() => auth.signOut()}
                    className="w-full h-10 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 hover:text-destructive hover:bg-destructive/10 rounded-xl"
                >
                    <LogOut className="mr-2 h-3 w-3" /> Terminate Session
                </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
