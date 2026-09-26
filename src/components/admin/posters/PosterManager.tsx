
'use client';
import { PosterUploadForm } from './PosterUploadForm';
import { PostersList } from './PostersList';
import { useAdmin } from '@/hooks/use-admin';
import { Loader2 } from 'lucide-react';

export function PosterManager() {
    const { isAdmin, isAdminLoading } = useAdmin();

    if (isAdminLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!isAdmin) {
        return null;
    }

    return (
        <div className="space-y-8">
            <PosterUploadForm />
            <PostersList />
        </div>
    )
}
