'use client';
import { AvatarUploadForm } from './AvatarUploadForm';
import { AvatarsList } from './AvatarsList';

export function AvatarManager() {
    return (
        <div className="space-y-8">
            <AvatarUploadForm />
            <AvatarsList />
        </div>
    )
}
