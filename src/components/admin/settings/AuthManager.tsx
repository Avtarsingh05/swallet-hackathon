'use client';

import { useState } from 'react';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { doc, setDoc } from 'firebase/firestore';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck, Loader2 } from 'lucide-react';

export function AuthManager() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const authRef = useMemoFirebase(() => doc(firestore, 'settings', 'auth'), [firestore]);
  const { data: authSettings, isLoading } = useDoc<{ magicLinkEnabled: boolean }>(authRef);
  const [saving, setSaving] = useState(false);

  const toggleMagicLink = async (checked: boolean) => {
    setSaving(true);
    try {
      await setDoc(authRef, { magicLinkEnabled: checked }, { merge: true });
      toast({ title: 'Settings Updated', description: `Magic Link is now ${checked ? 'enabled' : 'disabled'}.` });
    } catch (e: any) {
      toast({ title: 'Error', description: e.message || 'Failed to update settings', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <Card><CardContent className="p-6 flex items-center justify-center"><Loader2 className="animate-spin h-6 w-6 text-muted-foreground" /></CardContent></Card>;

  const isEnabled = authSettings?.magicLinkEnabled !== false; // default true

  return (
    <Card className="border-white/10 bg-white/5">
      <CardHeader>
        <CardTitle className="text-xl font-headline flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" /> Authentication Settings
        </CardTitle>
        <CardDescription>Configure security and login features for users.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-black/20">
          <div className="space-y-1">
            <h4 className="font-bold text-white text-sm">Require Magic Link (2FA)</h4>
            <p className="text-xs text-muted-foreground">If disabled, users can log into SWallet using just Email & Password.</p>
          </div>
          <Switch 
            checked={isEnabled} 
            disabled={saving}
            onCheckedChange={toggleMagicLink} 
          />
        </div>
      </CardContent>
    </Card>
  );
}
