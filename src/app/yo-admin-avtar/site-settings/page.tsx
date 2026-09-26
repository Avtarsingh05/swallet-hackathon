
'use client';
import { QRCodeManager } from '@/components/admin/settings/QRCodeManager';
import { SplashManager } from '@/components/admin/settings/SplashManager';
import { LogoManager } from '@/components/admin/settings/LogoManager';
import { HUDManager } from '@/components/admin/settings/HUDManager';
import { ApkManager } from '@/components/admin/settings/ApkManager';

export default function SiteSettingsPage() {
    return (
        <div className="space-y-10">
            <div className="space-y-2">
                <h1 className="text-3xl font-headline font-bold tracking-tight text-primary">Site Settings</h1>
                <p className="text-muted-foreground">Manage global application features and UI elements.</p>
            </div>
            
            <section className="space-y-6">
                <LogoManager />
                <ApkManager />
                <HUDManager />
                <SplashManager />
                <QRCodeManager />
            </section>
        </div>
    );
}
