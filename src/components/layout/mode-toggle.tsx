'use client';

import { Smartphone, Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMode } from '@/hooks/use-mode';

export function ModeToggle() {
  const { mode, toggleMode } = useMode();

  return (
    <Button variant="outline" size="sm" onClick={toggleMode}>
      {mode === 'website' ? (
        <>
          <Smartphone className="mr-2 h-4 w-4" />
          <span>Android Mode</span>
        </>
      ) : (
        <>
          <Monitor className="mr-2 h-4 w-4" />
          <span>Website Mode</span>
        </>
      )}
    </Button>
  );
}
