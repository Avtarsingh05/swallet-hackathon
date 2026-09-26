'use client';
import { LeaderboardManager } from '@/components/admin/leaderboard/leaderboard-manager';

export default function AdminLeaderboardPage() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-headline font-bold tracking-tight">Manage Overall Leaderboard</h1>
                <p className="text-muted-foreground">Add, edit, and rank top players for the site-wide leaderboard.</p>
            </div>
            <LeaderboardManager />
        </div>
    );
}