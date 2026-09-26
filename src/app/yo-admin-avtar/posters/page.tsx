
'use client';
import { PosterManager } from '@/components/admin/posters/PosterManager';

export default function AdminPostersPage() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-headline font-bold tracking-tight">Tournament Posters</h1>
                <p className="text-muted-foreground">Manage the reusable thumbnails and posters available for contest creation.</p>
            </div>
            <PosterManager />
        </div>
    );
}
