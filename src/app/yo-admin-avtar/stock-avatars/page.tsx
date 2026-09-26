'use client';
import { AvatarManager } from '@/components/admin/avatars/AvatarManager';

export default function StockAvatarsPage() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-headline font-bold tracking-tight">Stock Avatars</h1>
                <p className="text-muted-foreground">Manage the stock avatar images available for user profiles.</p>
            </div>
            <AvatarManager />
        </div>
    );
}
