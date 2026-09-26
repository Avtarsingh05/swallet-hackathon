
'use client';
import { BannerUploadForm } from './BannerUploadForm';
import { BannersList } from './BannersList';

export function BannerManager() {
    return (
        <div className="space-y-8">
            <BannerUploadForm />
            <BannersList />
        </div>
    )
}
