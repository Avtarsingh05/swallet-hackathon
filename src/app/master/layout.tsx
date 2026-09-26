
'use client';
import { useAdmin } from '@/hooks/use-admin';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2, Crown, LayoutDashboard, Users, Settings, LogOut, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Logo } from '@/components/layout/logo';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useFirebase } from '@/firebase';

export default function MasterLayout({ children }: { children: React.ReactNode }) {
    const { isAdmin, tenantId, isAdminLoading } = useAdmin();
    const { auth } = useFirebase();
    const router = useRouter();

    useEffect(() => {
        if (!isAdminLoading && (!isAdmin || tenantId !== 'MASTER')) {
            router.replace('/yo-admin-avtar');
        }
    }, [isAdmin, tenantId, isAdminLoading, router]);

    if (isAdminLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!isAdmin || tenantId !== 'MASTER') return null;

    return (
        <div className="flex min-h-screen w-full bg-[#020817] text-white">
            {/* Master Sidebar */}
            <aside className="hidden md:flex w-64 flex-col border-r border-white/5 bg-card/20 backdrop-blur-3xl sticky top-0 h-screen">
                <div className="p-6 border-b border-white/5">
                    <Logo className="scale-90 origin-left" />
                </div>
                
                <nav className="flex-1 p-4 space-y-6 pt-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 px-3">
                            <span className="h-px w-4 bg-primary" />
                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">God Mode</p>
                        </div>
                        <Link href="/master" className="group flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                            <div className="flex items-center gap-3">
                                <LayoutDashboard className="h-4 w-4" />
                                Master Desk
                            </div>
                        </Link>
                        <Link href="/master/tenants" className="group flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-bold text-muted-foreground hover:bg-white/5 hover:text-white transition-all">
                            <div className="flex items-center gap-3">
                                <Users className="h-4 w-4" />
                                Tenant Control
                            </div>
                            <ChevronRight className="h-3 w-3 opacity-20" />
                        </Link>
                    </div>

                    <div className="space-y-2 pt-4">
                        <div className="flex items-center gap-2 px-3">
                            <span className="h-px w-4 bg-white/20" />
                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Shortcuts</p>
                        </div>
                        <Link href="/yo-admin-avtar" className="group flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-bold text-muted-foreground hover:bg-white/5 hover:text-white transition-all">
                            <div className="flex items-center gap-3">
                                <Settings className="h-4 w-4" />
                                Standard Admin
                            </div>
                        </Link>
                    </div>
                </nav>

                <div className="p-4 bg-black/40 border-t border-white/5">
                    <Button 
                        variant="destructive" 
                        size="sm" 
                        className="w-full rounded-xl h-10 font-black uppercase tracking-widest text-[10px]" 
                        onClick={() => auth.signOut()}
                    >
                        <LogOut className="mr-2 h-3.5 w-3.5" />
                        Terminate God Mode
                    </Button>
                </div>
            </aside>

            <main className="flex-1 p-6 md:p-10 relative overflow-x-hidden">
                <div className="max-w-6xl mx-auto space-y-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
