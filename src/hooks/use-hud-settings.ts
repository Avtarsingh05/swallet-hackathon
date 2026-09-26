'use client';

import { useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { HUDSettings } from '@/lib/types';

/**
 * Reads the global HUD/feature-flag settings from Firestore.
 * Defaults withdrawal to false (hidden) until explicitly enabled by admin.
 */
export function useHUDSettings() {
  const { firestore } = useFirebase();
  const hudRef = useMemoFirebase(() => doc(firestore, 'settings', 'hud'), [firestore]);
  const { data: hudSettings, isLoading } = useDoc<HUDSettings>(hudRef);

  return {
    isLoading,
    isBattleAlertEnabled: hudSettings?.isBattleAlertEnabled ?? true,
    isWithdrawalEnabled: hudSettings?.isWithdrawalEnabled ?? false,
  };
}
