
'use client';

import { useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Loader2, LayoutDashboard, CircleDollarSign } from 'lucide-react';
import type { HUDSettings } from '@/lib/types';

export function HUDManager() {
  const { firestore } = useFirebase();
  const { toast } = useToast();

  const hudRef = useMemoFirebase(() => doc(firestore, 'settings', 'hud'), [firestore]);
  const { data: hudSettings, isLoading } = useDoc<HUDSettings>(hudRef);

  const toggleHUD = async (enabled: boolean) => {
    try {
      await setDoc(hudRef, { isBattleAlertEnabled: enabled }, { merge: true });
      toast({ 
        title: enabled ? 'HUD Activated' : 'HUD Deactivated', 
        description: `Battle alerts are now ${enabled ? 'visible' : 'hidden'} for users.` 
      });
    } catch (e) {
      toast({ title: 'Error', description: 'Failed to update settings.', variant: 'destructive' });
    }
  };

  const toggleWithdrawal = async (enabled: boolean) => {
    try {
      await setDoc(hudRef, { isWithdrawalEnabled: enabled }, { merge: true });
      toast({ 
        title: enabled ? 'Withdrawals Enabled' : 'Withdrawals Disabled', 
        description: `Cash withdrawal feature is now ${enabled ? 'visible to users' : 'hidden from users'}.` 
      });
    } catch (e) {
      toast({ title: 'Error', description: 'Failed to update settings.', variant: 'destructive' });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <LayoutDashboard className="h-5 w-5 text-primary" />
            Dashboard HUD Settings
        </CardTitle>
        <CardDescription>Control the visibility of dynamic elements on the user dashboard.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
            <div className="flex items-center justify-center p-4">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
        ) : (
            <>
              <div className="flex items-center justify-between p-4 border rounded-xl bg-white/5">
                  <div className="space-y-0.5">
                      <Label htmlFor="battle-hud" className="text-sm font-bold">Battle Alert HUD</Label>
                      <p className="text-[10px] text-muted-foreground">Shows "Starting Soon" alerts for registered matches.</p>
                  </div>
                  <Switch 
                      id="battle-hud" 
                      checked={hudSettings?.isBattleAlertEnabled ?? true} 
                      onCheckedChange={toggleHUD} 
                  />
              </div>

              <div className="flex items-center justify-between p-4 border rounded-xl bg-white/5">
                  <div className="space-y-0.5 flex items-start gap-3">
                      <CircleDollarSign className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      <div>
                          <Label htmlFor="withdrawal-toggle" className="text-sm font-bold">Cash Withdrawal Feature</Label>
                          <p className="text-[10px] text-muted-foreground">Show or hide the withdrawal button and history for users. When off, users can only spend credits in the shop.</p>
                      </div>
                  </div>
                  <Switch 
                      id="withdrawal-toggle" 
                      checked={hudSettings?.isWithdrawalEnabled ?? false} 
                      onCheckedChange={toggleWithdrawal} 
                  />
              </div>
            </>
        )}
      </CardContent>
    </Card>
  );
}
