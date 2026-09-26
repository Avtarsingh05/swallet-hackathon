'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';

export default function SWalletRootPage() {
  const { user, loading } = useFirebase();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.replace('/swallet/dashboard');
      } else {
        router.replace('/swallet/login');
      }
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen bg-[#020817]" />
  );
}
